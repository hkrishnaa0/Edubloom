import * as Realm from 'realm-web';

const APP_ID = import.meta.env.VITE_MONGO_APP_ID as string; // e.g., "your-app-id"
const SERVICE = (import.meta.env.VITE_MONGO_SERVICE_NAME as string) || 'mongodb-atlas';
const DB_NAME = (import.meta.env.VITE_MONGO_DB as string) || 'pupilpath';

let app: Realm.App | null = null;

export function getRealmApp() {
  if (!app) app = new Realm.App({ id: APP_ID });
  return app;
}

export async function ensureRealmUser(getFirebaseToken?: () => Promise<string | undefined>) {
  const app = getRealmApp();
  if (app.currentUser && app.currentUser.isLoggedIn) return app.currentUser;

  // Prefer Custom JWT with Firebase ID token if provided
  if (getFirebaseToken) {
    const jwt = await getFirebaseToken();
    if (jwt) {
      try {
        const creds = Realm.Credentials.jwt(jwt);
        return await app.logIn(creds);
      } catch (e) {
        console.warn('JWT login failed, falling back to anonymous', e);
      }
    }
  }

  // Fallback: anonymous for dev
  const anon = Realm.Credentials.anonymous();
  return await app.logIn(anon);
}

export async function mongoClient(getFirebaseToken?: () => Promise<string | undefined>) {
  const user = await ensureRealmUser(getFirebaseToken);
  return user.mongoClient(SERVICE);
}

export function db(client: Realm.Services.MongoDB) {
  return client.db(DB_NAME);
}

