# Data & Storage

Edubloom persists most application data in [Firebase Firestore](https://firebase.google.com/docs/firestore) and stores media in [Supabase Storage](https://supabase.com/). Helper utilities in `src/lib/firestoreService.ts` simplify common read/write patterns.

Firestore collections include:

- `users` – profile data, roles and institutional links
- `lessons` – lesson plans and course material
- `events` – calendar and scheduling information

Supabase handles upload and retrieval of images or other large files. The [Upload Flow](../upload-flow.md) document describes how files are processed before they are referenced from Firestore documents.
