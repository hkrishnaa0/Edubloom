export type Role = 'admin' | 'institute' | 'teacher' | 'parent';

export interface UserProfile {
  uid: string;
  email?: string;
  displayName?: string;
  role: Role;
  institutionId?: string;
  parentOf?: string[]; // studentIds
  status?: 'pending' | 'active' | 'suspended';
  createdAt?: number;
}

export interface Institution {
  id: string;
  name: string;
  address?: string;
  contactEmail?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
  createdBy: string; // admin uid
  approvedBy?: string; // admin uid
}

export interface StudentBio {
  id: string;
  institutionId: string;
  name: string;
  rollNo: string;
  contact?: { phone?: string; email?: string; address?: string };
  parentIds: string[];
  medicalHistory?: string;
  status: 'pending' | 'active';
}

export interface AttendanceRecord {
  id?: string;
  studentId: string;
  date: string; // ISO date
  present: boolean;
  recordedBy: string; // teacher uid
  notes?: string;
}

export interface Notice {
  id: string;
  institutionId: string;
  authorId: string;
  authorRole: 'institute' | 'teacher';
  title: string;
  body: string;
  createdAt: number;
}

export interface MediaItemMeta {
  id: string;
  filename: string;
  contentType: string;
  size: number;
  uploadedAt: number;
  uploadedBy: string;
  institutionId?: string;
  visibility: 'public' | 'institution';
}

