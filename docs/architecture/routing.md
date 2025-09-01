# Routing & Layout

Edubloom uses [React Router](https://reactrouter.com/) to organize the interface into role‑specific sections. All routes are declared in `src/routes.ts` and consumed by `App.tsx`.

```mermaid
graph TD
  A[App.tsx] --> B[/admin/*]
  A --> C[/institute/*]
  A --> D[/parent/*]
  A --> E[others]
```

Each segment renders a dashboard tailored to the authenticated user's role:

- **Admin** routes manage institutions, students and events.
- **Institute** routes allow teachers and administrators to manage their campus.
- **Parent** routes provide visibility into a child's progress and activities.

`ProtectedRoute` components wrap sensitive pages to ensure only users with the proper role can access them. Once authenticated, pages share a common `DashboardLayout` which provides navigation, theming and responsive structure.
