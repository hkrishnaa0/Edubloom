declare module 'capacitor-voice-recorder' {
  export type RecorderPermission = { value: boolean }

  export type StopRecordingResult = {
    value?: {
      recordDataBase64: string
      msDuration?: number
      mimeType?: string
    }
  }

  export const VoiceRecorder: {
    canDeviceVoiceRecord?: () => Promise<RecorderPermission>
    hasAudioRecordingPermission?: () => Promise<RecorderPermission>
    requestAudioRecordingPermission?: () => Promise<void>
    startRecording: () => Promise<void>
    stopRecording: () => Promise<StopRecordingResult>
  }
}

