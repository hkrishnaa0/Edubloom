# Edubloom

Edubloom is a cross‑platform educational management platform for institutions and parents. The project is built with React, Vite and TypeScript and targets both web and mobile through [Capacitor](https://capacitorjs.com/).

## Features

- Role‑based dashboards for ABS administrators, institutes and parents
- Firebase Authentication and Firestore persistence
- Supabase storage for media uploads
- Responsive UI with Tailwind CSS and shadcn/Radix components
- Optional mobile capabilities such as notifications, speech recognition and text‑to‑speech via Capacitor plugins

## Documentation

Architecture

- [Overview](docs/architecture/overview.md)
- [Routing & Layout](docs/architecture/routing.md)
- [Authentication](docs/architecture/authentication.md)
- [Data & Storage](docs/architecture/data-storage.md)
- [Mobile Capabilities](docs/architecture/mobile.md)

Additional Docs

- [Upload Flow](docs/upload-flow.md)
- [Gemini Proxy](docs/gemini-proxy.md)
- [UX Audit](docs/UX_AUDIT.md)

## Getting Started

```bash
npm install
npm run dev      # start web development server
npm run dev:mobile  # start with mobile configuration
npm run build    # build for production
```

Additional scripts are defined in `package.json` for linting (`npm run lint`) and production previews (`npm run preview`).

## Tech Stack

- React 18 + Vite
- TypeScript
- Tailwind CSS
- React Router
- Firebase (Auth, Firestore, Storage)
- Supabase
- Capacitor
- TanStack Query

## License

This project is private and intended for internal use.

