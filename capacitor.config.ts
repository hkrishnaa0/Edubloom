import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.edubloom.app',
  appName: 'Edubloom',
  webDir: 'dist',
  plugins: {
    StatusBar: {
      // Ensure the webview is laid out below the status bar / notification bar
      overlays: false,
      // Optionally set a background color to match your app theme
      // backgroundColor: '#ffffff',
    },
  },
  android: {
    // Request runtime microphone permission on Android
    permissions: ['android.permission.RECORD_AUDIO'],
  },
  ios: {
    // Microphone usage description displayed on first access
    info: {
      NSMicrophoneUsageDescription: 'Allow Edubloom to access the microphone to record audio.',
      NSSpeechRecognitionUsageDescription: 'Allow Edubloom to recognize your speech for voice commands.',
    },
  },
};

export default config;
