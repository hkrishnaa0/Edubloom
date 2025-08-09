// Sample data for the Edubloom system

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  grade: string;
  dateOfBirth: string;
  address: string;
  parentId: string;
  emergencyContacts: EmergencyContact[];
  medicalHistory: MedicalHistory;
  attendanceRate: number;
  isActive: boolean;
  enrollmentDate: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  isPrimary: boolean;
}

export interface MedicalHistory {
  conditions: string[];
  medications: Medication[];
  notes?: string;
  lastUpdated: string;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
}

// Immunization interface removed for simplified medical history

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string;
}

export interface LessonPlan {
  id: string;
  title: string;
  subject: string;
  grade: string;
  objectives: string[];
  materials: string[];
  activities: Activity[];
  accommodations: string[];
  assessment: string;
  createdBy: string;
  createdAt: string;
}

export interface Activity {
  name: string;
  duration: number;
  description: string;
  type: 'lecture' | 'discussion' | 'activity' | 'assessment';
}

// Sample data
export const sampleStudents: Student[] = [
  {
    id: 'student-1',
    firstName: 'Emma',
    lastName: 'Rodriguez',
    email: 'student@grd.edu',
    grade: '10',
    dateOfBirth: '2008-05-15',
    address: '123 Oak Street, Springfield, IL 62701',
    parentId: 'parent-1',
    emergencyContacts: [
      {
        id: 'ec-1',
        name: 'Maria Rodriguez',
        relationship: 'Mother',
        phone: '(555) 123-4567',
        isPrimary: true
      },
      {
        id: 'ec-2',
        name: 'Carlos Rodriguez',
        relationship: 'Father',
        phone: '(555) 987-6543',
        isPrimary: false
      }
    ],
    medicalHistory: {
      conditions: ['Asthma'],
      medications: [
        {
          name: 'Albuterol Inhaler',
          dosage: '2 puffs',
          frequency: 'As needed'
        }
      ],
      notes: 'Allergic to peanuts and shellfish',
      lastUpdated: '2024-01-15T00:00:00Z'
    },
    attendanceRate: 95.5,
    isActive: true,
    enrollmentDate: '2024-01-01T00:00:00Z'
  },
  {
    id: 'student-2',
    firstName: 'James',
    lastName: 'Thompson',
    email: 'james.thompson@grd.edu',
    grade: '10',
    dateOfBirth: '2008-08-22',
    address: '456 Maple Avenue, Springfield, IL 62702',
    parentId: 'parent-2',
    emergencyContacts: [
      {
        id: 'ec-3',
        name: 'Sarah Thompson',
        relationship: 'Mother',
        phone: '(555) 234-5678',
        isPrimary: true
      }
    ],
    medicalHistory: {
      conditions: [],
      medications: [],
      notes: '',
      lastUpdated: '2024-01-10T00:00:00Z'
    },
    attendanceRate: 88.2,
    isActive: true,
    enrollmentDate: '2024-01-01T00:00:00Z'
  }
];

export const sampleAttendance: AttendanceRecord[] = [
  {
    id: 'att-1',
    studentId: 'student-1',
    date: '2024-01-15',
    status: 'present'
  },
  {
    id: 'att-2',
    studentId: 'student-1',
    date: '2024-01-16',
    status: 'late',
    notes: 'Medical appointment'
  },
  {
    id: 'att-3',
    studentId: 'student-2',
    date: '2024-01-15',
    status: 'absent',
    notes: 'Family emergency'
  }
];

export const sampleLessonPlans: LessonPlan[] = [
  {
    id: 'lesson-1',
    title: 'Introduction to Photosynthesis',
    subject: 'Biology',
    grade: '10',
    objectives: [
      'Students will understand the process of photosynthesis',
      'Students will identify the reactants and products',
      'Students will explain the importance of photosynthesis'
    ],
    materials: [
      'Microscopes',
      'Plant samples',
      'Diagram handouts',
      'Digital presentation'
    ],
    activities: [
      {
        name: 'Opening Review',
        duration: 10,
        description: 'Review previous lesson on plant cells',
        type: 'discussion'
      },
      {
        name: 'Photosynthesis Explanation',
        duration: 20,
        description: 'Interactive presentation on photosynthesis process',
        type: 'lecture'
      },
      {
        name: 'Microscope Lab',
        duration: 25,
        description: 'Observe chloroplasts in plant cells',
        type: 'activity'
      },
      {
        name: 'Exit Ticket',
        duration: 5,
        description: 'Quick assessment of understanding',
        type: 'assessment'
      }
    ],
    accommodations: [
      'Provide enlarged text for visually impaired students',
      'Allow extra time for activities'
    ],
    assessment: 'Lab report and exit ticket responses',
    createdBy: 'teacher-1',
    createdAt: '2024-01-10T00:00:00Z'
  }
];
