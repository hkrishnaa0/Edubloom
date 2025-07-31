export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  grade: string;
  section: string;
  studentId: string;
  dateOfBirth: string;
  gender: string;
  contactInfo: {
    phone: string;
    address: string;
    emergencyContact: {
      name: string;
      relation: string;
      phone: string;
    };
  };
  attendanceRate: number;
  isActive: boolean;
  enrollmentDate: string;
  parentId?: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface LessonPlan {
  id: string;
  title: string;
  subject: string;
  grade: string;
  objectives: string[];
  materials: string[];
  activities: string[];
  assessment: string;
  date: string;
  teacherId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student' | 'parent';
  institution?: string;
  profilePicture?: string;
  settings?: {
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
    language: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface AppData {
  students: Student[];
  attendance: AttendanceRecord[];
  lessonPlans: LessonPlan[];
  users: User[];
}
