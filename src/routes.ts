// Supported roles
export type Role = 'abs-admin' | 'institute' | 'parent';

export interface RouteMap {
  dashboard: string;
  students?: string;
  lessonPlans?: string;
  activitiesPlanner?: string;
  childActivities?: string;
  events: string;
  gallery: string;
  notices: string;
  profile: string;
  settings: string;
  institutions?: string;
  institutionNew?: string;
  institutionEdit?: (id: string) => string;
  joinInstitution?: string;
  requests?: string;
  /** Parent feedback submission page */
  feedback?: string;
  /** Admin feedback management page */
  feedbacks?: string;
}

export const routes: Record<Role, RouteMap> = {
  'abs-admin': {
    dashboard: '/admin/dashboard',
    students: '/admin/students',
    lessonPlans: '/admin/lesson-plans',
    activitiesPlanner: '/admin/activities-planner',
    events: '/admin/events',
    gallery: '/admin/gallery',
    notices: '/admin/notices',
    profile: '/admin/profile',
    settings: '/admin/settings',
    institutions: '/admin/institutions',
    institutionNew: '/admin/institutions/new',
    institutionEdit: (id: string) => `/admin/institutions/${id}/edit`,
    feedbacks: '/admin/feedbacks',
  },
  parent: {
    dashboard: '/parent/dashboard',
    childActivities: '/parent/child-activities',
    events: '/parent/events',
    gallery: '/parent/gallery',
    notices: '/parent/notices',
    profile: '/parent/profile',
    settings: '/parent/settings',
    activitiesPlanner: '/parent/activities-planner',
    feedback: '/parent/feedback',
  },
  institute: {
    dashboard: '/institute/dashboard',
    students: '/institute/students',
    lessonPlans: '/institute/lesson-plans',
    activitiesPlanner: '/institute/activities-planner',
    events: '/institute/events',
    gallery: '/institute/gallery',
    notices: '/institute/notices',
    profile: '/institute/profile',
    settings: '/institute/settings',
  },
};
