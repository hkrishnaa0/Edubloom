# Mobile Capabilities

Through [Capacitor](https://capacitorjs.com/), Edubloom can be compiled to native mobile apps. The following plugins are used to access device features:

- `capacitor-status-bar` to customise the native status bar
- `@capacitor/local-notifications` for local alerts
- `capacitor-voice-recorder`, `@capacitor-community/speech-recognition` and `@capacitor-community/text-to-speech` for voice interactions

Capacitor configuration lives in `capacitor.config.ts` and platform‑specific code can be added under the `resources/` directory when building for iOS or Android.
