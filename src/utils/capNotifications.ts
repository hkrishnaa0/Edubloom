import { Capacitor } from '@capacitor/core';

export async function tryLocalNotify(title: string, body: string) {
  if (!Capacitor.isNativePlatform()) return;
  try {
    // Avoid Vite resolving the import when the plugin isn't installed in web
    const dynImport: (m: string) => Promise<any> = new Function('m', 'return import(m)') as any;
    const { LocalNotifications } = await dynImport('@capacitor/local-notifications');
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      const req = await LocalNotifications.requestPermissions();
      if (req.display !== 'granted') return;
    }
    await LocalNotifications.schedule({
      notifications: [
        {
          id: Math.floor(Math.random() * 1_000_000),
          title,
          body,
          schedule: { at: new Date(Date.now() + 100) },
          sound: undefined,
          attachments: undefined,
          actionTypeId: '',
          extra: undefined,
        },
      ],
    });
  } catch (e) {
    // Plugin not installed or other error; safely ignore
    return;
  }
}
