import { AppData } from '../lib/types';

export const initialData: AppData = {
  institutions: [
    {
      id: 'inst-1',
      name: 'Sample School',
      address: '123 School St',
      contactInfo: {
        phone: '555-0000',
        email: 'info@sampleschool.edu'
      },
      settings: {
        theme: 'light',
        language: 'en'
      }
    }
  ],
  students: [
    {
      id: 'student-1',
      institutionId: 'inst-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      grade: '9',
      section: 'A',
      studentId: 'ST001',
      dateOfBirth: '2008-05-15',
      gender: 'male',
      contactInfo: {
        phone: '555-0101',
        address: '123 School St',
        emergencyContact: {
          name: 'Jane Doe',
          relation: 'Mother',
          phone: '555-0102'
        }
      },
      medicalHistory: {
        conditions: [],
        medications: [],
        notes: '',
        lastUpdated: '2024-01-01T00:00:00Z'
      },
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    }
  ],
  attendance: [
    {
      id: 'att-1',
      studentId: 'student-1',
      institutionId: 'inst-1',
      date: '2024-01-15',
      status: 'present',
      createdBy: 'teacher-1',
      createdAt: '2024-01-15T08:00:00Z',
      updatedAt: '2024-01-15T08:00:00Z'
    }
  ],
  lessonPlans: [
    {
      id: 'lesson-1',
      institutionId: 'inst-1',
      title: 'Introduction to Algebra',
      subject: 'Mathematics',
      grade: '9',
      section: 'A',
      date: '2024-01-15',
      objectives: ['Understand basic algebraic expressions', 'Solve simple equations'],
      materials: ['Textbook', 'Calculator'],
      activities: [
        {
          type: 'introduction',
          duration: 15,
          description: 'Review of pre-algebra concepts'
        },
        {
          type: 'main',
          duration: 30,
          description: 'Introduction to variables and expressions'
        },
        {
          type: 'conclusion',
          duration: 15,
          description: 'Practice problems and homework assignment'
        }
      ],
      accommodations: [
        'Provide step-by-step instructions',
        'Allow use of assistive technology'
      ],
      homework: 'Complete exercises 1-10 from Chapter 1',
      assessment: 'Quiz on basic algebraic concepts next class',
      createdBy: 'teacher-1',
      createdAt: '2024-01-14T00:00:00Z',
      updatedAt: '2024-01-14T00:00:00Z'
    }
  ],
  users: [
    {
      id: 'admin-1',
      uid: 'admin-1',
      email: 'admin@school.com',
      name: 'Admin User',
      role: 'abs-admin',
      institutionId: 'inst-1',
      settings: {
        theme: 'system',
        notifications: true,
        language: 'en'
      },
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z'
    },
    {
      id: 'teacher-1',
      uid: 'teacher-1',
      email: 'teacher@school.com',
      name: 'Teacher User',
      role: 'teacher',
      institutionId: 'inst-1',
      settings: {
        theme: 'light',
        notifications: true,
        language: 'en'
      },
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z'
    }
  ]
};
