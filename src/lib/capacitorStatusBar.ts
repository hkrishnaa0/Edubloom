import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'

/**
 * Configure native status bar so app content does not render under it.
 * Safe to call on web; no-ops there.
 */
export async function setupStatusBar() {
  try {
    // Only run on native platforms
    if (!Capacitor.isNativePlatform()) return

    // Do not overlay the webview; keeps header below status bar
    await StatusBar.setOverlaysWebView({ overlay: false })

    // Apply a readable style. You can tweak per theme if desired.
    await StatusBar.setStyle({ style: Style.Dark })

    // Optionally, set a background color on Android to match the app theme
    if (Capacitor.getPlatform() === 'android') {
      // Golden brand with better contrast; adjust as needed
      await StatusBar.setBackgroundColor({ color: '#1E2231' })
    }
  } catch (err) {
    // Silently ignore if the plugin is unavailable or any call fails
    console.warn('[setupStatusBar] Ignored error:', err)
  }
}
