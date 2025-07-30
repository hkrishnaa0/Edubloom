// Sample data for the SCIB ERP system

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
  medicalInfo: MedicalInfo;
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

export interface MedicalInfo {
  allergies: string[];
  conditions: string[];
  medications: Medication[];
  immunizations: Immunization[];
  lastUpdated: string;
}

export interface Medication {
  name: string;
  dosage: string;
  time: string;
  instructions: string;
}

export interface Immunization {
  name: string;
  date: string;
  nextDue?: string;
}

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
    email: 'student@scib.edu',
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
    medicalInfo: {
      allergies: ['Peanuts', 'Shellfish'],
      conditions: ['Asthma'],
      medications: [
        {
          name: 'Albuterol Inhaler',
          dosage: '2 puffs',
          time: 'As needed',
          instructions: 'Use during asthma attacks or before physical activity'
        }
      ],
      immunizations: [
        {
          name: 'COVID-19',
          date: '2023-09-15',
          nextDue: '2024-09-15'
        },
        {
          name: 'Flu Shot',
          date: '2023-10-01',
          nextDue: '2024-10-01'
        }
      ],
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
    email: 'james.thompson@scib.edu',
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
    medicalInfo: {
      allergies: [],
      conditions: [],
      medications: [],
      immunizations: [
        {
          name: 'COVID-19',
          date: '2023-08-20'
        }
      ],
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
    assessment: 'Lab report and exit ticket responses',
    createdBy: 'teacher-1',
    createdAt: '2024-01-10T00:00:00Z'
  }
];