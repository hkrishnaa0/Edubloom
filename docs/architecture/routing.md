# 2. Routing & Layout

Edubloom uses React Router to organize the interface into role-specific sections. All routes are declared in `src/routes.ts` and consumed by `App.tsx`.

## Route Structure

- **Admin**: Manage institutions, students, events
- **Institute**: Manage campus, teachers, students
- **Parent**: View child's progress and activities
- **Other**: General access pages

ProtectedRoute components wrap sensitive pages to ensure only users with the proper role can access them. Once authenticated, pages share a common `DashboardLayout` for navigation, theming, and responsive structure.

## Example

```mermaid
graph TD
  App.tsx --> /admin/*
  App.tsx --> /institute/*
  App.tsx --> /parent/*
  App.tsx --> /other
```

## Diagram

```mermaid
%% See docs/diagrams/routing-layout.mmd for source

graph TD
  App.tsx --> /admin/*
  App.tsx --> /institute/*
  App.tsx --> /parent/*
  App.tsx --> /other
```

- All routing logic is centralized in `src/routes.ts`.
- Role-based layouts and guards are implemented in `src/components/DashboardLayout.tsx` and `src/components/ProtectedRoute.tsx`.
