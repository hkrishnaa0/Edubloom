# Authentication

Authentication is centralised in `src/contexts/AuthContext.tsx`. The context wraps Firebase Authentication and augments the user object with role and institution data from Firestore.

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

`AuthProvider` exposes `signIn`, `signOut` and the current user. Downstream components subscribe via `useAuth()`.
