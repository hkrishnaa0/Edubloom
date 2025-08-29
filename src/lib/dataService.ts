/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Student } from './types';

// Local Storage Keys
const STORAGE_KEYS = {
  STUDENTS: 'erp-students',
  ATTENDANCE: 'erp-attendance',
  GRADES: 'erp-grades',
  EVENTS: 'events',
  NOTICES: 'notices',
  GALLERY: 'gallery-photos',
  USERS: 'erp-users',
  USERS_MIGRATED: 'erp-users-migrated-v2',
  SESSIONS: 'erp-sessions'
};

// File system operations (simulated for browser environment)
const writeToJsonFile = async (data: any, filename: string) => {
  try {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    
    // Create download link for the updated JSON
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    console.log(`Data written to ${filename}`);
    return true;
  } catch (error) {
    console.error('Error writing to JSON file:', error);
    return false;
  }
};

export type ItemOrder = 'first' | 'last' | 'recent' | 'oldest' | 'median';

function pickByOrder<T>(items: T[], order: ItemOrder, count: number, getDate: (item: T) => string): T[] {
  if (!Array.isArray(items) || items.length === 0) return [];
  const sorted = [...items].sort(
    (a, b) => new Date(getDate(a)).getTime() - new Date(getDate(b)).getTime()
  );
  switch (order) {
    case 'first':
    case 'oldest':
      return sorted.slice(0, count);
    case 'last':
    case 'recent':
      return sorted.slice(-count).reverse();
    case 'median':
      const start = Math.max(0, Math.floor(sorted.length / 2 - count / 2));
      return sorted.slice(start, start + count);
    default:
      return sorted.slice(0, count);
  }
}

// Initialize sample data if not exists
const initializeSampleData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.STUDENTS)) {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify([]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.ATTENDANCE)) {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify([]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.GRADES)) {
    localStorage.setItem(STORAGE_KEYS.GRADES, JSON.stringify([]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.EVENTS)) {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify([]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.NOTICES)) {
    localStorage.setItem(STORAGE_KEYS.NOTICES, JSON.stringify([]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.GALLERY)) {
    localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify([]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([]));
  }
  // Ensure one-time migration of legacy user roles
  if (!localStorage.getItem(STORAGE_KEYS.USERS_MIGRATED)) {
    try {
      const usersRaw = localStorage.getItem(STORAGE_KEYS.USERS);
      const users = usersRaw ? JSON.parse(usersRaw) : [];
      let changed = false;
      const migrated = users
        .map((u: any) => {
          if (u.role === 'admin') { changed = true; return { ...u, role: 'abs-admin' }; }
          if (u.role === 'institute-admin') { changed = true; return { ...u, role: 'institute' }; }
          if (u.role === 'student') { changed = true; return null; }
          return u;
        })
        .filter(Boolean);
      if (changed) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(migrated));
      }
      localStorage.setItem(STORAGE_KEYS.USERS_MIGRATED, 'true');
    } catch {}
  }
};

// Update JSON file with current data
const updateJsonFile = async () => {
  const currentData = {
    students: getStudents(),
    attendance: JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTENDANCE) || '[]'),
    grades: getGrades(),
    events: getEvents(),
    notices: getNotices(),
    gallery: getGallery(),
    users: JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]')
  };
  
  await writeToJsonFile(currentData, 'updated-localData.json');
};

// Student Management
export const getStudents = (institutionId?: string): Student[] => {
  initializeSampleData();
  const students = localStorage.getItem(STORAGE_KEYS.STUDENTS);
  const list: Student[] = students ? JSON.parse(students) : [];
  return institutionId ? list.filter(s => s.institutionId === institutionId) : list;
};

