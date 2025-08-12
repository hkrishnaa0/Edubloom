export type Role = 'abs-admin' | 'institute' | 'teacher' | 'parent';

export interface RouteMap {
  dashboard: string;
  students?: string;
  lessonPlans?: string;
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
  teachers?: string;
}

export const routes: Record<Role, RouteMap> = {
  'abs-admin': {
    dashboard: '/admin/dashboard',
    students: '/admin/students',
    lessonPlans: '/admin/lesson-plans',
    events: '/admin/events',
    gallery: '/admin/gallery',
    notices: '/admin/notices',
    profile: '/admin/profile',
    settings: '/admin/settings',
    institutions: '/admin/institutions',
    institutionNew: '/admin/institutions/new',
    institutionEdit: (id: string) => `/admin/institutions/${id}/edit`,
  },
  teacher: {
    dashboard: '/teacher/dashboard',
    students: '/teacher/students',
    lessonPlans: '/teacher/lesson-plans',
    events: '/teacher/events',
    gallery: '/teacher/gallery',
    notices: '/teacher/notices',
    profile: '/teacher/profile',
    settings: '/teacher/settings',
    joinInstitution: '/join-institution',
  },
  parent: {
    dashboard: '/parent/dashboard',
    events: '/parent/events',
    gallery: '/parent/gallery',
    notices: '/parent/notices',
    profile: '/parent/profile',
    settings: '/parent/settings',
  },
  institute: {
    dashboard: '/institute/dashboard',
    students: '/institute/students',
    teachers: '/institute/teachers',
    lessonPlans: '/institute/lesson-plans',
    events: '/institute/events',
    gallery: '/institute/gallery',
    notices: '/institute/notices',
    profile: '/institute/profile',
    settings: '/institute/settings',
  },
};
