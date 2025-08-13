// Lightweight client-side translation helper with pluggable backends.
// Uses a configurable endpoint (VITE_TRANSLATE_ENDPOINT or VITE_LIBRETRANSLATE_ENDPOINT),
// with optional public LibreTranslate fallback (guarded by VITE_ENABLE_PUBLIC_TRANSLATE=true).
// Caches results in-memory and in localStorage to minimize network usage and cost.

const _cache = new Map<string, string>();
const LS_NAMESPACE = 'dyn_tx_cache_v1';
const DEFAULT_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

type CacheEntry = { v: string; t: number; ttl: number };

function getEnv(): Record<string, string> {
  return ((import.meta as unknown as { env?: Record<string, string> }).env || {}) as Record<string, string>;
}

async function callMyMemory(text: string, targetLang: string, sourceLang?: string): Promise<string | null> {
  try {
    // MyMemory does NOT accept 'auto' for source; default to 'en' when unknown
    const normalizedSource = (!sourceLang || sourceLang.toLowerCase() === 'auto') ? 'en' : sourceLang;
    const from = encodeURIComponent(normalizedSource);
    const to = encodeURIComponent(targetLang);
    const q = encodeURIComponent(text);
    const url = `https://api.mymemory.translated.net/get?q=${q}&langpair=${from}|${to}`;
    const res = await withTimeout(fetch(url, { method: 'GET' }), 8000);
    if (!res.ok) return null;
    const data = await res.json().catch(() => null) as any;
    if (data && Number(data.responseStatus) === 200 && data.responseData?.translatedText) {
      const out = String(data.responseData.translatedText);
      return out || null;
    }
    return null;
  } catch {
    return null;
  }
}

function makeKey(text: string, target: string, source?: string) {
  return `${source || 'auto'}:${target}:${text}`;
}

function readLS(key: string): string | null {
  try {
    const raw = localStorage.getItem(LS_NAMESPACE);
    if (!raw) return null;
    const obj = JSON.parse(raw) as Record<string, CacheEntry>;
    const entry = obj[key];
    if (!entry) return null;
    const now = Date.now();
    if (entry.t + (entry.ttl || DEFAULT_TTL_MS) < now) return null;
    return entry.v;
  } catch {
    return null;
  }
}

function writeLS(key: string, value: string, ttl = DEFAULT_TTL_MS) {
  try {
    const raw = localStorage.getItem(LS_NAMESPACE);
    const obj = raw ? (JSON.parse(raw) as Record<string, CacheEntry>) : {};
    obj[key] = { v: value, t: Date.now(), ttl };
    localStorage.setItem(LS_NAMESPACE, JSON.stringify(obj));
  } catch {
    // ignore
  }
}

function withTimeout<T>(p: Promise<T>, ms = 8000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const id = setTimeout(() => reject(new Error('timeout')), ms);
    p.then((v) => { clearTimeout(id); resolve(v); }, (e) => { clearTimeout(id); reject(e); });
  });
}

function normalizeEndpoint(ep?: string): string | undefined {
  if (!ep) return undefined;
  // Accept either full /translate URL or base URL
  if (/\/translate\/?$/.test(ep)) return ep;
  return ep.replace(/\/$/, '') + '/translate';
}

async function callLibreTranslate(endpoint: string, text: string, targetLang: string, sourceLang?: string): Promise<string | null> {
  try {
    const body = {
      q: text,
      source: sourceLang || 'auto',
      target: targetLang,
      format: 'text'
    } as Record<string, any>;

    const res = await withTimeout(fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }), 8000);

    if (!res.ok) return null;
    const data = await res.json().catch(() => null) as { translatedText?: string } | null;
    return data?.translatedText || null;
  } catch {
    return null;
  }
}

export async function translateText(text: string, targetLang: string, sourceLang?: string): Promise<string> {
  try {
    if (!text || !targetLang) return text;
    const env = getEnv();
    const explicitEp = normalizeEndpoint(env.VITE_TRANSLATE_ENDPOINT || env.VITE_LIBRETRANSLATE_ENDPOINT);
    const allowPublic = (env.VITE_ENABLE_PUBLIC_TRANSLATE ?? 'true').toLowerCase() !== 'false';
    // Known public LibreTranslate-compatible endpoints (subject to change and rate limits)
    const publicCandidates = allowPublic ? [
      'https://libretranslate.com/translate',
      'https://translate.argosopentech.com/translate'
    ] : [];

    const endpoints: string[] = [];
    if (explicitEp) endpoints.push(explicitEp);
    endpoints.push(...publicCandidates);
    if (endpoints.length === 0) {
      if (typeof console !== 'undefined') console.debug?.('[dynamicTranslate] No endpoints configured and public disabled');
      return text; // no external calls unless configured or allowed
    }

    const cacheKey = makeKey(text, targetLang, sourceLang);
    if (_cache.has(cacheKey)) return _cache.get(cacheKey)!;
    const lsHit = readLS(cacheKey);
    if (lsHit) {
      _cache.set(cacheKey, lsHit);
      return lsHit;
    }

    for (const ep of endpoints) {
      const out = await callLibreTranslate(ep, text, targetLang, sourceLang);
      if (out) {
        _cache.set(cacheKey, out);
        writeLS(cacheKey, out);
        return out;
      }
    }
    // Fallback: MyMemory public API
    const mmOut = await callMyMemory(text, targetLang, sourceLang);
    if (mmOut) {
      _cache.set(cacheKey, mmOut);
      writeLS(cacheKey, mmOut);
      return mmOut;
    }
    if (typeof console !== 'undefined') console.debug?.('[dynamicTranslate] All translation endpoints failed; returning original text');
    return text;
  } catch {
    return text;
  }
}

export async function translateIfTamilMissing(original: string, lang: string, existingTamil?: string): Promise<string> {
  if (lang !== 'ta') return original;
  if (existingTamil && existingTamil.trim()) return existingTamil;
  // Provide sourceLang='en' to maximize compatibility with free fallbacks
  return translateText(original, 'ta', 'en');
}