export const addStudent = async (studentData: Partial<Student>): Promise<boolean> => {
  try {
    const students = getStudents();
      const newStudent: Student = {
        id: `student-${Date.now()}`,
        institutionId: studentData.institutionId || '',
        firstName: studentData.firstName || '',
        lastName: studentData.lastName || '',
        email: studentData.email || '',
        grade: studentData.grade || '',
        section: studentData.section || '',
        studentId: studentData.studentId || '',
        dateOfBirth: studentData.dateOfBirth || '',
        gender: studentData.gender || '',
        contactInfo: studentData.contactInfo || {
          phone: '',
          address: '',
          emergencyContact: {
            name: '',
            relation: '',
            phone: ''
          }
        },
        medicalHistory: studentData.medicalHistory || {
          conditions: [],
          medications: [],
          notes: '',
          lastUpdated: new Date().toISOString()
        },
        attendanceRate: 0,
        isActive: true,
        enrollmentDate: new Date().toISOString()
      };
    
    students.push(newStudent);
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    
    // Update JSON file
    await updateJsonFile();
    
    return true;
  } catch (error) {
    console.error('Error adding student:', error);
    return false;
  }
};

export const updateStudent = async (id: string, studentData: Partial<Student>): Promise<boolean> => {
  try {
    const students = getStudents();
    const index = students.findIndex(s => s.id === id);
    if (index !== -1) {
      students[index] = { ...students[index], ...studentData };
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
      
      // Update JSON file
      await updateJsonFile();
      
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error updating student:', error);
    return false;
  }
};

export const deleteStudent = async (id: string): Promise<boolean> => {
  try {
    const students = getStudents();
    const filteredStudents = students.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(filteredStudents));
    
    // Update JSON file
    await updateJsonFile();
    
    return true;
  } catch (error) {
    console.error('Error deleting student:', error);
    return false;
  }
};

export const getStudentById = (id: string, institutionId?: string): Student | null => {
  const students = getStudents(institutionId);
  return students.find(s => s.id === id) || null;
};

// Attendance Management
export const getAttendanceByDate = (date: string, institutionId?: string) => {
  initializeSampleData();
  const attendance = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
  let records = attendance ? JSON.parse(attendance) : [];
  records = records.filter((record: any) => record.date === date);
  if (institutionId) {
    records = records.filter((record: any) => record.institutionId === institutionId);
  }
  return records;
};

export const markAttendance = async (
  studentId: string,
  date: string,
  status: 'present' | 'absent' | 'late' | 'excused',
  notes?: string,
  institutionId?: string,
): Promise<boolean> => {
  try {
    const attendance = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    const records = attendance ? JSON.parse(attendance) : [];
    
    const existingIndex = records.findIndex((record: any) => 
      record.studentId === studentId && record.date === date
    );
    
    const attendanceRecord = {
      id: existingIndex !== -1 ? records[existingIndex].id : `att-${Date.now()}`,
      studentId,
      institutionId: institutionId || getStudentById(studentId)?.institutionId || '',
      date,
      status,
      notes: notes || ''
    };
    
    if (existingIndex !== -1) {
      records[existingIndex] = attendanceRecord;
    } else {
      records.push(attendanceRecord);
    }
    
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(records));
    
    // Update student attendance rate
    await updateStudentAttendanceRate(studentId);
    
    return true;
  } catch (error) {
    console.error('Error marking attendance:', error);
    return false;
  }
};

export const getStudentAttendance = (
  studentId: string,
  startDate?: string,
  endDate?: string,
  institutionId?: string,
) => {
  const attendance = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
  let records = attendance ? JSON.parse(attendance) : [];

  if (institutionId) {
    records = records.filter((record: any) => record.institutionId === institutionId);
  }

  let filtered = records.filter((record: any) => record.studentId === studentId);
  
  if (startDate) {
    filtered = filtered.filter((record: any) => record.date >= startDate);
  }
  
  if (endDate) {
    filtered = filtered.filter((record: any) => record.date <= endDate);
  }
  
  return filtered;
};

const updateStudentAttendanceRate = async (studentId: string) => {
  const attendance = getStudentAttendance(studentId);
  const totalDays = attendance.length;
  const presentDays = attendance.filter((record: any) => record.status === 'present').length;
  const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;
  
  await updateStudent(studentId, { attendanceRate });
};

