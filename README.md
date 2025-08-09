PupilPath Suite — ERP (Bun/Vite/React + Firebase + MongoDB)

Overview
- Bun/Vite/React frontend with Firebase Auth + Firestore for RBAC and data.
- Serverless media via MongoDB Atlas App Services (Realm Web SDK) directly from the web app.
- Roles: admin, institute, teacher, parent. Role-based dashboards and access.

Monorepo
- apps/web: Vite React app (TypeScript)

Quick Start
1) Prereqs
- Bun installed
- Node-compatible MongoDB instance
- Firebase project with Auth (Google provider) and Firestore enabled

2) Configure web
- Copy apps/web/.env.example to apps/web/.env and fill Firebase config and MongoDB Atlas App ID (VITE_MONGO_APP_ID)
- Suggested Firestore rules in apps/web/src/security/firestore.rules.suggested.txt

3) Configure MongoDB Atlas App Services
- Create an Atlas App and enable authentication:
  - Recommended: Custom JWT using Firebase ID tokens (JWKS: Google securetoken) so users sign in with Firebase and are recognized by Atlas
  - For development: enable Anonymous auth
- Set App ID in apps/web/.env as VITE_MONGO_APP_ID; service name defaults to mongodb-atlas; DB name defaults to pupilpath

4) Install deps
- From repo root: bun install (installs workspaces)

5) Run
- bun run dev:web

Data Model (Firestore)
- users/{uid}: { role, institutionId?, parentOf?, status }
- institutions/{id}: { name, status, createdAt, createdBy, approvedBy? }
- students/{id}: { institutionId, name, rollNo, contact, parentIds[], medicalHistory, status }
- students/{id}/attendance/{attId}: { date, present, recordedBy, notes? }
- notices/{id}: { institutionId, authorId, authorRole, title, body, createdAt }

RBAC Summary
- Admin: manage institutions (create, approve), view usage
- Institute: manage own teachers and students; notices R/W; gallery upload
- Teacher: manage students (attendance, link parents); notices R/W; gallery upload
- Parent: read-only child data; read notices; view gallery

Production Notes
- Enforce Firestore rules before launch (see suggested rules)
- For media RBAC, configure Atlas App Services Custom JWT to validate Firebase ID tokens and use rules to restrict read/write. Without extra claims (e.g., institutionId), treat media as shared within the app or encode access at the client.
- For large files/streaming, consider Atlas Functions + HTTPS endpoints or a storage service; current approach stores binary in a single document and serves via download to Blob URLs.
