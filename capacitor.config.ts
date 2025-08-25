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
};

export default config;
