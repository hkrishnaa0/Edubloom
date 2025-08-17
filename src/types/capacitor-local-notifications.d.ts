declare module '@capacitor/local-notifications' {
  export interface PermissionStatus { display: 'granted' | 'denied' | 'prompt'; }
  export interface LocalNotificationSchema {
    id: number;
    title?: string;
    body?: string;
    schedule?: { at?: Date };
    sound?: string | null;
    attachments?: any;
    actionTypeId?: string;
    extra?: any;
  }
  export const LocalNotifications: {
    checkPermissions(): Promise<PermissionStatus>;
    requestPermissions(): Promise<PermissionStatus>;
    schedule(options: { notifications: LocalNotificationSchema[] }): Promise<void>;
  };
}
