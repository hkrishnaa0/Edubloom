export interface Student {
  id: string;
  /** Firestore user document id for this student */
  userId?: string;
  /** Institution document id this student belongs to */
  institutionId: string;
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
  /** Array of parent user document ids */
  parentIds?: string[];
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  /** Institution document id this record belongs to */
  institutionId: string;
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
  /** Institution document id this lesson plan belongs to */
  institutionId: string;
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
  /** Unique identifier for the user */
  uid: string;
  /** Optional legacy id field */
  id?: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student' | 'parent';
  /** Institution document id the user belongs to */
  institutionId: string;
  profilePicture?: string;
  settings?: {
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
    language: string;
  };
  /** For parent users this contains the ids of their children */
  childIds?: string[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AppData {
  institutions: Institution[];
  students: Student[];
  attendance: AttendanceRecord[];
  lessonPlans: LessonPlan[];
  users: User[];
}

export interface Institution {
  id: string;
  name: string;
  address: string;
  contactInfo: {
    phone?: string;
    email?: string;
  };
  settings?: {
    theme?: 'light' | 'dark' | 'system';
    language?: string;
  };
  /** Optional metadata used by administrative workflows */
  adminId?: string;
  joinCode?: string;
  createdAt?: string;
}
