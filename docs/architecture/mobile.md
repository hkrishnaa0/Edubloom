# 5. Mobile Capabilities

Edubloom uses [Capacitor](https://capacitorjs.com/) to compile the app to native mobile platforms (iOS/Android).

## Plugins Used

- `capacitor-status-bar`: Customizes native status bar
- `@capacitor/local-notifications`: Local alerts
- `capacitor-voice-recorder`, `@capacitor-community/speech-recognition`, `@capacitor-community/text-to-speech`: Voice interactions

## Configuration

- Capacitor config: `capacitor.config.ts`
- Platform-specific code: `resources/` directory
- Android/iOS builds: See `android/` and `resources/`

## Notes

- Mobile features are accessed via Capacitor plugins and React hooks
- The app can be distributed via app stores or run as a PWA

## Diagram

```mermaid
%% See docs/diagrams/mobile-capabilities.mmd for source

flowchart TD
  App --> Capacitor
  Capacitor --> StatusBar
  Capacitor --> LocalNotifications
  Capacitor --> VoiceRecorder
  Capacitor --> SpeechRecognition
  Capacitor --> TextToSpeech
```
