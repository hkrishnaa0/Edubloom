Upload Flow Overview

- Storage: Supabase Storage (single backend)
- Metadata: Captions, category, tags, uploader, and visibility (institution/global) are stored in Firebase Firestore under `gallery`.

Client Path

- Binary upload: `src/lib/galleryApi.ts -> uploadMedia()` uploads to Supabase via `@supabase/supabase-js` and returns a signed URL + object key.
- Firestore write: `src/lib/firestoreService.ts -> addGalleryItem()` persists metadata with `institutionId` or `isGlobal`.

Supabase Notes

- Keep the bucket Private and use signed URLs for delivery.
- Suggested bucket: `media`; keys are `gallery/{institutionId|global}/<timestamp>-<safeName>`.
- The UI refreshes signed URLs on load and when opening the viewer.

Environment Variables (Client)

- Supabase:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_SUPABASE_BUCKET` (default: `media`)
  - `VITE_SUPABASE_SIGNED_TTL` (seconds; default: `3600`)
- Firebase (Firestore/Auth):
  - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`

Environment

- This project reads from a single `.env` file. Set the variables listed above.

Supabase Storage Policies (client-only, anon role)

- Run in SQL editor (adjust bucket name if needed). The delete policy name matches your request.

```
create policy "anon-select-media 1ps738_0" on storage.objects
for select to anon using (bucket_id = 'media');

create policy "anon-insert-media 1ps738_0" on storage.objects
for insert to anon with check (bucket_id = 'media');

create policy "anon-delete-media 1ps738_0" on storage.objects
for delete to anon using (bucket_id = 'media');
```

Hardening (recommended for production)

- Use Supabase Auth and restrict Storage with RLS (e.g., allow only certain roles or institution-scoped prefixes).
- Or move upload/delete into a Supabase Edge Function (service role) and call it from the client; keep the bucket private and remove client delete policy.
