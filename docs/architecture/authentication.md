# 3. Authentication

Authentication is centralized in `src/contexts/AuthContext.tsx` using Firebase Authentication. The context augments the user object with role and institution data from Firestore.

## Flow

1. User signs in via email/password or OAuth.
2. Firebase Auth validates credentials.
3. AuthContext fetches user profile, role, and institution from Firestore.
4. User object is stored in React context and available via `useAuth()`.

## Sequence Diagram

```mermaid
sequenceDiagram
  participant U as User
  participant A as AuthContext
  participant FA as FirebaseAuth
  participant FS as Firestore
  U->>A: signIn(email, password)
  A->>FA: signInWithEmailAndPassword
  FA-->>A: auth user
  A->>FS: fetch user document
  FS-->>A: role/institution info
  A-->>U: user stored in context
```

## Diagram

```mermaid
%% See docs/diagrams/authentication.mmd for source

sequenceDiagram
  participant U as User
  participant A as AuthContext
  participant FA as FirebaseAuth
  participant FS as Firestore
  U->>A: signIn(email, password)
  A->>FA: signInWithEmailAndPassword
  FA-->>A: auth user
  A->>FS: fetch user document
  FS-->>A: role/institution info
  A-->>U: user stored in context
```

## API

- `AuthProvider` exposes `signIn`, `signOut`, and the current user.
- Downstream components subscribe via `useAuth()`.