// Grades Management
export const getGrades = (studentId?: string) => {
  initializeSampleData();
  const grades = localStorage.getItem(STORAGE_KEYS.GRADES);
  const records = grades ? JSON.parse(grades) : [];
  
  if (studentId) {
    return records.filter((grade: any) => grade.studentId === studentId);
  }
  
  return records;
};

export const addGrade = async (gradeData: {
  studentId: string;
  subject: string;
  grade: string;
  score: number;
  semester: string;
  date: string;
}): Promise<boolean> => {
  try {
    const grades = getGrades();
    const newGrade = {
      id: `grade-${Date.now()}`,
      ...gradeData
    };
    
    grades.push(newGrade);
    localStorage.setItem(STORAGE_KEYS.GRADES, JSON.stringify(grades));
    
    // Update JSON file
    await updateJsonFile();
    
    return true;
  } catch (error) {
    console.error('Error adding grade:', error);
    return false;
  }
};

export const updateGrade = async (id: string, gradeData: any): Promise<boolean> => {
  try {
    const grades = getGrades();
    const index = grades.findIndex((g: any) => g.id === id);
    if (index !== -1) {
      grades[index] = { ...grades[index], ...gradeData };
      localStorage.setItem(STORAGE_KEYS.GRADES, JSON.stringify(grades));
      
      // Update JSON file
      await updateJsonFile();
      
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error updating grade:', error);
    return false;
  }
};

export const deleteGrade = async (id: string): Promise<boolean> => {
  try {
    const grades = getGrades();
    const filteredGrades = grades.filter((g: any) => g.id !== id);
    localStorage.setItem(STORAGE_KEYS.GRADES, JSON.stringify(filteredGrades));
    
    // Update JSON file
    await updateJsonFile();
    
    return true;
  } catch (error) {
    console.error('Error deleting grade:', error);
    return false;
  }
};

// Events Management
export const getEvents = () => {
  initializeSampleData();
  const events = localStorage.getItem(STORAGE_KEYS.EVENTS);
  return events ? JSON.parse(events) : [];
};

export const addEvent = async (eventData: any): Promise<boolean> => {
  try {
    const events = getEvents();
    const newEvent = {
      id: Date.now().toString(),
      ...eventData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPublished: true
    };
    
    events.push(newEvent);
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
    
    // Update JSON file
    await updateJsonFile();
    
    return true;
  } catch (error) {
    console.error('Error adding event:', error);
    return false;
  }
};

export const updateEvent = async (id: string, eventData: any): Promise<boolean> => {
  try {
    const events = getEvents();
    const index = events.findIndex((e: any) => e.id === id);
    if (index !== -1) {
      events[index] = { 
        ...events[index], 
        ...eventData,
      updatedAt: new Date().toISOString()
    };
      localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
      
      // Update JSON file
      await updateJsonFile();
      
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error updating event:', error);
    return false;
  }
};

export const deleteEvent = async (id: string): Promise<boolean> => {
  try {
    const events = getEvents();
    const filteredEvents = events.filter((e: any) => e.id !== id);
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(filteredEvents));
    
    // Update JSON file
    await updateJsonFile();
    
    return true;
  } catch (error) {
    console.error('Error deleting event:', error);
    return false;
  }
};

// Notices Management
export const getNotices = () => {
  initializeSampleData();
  const notices = localStorage.getItem(STORAGE_KEYS.NOTICES);
  return notices ? JSON.parse(notices) : [];
};

export const addNotice = async (noticeData: any): Promise<boolean> => {
  try {
    const notices = getNotices();
    const newNotice = {
      id: Date.now().toString(),
      ...noticeData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPublished: true
    };
    
    notices.push(newNotice);
    localStorage.setItem(STORAGE_KEYS.NOTICES, JSON.stringify(notices));
    
    // Update JSON file
    await updateJsonFile();
    
    return true;
  } catch (error) {
    console.error('Error adding notice:', error);
    return false;
  }
};

export const updateNotice = async (id: string, noticeData: any): Promise<boolean> => {
  try {
    const notices = getNotices();
    const index = notices.findIndex((n: any) => n.id === id);
    if (index !== -1) {
      notices[index] = { 
        ...notices[index], 
        ...noticeData,
      updatedAt: new Date().toISOString()
    };
      localStorage.setItem(STORAGE_KEYS.NOTICES, JSON.stringify(notices));
      
      // Update JSON file
      await updateJsonFile();
      
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error updating notice:', error);
    return false;
  }
};

export const deleteNotice = async (id: string): Promise<boolean> => {
  try {
    const notices = getNotices();
    const filteredNotices = notices.filter((n: any) => n.id !== id);
    localStorage.setItem(STORAGE_KEYS.NOTICES, JSON.stringify(filteredNotices));
    
    // Update JSON file
    await updateJsonFile();
    
    return true;
  } catch (error) {
    console.error('Error deleting notice:', error);
    return false;
  }
};

export const getOrderedNotices = (
  order: ItemOrder,
  count = 1,
  mediaType?: 'image' | 'video'
) => {
  const list = getNotices();
  const filtered = mediaType ? list.filter((n: any) => n.mediaType === mediaType) : list;
  return pickByOrder(filtered, order, count, (n: any) => n.createdAt);
};

// Gallery Management
export const getGallery = () => {
  initializeSampleData();
  const gallery = localStorage.getItem(STORAGE_KEYS.GALLERY);
  return gallery ? JSON.parse(gallery) : [];
};

export const addGalleryItem = async (itemData: any): Promise<boolean> => {
  try {
    const gallery = getGallery();
    const newItem = {
      id: Date.now().toString(),
      ...itemData,
      uploadedAt: new Date().toISOString()
    };
    
    gallery.push(newItem);
    localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(gallery));
    
    // Update JSON file
    await updateJsonFile();
    
    return true;
  } catch (error) {
    console.error('Error adding gallery item:', error);
    return false;
  }
};

export const deleteGalleryItem = async (id: string): Promise<boolean> => {
  try {
    const gallery = getGallery();
    const filteredGallery = gallery.filter((item: any) => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(filteredGallery));
    
    // Update JSON file
    await updateJsonFile();
    
    return true;
  } catch (error) {
    console.error('Error deleting gallery item:', error);
    return false;
  }
};

export const getOrderedGallery = (
  order: ItemOrder,
  count = 1,
  mediaType?: 'photo' | 'video'
) => {
  const list = getGallery();
  const filtered = mediaType ? list.filter((g: any) => g.mediaType === mediaType) : list;
  return pickByOrder(filtered, order, count, (g: any) => g.uploadedAt);
};

// Analytics and Reports
export const getAttendanceReport = (startDate?: string, endDate?: string, institutionId?: string) => {
  const students = getStudents(institutionId);
  const attendance = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
  let records = attendance ? JSON.parse(attendance) : [];
  if (institutionId) {
    records = records.filter((record: any) => record.institutionId === institutionId);
  }

  let filteredRecords = records;
  if (startDate) {
    filteredRecords = filteredRecords.filter((record: any) => record.date >= startDate);
  }
  if (endDate) {
    filteredRecords = filteredRecords.filter((record: any) => record.date <= endDate);
  }
  
  const report = students.map(student => {
    const studentRecords = filteredRecords.filter((record: any) => record.studentId === student.id);
    const totalDays = studentRecords.length;
    const presentDays = studentRecords.filter((record: any) => record.status === 'present').length;
    const absentDays = studentRecords.filter((record: any) => record.status === 'absent').length;
    const lateDays = studentRecords.filter((record: any) => record.status === 'late').length;

    return {
      studentId: student.id,
      studentName: `${student.firstName} ${student.lastName}`,
      totalDays,
      presentDays,
      absentDays,
      lateDays,
      attendanceRate: totalDays > 0 ? (presentDays / totalDays) * 100 : 0
    };
  });
  
  return report;
};

export const getGradeReport = (studentId?: string) => {
  const grades = getGrades(studentId);
  
  if (studentId) {
    // Individual student report
    const subjects = [...new Set(grades.map((grade: any) => grade.subject))];
    const report = subjects.map(subject => {
      const subjectGrades = grades.filter((grade: any) => grade.subject === subject);
      const averageScore = subjectGrades.reduce((sum: number, grade: any) => sum + grade.score, 0) / subjectGrades.length;
      
      return {
        subject,
        grades: subjectGrades,
        averageScore,
        averageGrade: getGradeFromScore(averageScore)
      };
    });
    
    return report;
  } else {
    // Overall report
    const students = getStudents();
    const report = students.map(student => {
      const studentGrades = grades.filter((grade: any) => grade.studentId === student.id);
      const averageScore = studentGrades.length > 0 
        ? studentGrades.reduce((sum: number, grade: any) => sum + grade.score, 0) / studentGrades.length 
        : 0;
      
      return {
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        grades: studentGrades,
        averageScore,
        averageGrade: getGradeFromScore(averageScore)
      };
    });
    
    return report;
  }
};

const getGradeFromScore = (score: number): string => {
  if (score >= 93) return 'A';
  if (score >= 90) return 'A-';
  if (score >= 87) return 'B+';
  if (score >= 83) return 'B';
  if (score >= 80) return 'B-';
  if (score >= 77) return 'C+';
  if (score >= 73) return 'C';
  if (score >= 70) return 'C-';
  if (score >= 67) return 'D+';
  if (score >= 63) return 'D';
  if (score >= 60) return 'D-';
  return 'F';
};

// Data Export/Import
export const exportData = (
  type: 'students' | 'attendance' | 'grades' | 'all'
) => {
  try {
    const exportCSV = (rows: any[], filename: string) => {
      if (!rows || rows.length === 0) return;
      const headers = Object.keys(rows[0]);
      const csvRows = [
        headers.join(','),
        ...rows.map((row) =>
          headers.map((h) => JSON.stringify(row[h] ?? '')).join(',')
        ),
      ];
      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };

    const date = new Date().toISOString().split('T')[0];

    if (type === 'students' || type === 'all') {
      exportCSV(getStudents(), `students-${date}.csv`);
    }

    if (type === 'attendance' || type === 'all') {
      const attendanceRaw = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
      const attendance = attendanceRaw ? JSON.parse(attendanceRaw) : [];
      exportCSV(attendance, `attendance-${date}.csv`);
    }

    if (type === 'grades' || type === 'all') {
      exportCSV(getGrades(), `grades-${date}.csv`);
    }

    return true;
  } catch (error) {
    console.error('Error exporting data:', error);
    return false;
  }
};

export const importData = (file: File): Promise<boolean> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        if (data.students) {
          localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(data.students));
        }
        
        if (data.attendance) {
          localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(data.attendance));
        }
        
        if (data.grades) {
          localStorage.setItem(STORAGE_KEYS.GRADES, JSON.stringify(data.grades));
        }
        
        // Update JSON file after import
        await updateJsonFile();
        
        resolve(true);
      } catch (error) {
        console.error('Error importing data:', error);
        resolve(false);
      }
    };
    reader.readAsText(file);
  });
};

// Data synchronization
export const syncData = async () => {
  // Update attendance rates for all students
  const students = getStudents();
  for (const student of students) {
    await updateStudentAttendanceRate(student.id);
  }
  
  // Update JSON file
  await updateJsonFile();
  
  console.log('Data synchronization completed');
};

// Initialize data service
initializeSampleData();

export const dataService = {
  // Student management
  getStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  getStudentById,
  
  // Attendance management
  getAttendanceByDate,
  markAttendance,
  getStudentAttendance,
  
  // Grades management
  getGrades,
  addGrade,
  updateGrade,
  deleteGrade,
  
  // Events management
  getEvents,
  addEvent,
  updateEvent,
  deleteEvent,
  
  // Notices management
  getNotices,
  addNotice,
  updateNotice,
  deleteNotice,
  getOrderedNotices,

  // Gallery management
  getGallery,
  addGalleryItem,
  deleteGalleryItem,
  getOrderedGallery,
  
  // Reports and analytics
  getAttendanceReport,
  getGradeReport,
  
  // Data management
  exportData,
  importData,
  syncData,
  updateJsonFile
};