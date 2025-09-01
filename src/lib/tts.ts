import { Capacitor } from '@capacitor/core'

export type TTSVoice = {
  id: string
  name: string
  lang: string
  source: 'web' | 'native'
  index?: number // native voice index for plugin
}

const LS_KEY = 'edubloom_tts_voice'

function savePreferredVoice(v: TTSVoice | null) {
  try {
    if (!v) localStorage.removeItem(LS_KEY)
    else localStorage.setItem(LS_KEY, JSON.stringify(v))
  } catch {}
}

export function getPreferredVoice(): TTSVoice | null {
  try {
    const s = localStorage.getItem(LS_KEY)
    if (!s) return null
    const v = JSON.parse(s)
    if (v && typeof v.id === 'string') return v
  } catch {}
  return null
}

export async function listVoices(langHint?: 'en' | 'ta'): Promise<TTSVoice[]> {
  const isTa = langHint ? langHint === 'ta' : false
  const preferLang = isTa ? 'ta' : undefined
  const out: TTSVoice[] = []

  // Try Capacitor plugin on all platforms (web/native)
  try {
    const { TextToSpeech } = await import('@capacitor-community/text-to-speech') as any
    const res = await TextToSpeech.getSupportedVoices?.()
    const voices = (res?.voices || []) as Array<{ name: string; lang: string }>
    voices.forEach((v: any, i: number) => {
      out.push({ id: `native:${i}`,
        name: v?.name || `Voice ${i + 1}`,
        lang: v?.lang || '',
        source: 'native',
        index: i })
    })
  } catch {}

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const synth = window.speechSynthesis
      const ensureLoaded = () => new Promise<void>((resolve) => {
        const v = synth.getVoices()
        if (v && v.length) return resolve()
        const on = () => { try { synth.removeEventListener('voiceschanged', on as any) } catch {}; resolve() }
        try { synth.addEventListener('voiceschanged', on as any) } catch { resolve() }
        // also nudge getVoices once
        setTimeout(() => resolve(), 250)
      })
      await ensureLoaded()
      const voices = synth.getVoices() || []
      voices.forEach((v, i) => {
        const id = `web:${v.voiceURI || v.name || i}`
        out.push({ id, name: v.name || `Web Voice ${i + 1}`, lang: v.lang || '', source: 'web' })
      })
    } catch {}
  }

  return out
}

export async function setPreferredVoiceById(id: string) {
  const list = await listVoices()
  const found = list.find(v => v.id === id)
  if (found) savePreferredVoice(found)
}

/**
 * Speak text in Tamil or English.
 * - On native (Android/iOS): uses Capacitor Community TTS plugin
 * - On web: uses SpeechSynthesis API
 */
