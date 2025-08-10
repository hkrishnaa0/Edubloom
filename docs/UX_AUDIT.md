# PupilPath Suite — UX Audit

Date: 2025-08-10

Scope: src/pages/*, global layout/components, auth flows, role-based navigation. Stack is Vite + React + React Router + Tailwind + shadcn/ui.

## Cross‑Cutting Findings

- Navigation clarity: Desktop sidebar, tablet rail, and mobile bottom nav are solid, but there’s no explicit indication of current role or environment (dev bypass). Add a compact role chip near the avatar and a persistent environment banner when `VITE_DEV_BYPASS_AUTH` is on.
- Breadcrumb semantics: Current breadcrumb is decorative text; not a semantic breadcrumb. Use a `<nav aria-label="Breadcrumb">` with list structure and link back to section roots.
- Focus states/keyboard: Buttons and inputs inherit shadcn defaults but custom icon buttons and floating FABs should ensure visible focus styles and accessible names. Verify `IconButton` renders focus ring consistently.
- i18n coverage: Many labels are translated; several strings remain hardcoded in English (e.g., admin institutions, confirm dialogs, empty states). Centralize and translate missing strings.
- Empty/error/loading: Many views handle empty states; some lack loading or error fallbacks during async fetch (e.g., Notices initial fetch). Standardize three states: loading skeleton, error retry, empty helpful copy.
- Form validation: Forms rely on toasts and minimal required checks. Add inline error messages, `aria-describedby`, and disable submit until valid. Prefer zod/yup schemas or HTML validation attributes.
- Destructive actions: `window.confirm` used in Gallery delete. Replace with consistent Dialog with clear primary/secondary actions, consequences, and keyboard focus trap.
- Consistency of actions: Creation actions split between header button and floating FAB. Ensure both paths are discoverable and do not overlap mobile bottom nav.
- Media accessibility: Images sometimes lack descriptive `alt`; videos have no captions/tracks. Provide meaningful alt text and allow subtitle upload or description.
- Responsive layout: Content paddings vary; ensure consistent `px`/`py` across pages. Check FAB overlaps with bottom nav on small devices.
- Performance cues: Large lists render full cards with images. Consider virtualization for long feeds and lazy‑load images with placeholders.

## Global Layout (DashboardLayout, MobileNavBar)

- Active state logic: Special cases for settings/notices work; consider using route match helpers to reduce duplication and errors.
- Search field: Present but non-functional globally; either wire to per‑page search or hide globally to avoid dead UI.
- Avatar button: Navigates to settings but lacks explicit `aria-label` conveying destination. Add `aria-label` and `title`.
- Mobile menu: Great TTS hooks; add `aria-expanded` on toggle and `aria-controls` referencing the menu container id.
- Bottom nav: Good active detection; ensure each button is `role="link"` or use `<Link>` for semantics.

## Authentication (LoginForm)

- Parent/staff switch: Clear, but label “Login As” not localized and lacks description. Add helper text and i18n.
- Inputs: Missing `autoComplete` attributes (`email`, `current-password`, `tel`). Add for better UX.
- Password: No visibility toggle and no “Forgot password?” flow. Add toggle and link.
- Errors: Toasts only; add inline field errors and form‑level summary for screen readers.
- Role select (signup): Admin is hidden correctly; for institute signup, clarify approval process inline.
- Language switcher: Good; also persist on URL param `?lang=` for deep links.

## Dashboards (shared/Dashboard)

- Notice carousel: Dismiss is in-memory; consider persistence per user with localStorage or Firestore.
- Card actions: “View All” navigates; consider adding “Create” where role permits for quick access.
- Loading: Uses spinners; consider skeletons for stat cards and lists.
- Metrics meaning: Add tooltips explaining metrics like “Average Attendance”.

## Notices

- Loading state: Missing initial loading indicator during fetch. Add spinner/skeleton.
- Create/Edit dialogs: Good structure; add form `required` attributes and disable primary until valid.
- Filtering: Useful; add a visible applied filters summary chip row; ensure keyboard navigation to Sheet content.
- Priority visuals: Clear; ensure color choices meet contrast AA on both themes.
- Media in notices: Viewer removed; inline render ok; add lightbox for images and aspect‑ratio constraints to prevent layout shift.

## Gallery

- Delete flow: Uses `window.confirm`; replace with Dialog for consistency and accessibility.
- Upload dialog: Ensure file input accepts correct types (`accept`), shows max size, and progress state. Allow drag‑and‑drop.
- Signed URL refresh: Good; add stale indicator or retry feedback on failures.
- Filters duplication: Both left Sheet and top Card have similar filters; deduplicate to one surface per layout breakpoint to reduce confusion.
- TTS toggle: Nice; store preference in LanguageContext (already supported) and expose state globally for consistency with other pages.

## Students/Teachers (teacher/*, institute/*)

- Not fully audited in code, but patterns suggest table views. Ensure:
  - Column visibility on small screens (stack rows or use cards)
  - Row actions reachable on mobile (overflow menu)
  - Bulk actions with clear selection affordances
  - Persistent table state (sort/filter) in URL

## Events

- Several routes map to Notices for now. Ensure terminology is consistent; if events differ (dates/venues), provide an Events‑specific view with calendar/list toggle.

## Institutions (Admin)

- List/Create/Edit:
  - Validation absent; add required indicators and inline errors.
  - Theme/Language fields should be select controls, not text inputs.
  - “Create” and “Edit” should confirm navigation on unsaved changes.
  - Add breadcrumbs back to Institutions.
- Pending approvals:
  - Free‑text institution name can create duplicates; prefer selecting existing or a dedicated “Create Institution then Approve” flow.
  - Show createdAt, and add “View details” to verify applicant info.
  - Add success/error toasts and optimistic refresh indicators.

## Join Institution (Teacher)

- Clear flow; add short explainer text on how approval works and expected SLA.
- If no institutions available, show helpful empty state and link to support.

## Pending Approval

- Minimal. Add “Sign out” and “Contact support” actions. Consider auto‑refresh/poll or a “Refresh status” button.

## Parent: My Attendance

- Table readability: Ensure date format is localized; provide legends for status badges.
- Empty state: Present; add “Contact teacher if data is missing” hint.
- Export: Consider CSV/PDF export for records.

## Settings

- Profile: Good; display email and (if applicable) institution name read‑only.
- Theme: Use a segmented control or radio group with `role="radiogroup"` for accessibility instead of generic buttons.
- Language/TTS: Correct; add short descriptions and persist notifications using toasts with i18n.

## 404 Not Found

- Ensure “Return Home” button routes based on role; it appears wired via routes map in App, but the page should present a button itself.

## Accessibility Checklist (WCAG AA targets)

- Landmarks: Add `<main>`, `<nav>`, `<header>` landmarks consistently; DashboardLayout covers some but ensure `<main>` has `role="main"`.
- Labels: All inputs have `<Label for>`; confirm icon‑only controls have `aria-label`.
- Contrast: Validate custom color tokens (warning/success) meet AA on both light/dark.
- Keyboard: Ensure dialogs/sheets trap focus and restore focus on close (shadcn/ui usually handles; verify custom composed dialogs).
- Motion/announcements: TTS is optional; for critical toasts, add `role="alert"` where appropriate.

## Performance/Network UX

- Optimistic updates: On create/edit/delete of notices and gallery items, add optimistic UI with rollback to reduce perceived latency.
- Image handling: Use `loading="lazy"`, fixed aspect ratios, and low‑quality placeholders to avoid layout shifts.
- Error boundaries: Add per‑route error boundaries with friendly messaging and retry.

## Content & Naming

- Product name: “Edubloom by GRD College” shown; confirm brand consistency across login, header, emails.
- Terminology: “Notices vs Updates vs Announcements” — consolidate terms in i18n to reduce cognitive load.

---

## High‑Impact Quick Fixes (Recommended Next Sprint)

1) Replace all destructive confirms with Dialog component (Gallery, Notices) with localized copy and clear actions.
2) Add inline validation + `autoComplete` attributes in Login/Signup and Admin Institution forms; disable submit until valid.
3) Add semantic breadcrumb and aria attributes on nav toggles; ensure focus rings on IconButtons.
4) Implement skeleton loaders for Notices and Dashboard lists; show error toasts and retry.
5) Convert Settings theme selector to accessible radio group; add `aria-live` to save feedback.
6) Persist dismissed notices per user (localStorage key: `dismissedNotices:<uid>`).
7) Ensure all images/videos have accessible text: `alt` and optional captions.
8) Deduplicate Gallery filter UI to a single surface per breakpoint and ensure no FAB overlap with bottom nav.

## Longer‑Term Improvements

- Unified search: Connect global search box to route‑aware search providers (students, notices, gallery) with a command palette (`Cmd+K`).
- Table UX: Introduce a shared table component with column configs, responsive stacking, and persisted state.
- Event view: Dedicated Events page with calendar and list, iCal export, and reminders.
- UX metrics: Instrument core flows with analytics to measure engagement and drop‑offs.

## File‑Level Pointers (Where to change)

- Global nav/breadcrumb: `src/components/DashboardLayout.tsx`
- Mobile bottom nav: `src/components/MobileNavBar.tsx`
- Auth/Forms: `src/components/LoginForm.tsx`
- Notices: `src/pages/Notices.tsx`, `src/components/NoticeCard.tsx`
- Gallery: `src/pages/Gallery.tsx`, `src/components/TimelineMedia.tsx`
- Institutions: `src/pages/admin/Institutions/*`
- Settings: `src/pages/Settings.tsx`
- i18n additions: `src/contexts/LanguageContext.tsx`

