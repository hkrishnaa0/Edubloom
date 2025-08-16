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
  medicalHistory: MedicalHistory;
  attendanceRate: number;
  isActive: boolean;
  enrollmentDate: string;
  /** Array of parent user document ids */
  parentIds?: string[];
}

export interface LocalizedLine {
  en?: string;
  ta?: string;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
}

export interface MedicalHistory {
  conditions: string[];
  medications: Medication[];
  notes?: string;
  lastUpdated: string;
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
  accommodations: string[];
  assessment: string;
  date: string;
  teacherId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Activity-first planner replacing traditional lesson plans
export interface ActivityPlan {
  id: string;
  /** Institution document id this plan belongs to */
  institutionId: string;
  /** Plan title (i18n key or free text) */
  title: string;
  /** Optional description/notes */
  notes?: string;
  /** ISO date for when the plan runs */
  date: string;
  /** Planned activities by id (from activities collection) */
  activityIds: string[];
  /** Target skills (from skills collection) tied to activities */
  skillIds: string[];
  /** Optional per-plan free-text entries */
  customActivities?: string[];
  customSkills?: string[];
  /** Localized free-text entries (line-by-line mapping, e.g., index 0 in EN corresponds to index 0 in TA) */
  customActivitiesLocalized?: LocalizedLine[];
  customSkillsLocalized?: LocalizedLine[];
  /** Optional band/domain targeting for filtering */
  bandIds?: string[];
  domainIds?: string[];
  /** Ownership & audit */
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
  /** Optional phone number for the user */
  phone?: string;
  role: 'abs-admin' | 'institute' | 'teacher' | 'parent';
  /** Institution document id the user belongs to */
  institutionId?: string;
  profilePicture?: string;
  settings?: {
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
    language: string;
  };
  /** For parent users this contains the ids of their children */
  childIds?: string[];
  status: 'active' | 'pending' | 'denied';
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
  address?: string;
  admins: string[];
  teachers: string[];
  status?: 'active' | 'pending';
}

// Shared Notice type for notices feature
export interface Notice {
  id: string;
  title: string;
  content: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  author: string;
  createdAt: string;
  updatedAt: string;
  isPublished: boolean;
  tags: string[];
  targetRoles: string[];
  institutionId?: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
}

// Activity-first model (for syllabus-less daily activities)
export interface ActivityDomain {
  id: string; // Firestore doc id
  nameKey: string; // i18n key, e.g., 'domain.literacy'
  order?: number;
  institutionId?: string; // optional scoping
}

export interface ActivityBand {
  id: string; // e.g., 'early', 'primary'
  nameKey: string; // i18n key, e.g., 'band.early'
  order?: number;
  institutionId?: string;
}

export type SkillLevel = 'intro' | 'developing' | 'proficient';

export interface Skill {
  id: string;
  domainId: string;
  bandId?: string; // nullable to allow band-agnostic skills
  titleKey: string; // i18n key for title
  descKey?: string; // i18n key for description
  level?: SkillLevel;
  active: boolean;
  institutionId?: string;
}

export interface ActivityItem {
  id: string;
  titleKey: string;
  descKey?: string;
  domainIds: string[]; // one or more domains
  suggestedBandIds?: string[];
  institutionId?: string;
}

export interface ActivityLog {
  id: string;
  studentId: string;
  activityId?: string; // optional if free-text activity
  freeTextTitle?: string;
  date: string; // ISO
  observations?: string;
  evidenceUrl?: string;
  skillIds: string[];
  rating?: 1 | 2 | 3 | 4 | 5;
  createdBy: string; // uid of teacher
  institutionId?: string;
}
