import { Student, LessonPlan, AttendanceRecord } from './types';

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export const validateStudent = (student: Partial<Student>) => {
  // Required fields
  const requiredFields = ['firstName', 'lastName', 'email', 'grade', 'section', 'studentId'];
  for (const field of requiredFields) {
    if (!student[field as keyof typeof student]) {
      throw new ValidationError(`Missing required field: ${field}`);
    }
  }

  // Email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (student.email && !emailRegex.test(student.email)) {
    throw new ValidationError('Invalid email format');
  }

  // Date format
  if (student.dateOfBirth) {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(student.dateOfBirth)) {
      throw new ValidationError('Invalid date format for dateOfBirth (use YYYY-MM-DD)');
    }
  }

  // Phone format (if provided)
  const phoneRegex = /^[\d\s-+()]+$/;
  if (student.contactInfo?.phone && !phoneRegex.test(student.contactInfo.phone)) {
    throw new ValidationError('Invalid phone number format');
  }
  if (student.contactInfo?.emergencyContact?.phone &&
      !phoneRegex.test(student.contactInfo.emergencyContact.phone)) {
    throw new ValidationError('Invalid emergency contact phone number format');
  }

  if (!student.medicalHistory) {
    throw new ValidationError('Missing medical history');
  }
  if (!Array.isArray(student.medicalHistory.conditions) ||
      !Array.isArray(student.medicalHistory.medications)) {
    throw new ValidationError('Invalid medical history format');
  }
};

export const validateAttendance = (record: Partial<AttendanceRecord>) => {
  // Required fields
  const requiredFields = ['studentId', 'date', 'status', 'createdBy'];
  for (const field of requiredFields) {
    if (!record[field as keyof typeof record]) {
      throw new ValidationError(`Missing required field: ${field}`);
    }
  }

  // Date format
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (record.date && !dateRegex.test(record.date)) {
    throw new ValidationError('Invalid date format (use YYYY-MM-DD)');
  }

  // Valid status
  const validStatuses = ['present', 'absent', 'late', 'excused'];
  if (record.status && !validStatuses.includes(record.status)) {
    throw new ValidationError('Invalid attendance status');
  }
};

export const validateLessonPlan = (plan: Partial<LessonPlan>) => {
  // Required fields
  const requiredFields = ['title', 'subject', 'grade', 'section', 'date', 'objectives', 'materials', 'activities', 'accommodations', 'createdBy'];
  for (const field of requiredFields) {
    if (!plan[field as keyof typeof plan]) {
      throw new ValidationError(`Missing required field: ${field}`);
    }
  }

  // Date format
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (plan.date && !dateRegex.test(plan.date)) {
    throw new ValidationError('Invalid date format (use YYYY-MM-DD)');
  }

  // Activities validation
  if (plan.activities) {
    const validTypes = ['introduction', 'main', 'conclusion'];
    plan.activities.forEach((activity, index) => {
      if (!validTypes.includes(activity.type)) {
        throw new ValidationError(`Invalid activity type at index ${index}`);
      }
      if (typeof activity.duration !== 'number' || activity.duration <= 0) {
        throw new ValidationError(`Invalid duration at activity index ${index}`);
      }
      if (!activity.description) {
        throw new ValidationError(`Missing description at activity index ${index}`);
      }
    });
  }

  if (plan.accommodations && !Array.isArray(plan.accommodations)) {
    throw new ValidationError('Invalid accommodations format');
  }
};