export async function speak(text: string, langHint?: 'en' | 'ta') {
  const isTa = langHint ? langHint === 'ta' : /[\u0B80-\u0BFF]/.test(text)
  const locale = isTa ? 'ta-IN' : 'en-US'

  // On native, use Capacitor plugin; on web, force Web Speech with Google US English
  if (Capacitor.isNativePlatform()) {
    try {
      const { TextToSpeech } = await import('@capacitor-community/text-to-speech') as any
      let voiceIndex: number | undefined
      try {
        const pref = getPreferredVoice()
        if (pref?.source === 'native') {
          if (typeof pref.index === 'number') voiceIndex = pref.index
          else {
            const vv = await TextToSpeech.getSupportedVoices?.()
            const arr = (vv?.voices || []) as Array<{ name: string; lang: string }>
            const idx = arr.findIndex((v: any) => (v?.name === pref.name) && (v?.lang === pref.lang))
            if (idx >= 0) voiceIndex = idx
          }
        }
      } catch {}
      await TextToSpeech.speak({
        text,
        lang: locale,
        rate: isTa ? 0.9 : 1.0,
        pitch: 1.0,
        volume: 1.0,
        category: 'ambient',
        voice: typeof voiceIndex === 'number' ? voiceIndex : undefined,
      })
      return
    } catch (e) {
      console.warn('[TTS] Native speak failed; trying web speech', e)
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

  const synth = window.speechSynthesis
  try { synth.cancel() } catch {}
  try { await ensureWebVoicesLoaded(synth) } catch {}

  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = locale
  utter.rate = isTa ? 0.9 : 1.0
  utter.pitch = 1.0
  utter.volume = 1.0

  // Try to pick a matching voice if available
  const voices = synth.getVoices?.() || []
  let chosen: SpeechSynthesisVoice | undefined
  if (webPreferredVoiceURI) {
    chosen = voices.find(v => v.voiceURI === webPreferredVoiceURI)
  }
  // Force Google US English for English on web when available
  if (!isTa) {
    chosen = chosen
      || voices.find(v => (v.name || '').toLowerCase() === 'google us english')
      || voices.find(v => (v.name || '').toLowerCase().includes('google') && (v.lang || '').toLowerCase().startsWith('en-us'))
      || voices.find(v => (v.lang || '').toLowerCase() === 'en-us' && !(v.name || '').toLowerCase().includes('microsoft'))
      || voices.find(v => (v.lang || '').toLowerCase().startsWith('en') && !(v.name || '').toLowerCase().includes('microsoft'))
  }
  // Tamil or fallback
  if (!chosen) chosen = voices.find(v => (v.lang || '').toLowerCase().startsWith(isTa ? 'ta' : 'en'))
  if (chosen) utter.voice = chosen
  try { webPreferredVoiceURI = chosen?.voiceURI || null } catch {}

  synth.speak(utter)
}

/**
 * Speak text and resolve when finished. Safe for coordinating with STT.
 */
export async function speakAsync(text: string, langHint?: 'en' | 'ta'): Promise<void> {
  const isTa = langHint ? langHint === 'ta' : /[\u0B80-\u0BFF]/.test(text)
  const locale = isTa ? 'ta-IN' : 'en-US'

  // On native, use Capacitor plugin; on web, use Web Speech with Google US English for English
  if (Capacitor.isNativePlatform()) {
    try {
      const { TextToSpeech } = await import('@capacitor-community/text-to-speech') as any
      let voiceIndex: number | undefined
      try {
        const pref = getPreferredVoice()
        if (pref?.source === 'native') {
          if (typeof pref.index === 'number') voiceIndex = pref.index
          else {
            const vv = await TextToSpeech.getSupportedVoices?.()
            const arr = (vv?.voices || []) as Array<{ name: string; lang: string }>
            const idx = arr.findIndex((v: any) => (v?.name === pref.name) && (v?.lang === pref.lang))
            if (idx >= 0) voiceIndex = idx
          }
        }
      } catch {}
      await TextToSpeech.speak({
        text,
        lang: locale,
        rate: isTa ? 0.9 : 1.0,
        pitch: 1.0,
        volume: 1.0,
        category: 'ambient',
        voice: typeof voiceIndex === 'number' ? voiceIndex : undefined,
      })
      return
    } catch (e) {
      console.warn('[TTS] Native speak failed; trying web speech', e)
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

  const synth = window.speechSynthesis
  try { synth.cancel() } catch {}
  try { await ensureWebVoicesLoaded(synth) } catch {}

  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = locale
  utter.rate = isTa ? 0.9 : 1.0
  utter.pitch = 1.0
  utter.volume = 1.0

  const voices = synth.getVoices?.() || []
  let chosen: SpeechSynthesisVoice | undefined
  if (webPreferredVoiceURI) {
    chosen = voices.find(v => v.voiceURI === webPreferredVoiceURI)
  }
  if (!isTa) {
    chosen = chosen
      || voices.find(v => (v.name || '').toLowerCase() === 'google us english')
      || voices.find(v => (v.name || '').toLowerCase().includes('google') && (v.lang || '').toLowerCase().startsWith('en-us'))
      || voices.find(v => (v.lang || '').toLowerCase() === 'en-us' && !(v.name || '').toLowerCase().includes('microsoft'))
      || voices.find(v => (v.lang || '').toLowerCase().startsWith('en') && !(v.name || '').toLowerCase().includes('microsoft'))
  }
  if (!chosen) chosen = voices.find(v => (v.lang || '').toLowerCase().startsWith(isTa ? 'ta' : 'en'))
  if (chosen) utter.voice = chosen
  try { webPreferredVoiceURI = chosen?.voiceURI || null } catch {}

  await new Promise<void>((resolve) => {
    utter.onend = () => resolve()
    utter.onerror = () => resolve()
    synth.speak(utter)
  })
}

let webPreferredVoiceURI: string | null = null

async function ensureWebVoicesLoaded(synth: SpeechSynthesis): Promise<void> {
  const existing = synth.getVoices()
  if (existing && existing.length) return
  await new Promise<void>((resolve) => {
    const on = () => { try { synth.removeEventListener('voiceschanged', on as any) } catch {}; resolve() }
    try { synth.addEventListener('voiceschanged', on as any) } catch { resolve() }
    setTimeout(() => resolve(), 250)
  })
}
/**
 * Stop any ongoing speech immediately (native + web).
 */
export async function stopSpeaking(): Promise<void> {
  try {
    const { TextToSpeech } = await import('@capacitor-community/text-to-speech') as any
    await TextToSpeech.stop?.()
  } catch {}
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel() } catch {}
  }
}
