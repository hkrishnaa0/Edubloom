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

  if (Capacitor.isNativePlatform()) {
    try {
      const { TextToSpeech } = await import('@capacitor-community/text-to-speech') as any
      const res = await TextToSpeech.getSupportedVoices?.()
      const voices = (res?.voices || []) as Array<{ name: string; lang: string }>
      voices.forEach((v: any, i: number) => {
        if (!preferLang || (v?.lang || '').toLowerCase().startsWith(preferLang)) {
          out.push({ id: `native:${i}`, name: v?.name || `Voice ${i + 1}`, lang: v?.lang || '', source: 'native', index: i })
        } else {
          out.push({ id: `native:${i}`, name: v?.name || `Voice ${i + 1}`, lang: v?.lang || '', source: 'native', index: i })
        }
      })
    } catch {}
  }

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

  if (Capacitor.isNativePlatform()) {
    try {
      const { TextToSpeech } = await import('@capacitor-community/text-to-speech') as any
      // Try preferred native voice index if available
      let voiceIndex: number | undefined
      try {
        const pref = getPreferredVoice()
        if (pref?.source === 'native') {
          // Map by index if still valid, else attempt by (name,lang)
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
      // Fall through to web speech if plugin not available
      console.warn('[TTS] Native TTS unavailable, falling back to web speech', e)
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

  const synth = window.speechSynthesis
  try { synth.cancel() } catch {}

  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = locale
  utter.rate = isTa ? 0.9 : 1.0
  utter.pitch = 1.0
  utter.volume = 1.0

  // Try to pick a matching voice if available
  const voices = synth.getVoices?.() || []
  const pref = getPreferredVoice()
  let chosen: SpeechSynthesisVoice | undefined
  if (pref?.source === 'web') {
    chosen = voices.find(v => (pref.id.endsWith(v.voiceURI) || v.name === pref.name))
  }
  // Prefer Google US English on desktop when speaking English
  if (!chosen && !isTa) {
    chosen = voices.find(v => (v.name || '').toLowerCase().includes('google us english'))
  }
  if (!chosen) chosen = voices.find(v => (v.lang || '').toLowerCase().startsWith(isTa ? 'ta' : 'en'))
  if (chosen) utter.voice = chosen

  synth.speak(utter)
}

/**
 * Speak text and resolve when finished. Safe for coordinating with STT.
 */
export async function speakAsync(text: string, langHint?: 'en' | 'ta'): Promise<void> {
  const isTa = langHint ? langHint === 'ta' : /[\u0B80-\u0BFF]/.test(text)
  const locale = isTa ? 'ta-IN' : 'en-US'

  if (Capacitor.isNativePlatform()) {
    try {
      const { TextToSpeech } = await import('@capacitor-community/text-to-speech') as any
      // preferred native voice as above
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
      console.warn('[TTS] Native TTS unavailable, falling back to web speech', e)
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

  const synth = window.speechSynthesis
  try { synth.cancel() } catch {}

  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = locale
  utter.rate = isTa ? 0.9 : 1.0
  utter.pitch = 1.0
  utter.volume = 1.0

  const voices = synth.getVoices?.() || []
  const pref = getPreferredVoice()
  let chosen: SpeechSynthesisVoice | undefined
  if (pref?.source === 'web') {
    chosen = voices.find(v => (pref.id.endsWith(v.voiceURI) || v.name === pref.name))
  }
  if (!chosen && !isTa) {
    chosen = voices.find(v => (v.name || '').toLowerCase().includes('google us english'))
  }
  if (!chosen) chosen = voices.find(v => (v.lang || '').toLowerCase().startsWith(isTa ? 'ta' : 'en'))
  if (chosen) utter.voice = chosen

  await new Promise<void>((resolve) => {
    utter.onend = () => resolve()
    utter.onerror = () => resolve()
    synth.speak(utter)
  })
}

/**
 * Stop any ongoing speech immediately (native + web).
 */
export async function stopSpeaking(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      const { TextToSpeech } = await import('@capacitor-community/text-to-speech') as any
      await TextToSpeech.stop()
    } catch {}
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel() } catch {}
  }
}
