# 1. Architecture Overview

Edubloom is a cross-platform educational management platform built with React, Vite, and TypeScript. It supports both web and mobile (via Capacitor) and integrates Firebase and Supabase for authentication, data, and media storage.

## Technology Stack

- **React 18** + **Vite**: Fast SPA development
- **TypeScript**: Type safety
- **Tailwind CSS** + Radix UI/shadcn: Modern UI
- **React Router**: Client-side routing
- **Firebase**: Auth, Firestore, Storage
- **Supabase**: File/media storage
- **Capacitor**: Native mobile features
- **TanStack Query**: Data fetching/caching

## Folder Structure

```
src/
├── assets/       # Static assets (images, videos, etc.)
├── components/   # Reusable UI components
├── contexts/     # React context providers (Auth, Language, Tutorial)
├── hooks/        # Custom React hooks
├── lib/          # Integrations (firebase, supabase, assistants, etc.)
├── pages/        # Route components by user role
├── utils/        # Utility functions
└── routes.ts     # Central route configuration
```

## Entry Point & Providers

The main entry point is `src/main.tsx`, which wires up global providers and renders the app:

```mermaid
graph TD
  main.tsx --> ThemeProvider
  ThemeProvider --> AuthProvider
  AuthProvider --> LanguageProvider
  LanguageProvider --> TutorialProvider
  TutorialProvider --> App
  App --> ReactRouter
  App --> CapacitorAPIs
  App --> FirebaseSupabase
```

## Next Steps

- [2. Routing & Layout](routing.md)
- [3. Authentication](authentication.md)
- [4. Data & Storage](data-storage.md)
- [5. Mobile Capabilities](mobile.md)
- [6. Upload Flow](../upload-flow.md)
- [7. Gemini Proxy](../gemini-proxy.md)
