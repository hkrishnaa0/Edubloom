export type Role = 'admin' | 'teacher' | 'student' | 'parent' | 'institute-admin';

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
  myAttendance?: string;
  institutions?: string;
  institutionNew?: string;
  institutionEdit?: (id: string) => string;
  joinInstitution?: string;
}

export const routes: Record<Role, RouteMap> = {
  admin: {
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
  student: {
    dashboard: '/student/dashboard',
    calendar: '/student/calendar',
    myAttendance: '/student/my-attendance',
    gallery: '/student/gallery',
    notices: '/student/notices',
    profile: '/student/profile',
    settings: '/student/settings',
  },
  parent: {
    dashboard: '/parent/dashboard',
    calendar: '/parent/calendar',
    myAttendance: '/parent/my-attendance',
    gallery: '/parent/gallery',
    notices: '/parent/notices',
    profile: '/parent/profile',
    settings: '/parent/settings',
  },
  'institute-admin': {
    dashboard: '/institute-admin/dashboard',
    students: '/institute-admin/students',
    attendance: '/institute-admin/attendance',
    lessonPlans: '/institute-admin/lesson-plans',
    reports: '/institute-admin/reports',
    calendar: '/institute-admin/calendar',
    gallery: '/institute-admin/gallery',
    notices: '/institute-admin/notices',
    profile: '/institute-admin/profile',
    settings: '/institute-admin/settings',
  },
};
