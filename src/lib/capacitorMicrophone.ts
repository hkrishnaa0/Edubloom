import { Capacitor } from '@capacitor/core'

/**
 * Request permission to use the device microphone.
 * Safe to call on web; no-ops there.
 */
export async function requestMicrophonePermission() {
  try {
    if (!Capacitor.isNativePlatform()) return
    if (navigator?.mediaDevices?.getUserMedia) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach(t => t.stop())
    }
  } catch (err) {
    console.warn('[requestMicrophonePermission] Ignored error:', err)
  }
}
