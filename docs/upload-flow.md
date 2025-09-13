# 6. Upload Flow

## Overview

- **Storage:** Supabase Storage (private bucket)
- **Metadata:** Captions, category, tags, uploader, and visibility (institution/global) stored in Firebase Firestore under `media` or `gallery` collections

## Client Path

- Binary upload: `src/lib/galleryApi.ts -> uploadMedia()` uploads to Supabase and returns a signed URL + object key
- Firestore write: `src/lib/firestoreService.ts -> addGalleryItem()` persists metadata with `institutionId` or `isGlobal`

## Supabase Notes

- Bucket: `media` (private)
- Keys: `gallery/{institutionId|global}/<timestamp>-<safeName>`
- Signed URLs for delivery

## Environment Variables

- Supabase: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_BUCKET`, `VITE_SUPABASE_SIGNED_TTL`
- Firebase: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`

## Storage Policies

- Use Supabase SQL editor to set select/insert/delete policies for anon role
- For production, restrict with RLS or use Edge Functions

## Diagram

```mermaid
%% See docs/diagrams/upload-flow.mmd for source

flowchart TD
  User --> App
  App --> uploadMedia
  uploadMedia --> SupabaseStorage
  App --> addGalleryItem
  addGalleryItem --> Firestore
  SupabaseStorage --> signedURL
  App --> signedURL
```
