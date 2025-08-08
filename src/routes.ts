export type Role = 'abs-admin' | 'institute' | 'teacher' | 'parent';

export interface RouteMap {
  dashboard: string;
  students?: string;
  attendance?: string;
  lessonPlans?: string;
  reports?: string;
  calendar: string;
  gallery: string;
  notices: string;
  profile: string;
  settings: string;
  institutions?: string;
  institutionNew?: string;
  institutionEdit?: (id: string) => string;
  joinInstitution?: string;
}

export const routes: Record<Role, RouteMap> = {
  'abs-admin': {
    dashboard: '/admin/dashboard',
    students: '/admin/students',
    attendance: '/admin/attendance',
    lessonPlans: '/admin/lesson-plans',
    reports: '/admin/reports',
    calendar: '/admin/calendar',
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
    attendance: '/teacher/attendance',
    lessonPlans: '/teacher/lesson-plans',
    reports: '/teacher/reports',
    calendar: '/teacher/calendar',
    gallery: '/teacher/gallery',
    notices: '/teacher/notices',
    profile: '/teacher/profile',
    settings: '/teacher/settings',
    joinInstitution: '/join-institution',
  },
  parent: {
    dashboard: '/parent/dashboard',
    calendar: '/parent/calendar',
    gallery: '/parent/gallery',
    notices: '/parent/notices',
    profile: '/parent/profile',
    settings: '/parent/settings',
  },
  institute: {
    dashboard: '/institute/dashboard',
    students: '/institute/students',
    attendance: '/institute/attendance',
    lessonPlans: '/institute/lesson-plans',
    reports: '/institute/reports',
    calendar: '/institute/calendar',
    gallery: '/institute/gallery',
    notices: '/institute/notices',
    profile: '/institute/profile',
    settings: '/institute/settings',
  },
};
