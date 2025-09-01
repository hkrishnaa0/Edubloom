# Architecture Overview

Edubloom is a cross-platform educational management application built with React, Vite and TypeScript. The project supports mobile and web through [Capacitor](https://capacitorjs.com/) and integrates Firebase and Supabase for data and storage.

## Technology Stack

- **React 18** with **Vite** for a fast SPA development experience.
- **TypeScript** for type safety.
- **Tailwind CSS** and Radix UI/shadcn components for styling.
- **React Router** for client‑side routing.
- **Firebase** (Authentication, Firestore, Storage) for user management and persistent data.
- **Supabase** for file uploads and media storage.
- **Capacitor** plugins for native features (StatusBar, Local Notifications, Speech Recognition, Text‑to‑Speech and more).
- **TanStack Query** for data fetching and caching.

## Application Structure

```txt
src/
├─ assets/              # Static assets used by the app
├─ components/          # Reusable UI components (e.g. DashboardLayout, AuthPortal)
├─ contexts/            # React context providers (Auth, Language, Tutorial)
├─ hooks/               # Custom React hooks
├─ lib/                 # Integration libraries (firebase, supabase, assistants, etc.)
├─ pages/               # Route components grouped by user role
├─ utils/               # General utility functions
└─ routes.ts            # Central route configuration
```

The main entry point `src/main.tsx` wires up global providers and renders `App`.

```mermaid
graph TD
  A[main.tsx] --> B[ThemeProvider]
  B --> C[AuthProvider]
  C --> D[LanguageProvider]
  D --> E[TutorialProvider]
  E --> F[App]
  F --> G[React Router]
  G --> H[Role Specific Pages]
  F --> I[Capacitor APIs]
  F --> J[Firebase & Supabase]
```

Further reading:

- [Routing & Layout](routing.md)
- [Authentication](authentication.md)
- [Data & Storage](data-storage.md)
- [Mobile Capabilities](mobile.md)

Other feature-specific docs:

- [Upload Flow](../upload-flow.md)
- [Gemini Proxy](../gemini-proxy.md)
- [UX Audit Notes](../UX_AUDIT.md)
