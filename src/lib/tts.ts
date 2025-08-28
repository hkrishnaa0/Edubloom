import { Capacitor } from '@capacitor/core'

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
      await TextToSpeech.speak({
        text,
        locale,
        rate: isTa ? 0.9 : 1.0,
        pitch: 1.0,
        volume: 1.0,
        category: 'ambient',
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
  const preferred = voices.find(v => (v.lang || '').toLowerCase().startsWith(isTa ? 'ta' : 'en'))
  if (preferred) utter.voice = preferred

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
      await TextToSpeech.speak({
        text,
        locale,
        rate: isTa ? 0.9 : 1.0,
        pitch: 1.0,
        volume: 1.0,
        category: 'ambient',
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
  const preferred = voices.find(v => (v.lang || '').toLowerCase().startsWith(isTa ? 'ta' : 'en'))
  if (preferred) utter.voice = preferred

  await new Promise<void>((resolve) => {
    utter.onend = () => resolve()
    utter.onerror = () => resolve()
    synth.speak(utter)
  })
}
