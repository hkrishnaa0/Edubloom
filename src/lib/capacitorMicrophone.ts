import { Capacitor } from '@capacitor/core'

let mediaRec: MediaRecorder | null = null
let mediaChunks: BlobPart[] = []

/**
 * Request permission to use the device microphone.
 * Uses the native VoiceRecorder plugin on device; falls back to
 * a quick getUserMedia call on the web.
 */
export async function requestMicrophonePermission(): Promise<void> {
  try {
    if (Capacitor.isNativePlatform()) {
      try {
        const { VoiceRecorder } = await import('capacitor-voice-recorder') as typeof import('capacitor-voice-recorder')
        await VoiceRecorder.requestAudioRecordingPermission?.()
        return
      } catch (e) {
        // If plugin import fails on native, fall through to web permission
        console.warn('[mic] Native recorder plugin not available; trying web permission', e)
      }
    }
    if (navigator?.mediaDevices?.getUserMedia) {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } as any,
      })
      stream.getTracks().forEach(t => t.stop())
    }
  } catch (err) {
    console.warn('[requestMicrophonePermission] Ignored error:', err)
  }
}

/** Start recording audio and keep data in memory */
export async function startRecording(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      const { VoiceRecorder } = await import('capacitor-voice-recorder') as typeof import('capacitor-voice-recorder')
      await VoiceRecorder.startRecording()
      return
    } catch (e) {
      console.warn('[mic] Native recorder plugin not available; falling back to web', e)
      // fall through to web MediaRecorder
    }
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } as any,
  })
  mediaRec = new MediaRecorder(stream)
  mediaChunks = []
  mediaRec.ondataavailable = e => { if (e.data.size > 0) mediaChunks.push(e.data) }
  mediaRec.start()
}

/** Stop recording and return a Blob of audio data */
export async function stopRecording(): Promise<Blob | null> {
  if (Capacitor.isNativePlatform()) {
    try {
      const { VoiceRecorder } = await import('capacitor-voice-recorder') as typeof import('capacitor-voice-recorder')
      const res = await VoiceRecorder.stopRecording()
      const b64 = res?.value?.recordDataBase64
      const mime = res?.value?.mimeType || 'audio/m4a'
      if (!b64) return null
      return b64ToBlob(b64, mime)
    } catch (e) {
      console.warn('[mic] Native recorder plugin not available; falling back to web', e)
      // fall through to web MediaRecorder flush
    }
  }

  return await new Promise(resolve => {
    if (!mediaRec) return resolve(null)
    mediaRec.onstop = () => {
      const blob = new Blob(mediaChunks, { type: 'audio/webm' })
      mediaRec?.stream.getTracks().forEach(t => t.stop())
      mediaRec = null
      mediaChunks = []
      resolve(blob)
    }
    mediaRec.stop()
  })
}

function b64ToBlob(b64: string, type: string): Blob {
  const byteCharacters = atob(b64)
  const byteNumbers = new Array(byteCharacters.length)
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i)
  }
  const byteArray = new Uint8Array(byteNumbers)
  return new Blob([byteArray], { type })
}
