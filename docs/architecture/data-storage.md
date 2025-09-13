# 4. Data & Storage

Edubloom persists application data in Firebase Firestore and stores media in Supabase Storage. Helper utilities in `src/lib/firestoreService.ts` simplify common read/write patterns.

## Firestore Collections

- `users`: Profile data, roles, institutional links
- `lessons`: Lesson plans and course material
- `events`: Calendar and scheduling information
- `media`: Uploaded images/videos metadata

## Supabase Storage

- Handles upload and retrieval of images, videos, and other large files
- Bucket: `media` (default)
- Keys: `gallery/{institutionId|global}/<timestamp>-<safeName>`
- Signed URLs are used for secure delivery

## Diagram

```mermaid
%% See docs/diagrams/data-storage.mmd for source

flowchart TD
  subgraph Firestore
    users
    lessons
    events
    media
  end
  subgraph Supabase
    bucket_media
    signed_urls
  end
  App --> Firestore
  App --> Supabase
```

## References

- See [Upload Flow](../upload-flow.md) for details on file processing
- See `src/lib/galleryApi.ts` and `src/lib/firestoreService.ts` for implementation
