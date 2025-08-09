import { Student, AttendanceRecord, LessonPlan, User, AppData, AttendanceStatus } from './types';
import { initialData } from '@/data/initialData';

class DataService {
  private storageKey = 'pupilpath-data';

  private initializeData(): AppData {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) {
      this.saveData(initialData);
      return initialData;
    }
    return JSON.parse(stored);
  }

  private getData(): AppData {
    return this.initializeData();
  }

  private saveData(data: AppData): void {
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  // Student Management
  getStudents(): Student[] {
    return this.getData().students;
  }

  getStudent(id: string): Student | undefined {
    return this.getStudents().find(s => s.id === id);
  }

  getStudentsByClass(grade: string, section: string): Student[] {
    return this.getStudents().filter(s => s.grade === grade && s.section === section);
  }

  addStudent(student: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>): Student {
    const data = this.getData();
    const now = new Date().toISOString();
    const newStudent: Student = {
      ...student,
      medicalHistory: student.medicalHistory || {
        conditions: [],
        medications: [],
        lastUpdated: now,
      },
      id: `student-${Date.now()}`,
      createdAt: now,
      updatedAt: now
    };

    data.students.push(newStudent);
    this.saveData(data);
    return newStudent;
  }

  updateStudent(id: string, updates: Partial<Omit<Student, 'id' | 'createdAt'>>): Student | null {
    const data = this.getData();
    const index = data.students.findIndex(s => s.id === id);
    if (index === -1) return null;

    data.students[index] = {
      ...data.students[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.saveData(data);
    return data.students[index];
  }

  deleteStudent(id: string): boolean {
    const data = this.getData();
    const index = data.students.findIndex(s => s.id === id);
    if (index === -1) return false;

    // Remove related attendance records first
    data.attendance = data.attendance.filter(a => a.studentId !== id);
    
    // Remove student
    data.students.splice(index, 1);
    this.saveData(data);
    return true;
  }

  // Attendance Management
  getAttendance(): AttendanceRecord[] {
    return this.getData().attendance;
  }

  getAttendanceByStudent(studentId: string, startDate?: string, endDate?: string): AttendanceRecord[] {
    let records = this.getAttendance().filter(a => a.studentId === studentId);
    if (startDate) {
      records = records.filter(r => r.date >= startDate);
    }
    if (endDate) {
      records = records.filter(r => r.date <= endDate);
    }
    return records;
  }

  getAttendanceByDate(date: string): AttendanceRecord[] {
    return this.getAttendance().filter(a => a.date === date);
  }

  getAttendanceByClass(grade: string, section: string, date: string): AttendanceRecord[] {
    const students = this.getStudentsByClass(grade, section);
    const studentIds = students.map(s => s.id);
    return this.getAttendance().filter(a => 
      a.date === date && studentIds.includes(a.studentId)
    );
  }

  markAttendance(
    studentId: string, 
    date: string, 
    status: AttendanceStatus,
    createdBy: string,
    notes?: string
  ): AttendanceRecord {
    const data = this.getData();
    const now = new Date().toISOString();

    const existingIndex = data.attendance.findIndex(a =>
      a.studentId === studentId && a.date === date
    );

    if (existingIndex !== -1) {
      data.attendance[existingIndex] = {
        ...data.attendance[existingIndex],
        status,
        notes,
        updatedAt: now
      };
      this.saveData(data);
      return data.attendance[existingIndex];
    }

    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
      studentId,
      date,
      status,
      notes,
      createdBy,
      createdAt: now,
      updatedAt: now
    };

    data.attendance.push(newRecord);
    this.saveData(data);
    return newRecord;
  }

  // Lesson Plan Management
  getLessonPlans(): LessonPlan[] {
    return this.getData().lessonPlans;
  }

  getLessonPlan(id: string): LessonPlan | undefined {
    return this.getLessonPlans().find(l => l.id === id);
  }

  getLessonPlansByTeacher(teacherId: string): LessonPlan[] {
    return this.getLessonPlans().filter(l => l.createdBy === teacherId);
  }

  getLessonPlansByClass(grade: string, section: string): LessonPlan[] {
    return this.getLessonPlans().filter(l => 
      l.grade === grade && l.section === section
    );
  }

  addLessonPlan(lessonPlan: Omit<LessonPlan, 'id' | 'createdAt' | 'updatedAt'>): LessonPlan {
    const data = this.getData();
    const now = new Date().toISOString();

    const newLessonPlan: LessonPlan = {
      ...lessonPlan,
      accommodations: lessonPlan.accommodations || [],
      id: `lesson-${Date.now()}`,
      createdAt: now,
      updatedAt: now
    };

    data.lessonPlans.push(newLessonPlan);
    this.saveData(data);
    return newLessonPlan;
  }

  updateLessonPlan(id: string, updates: Partial<Omit<LessonPlan, 'id' | 'createdAt'>>): LessonPlan | null {
    const data = this.getData();
    const index = data.lessonPlans.findIndex(l => l.id === id);
    if (index === -1) return null;

    data.lessonPlans[index] = {
      ...data.lessonPlans[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.saveData(data);
    return data.lessonPlans[index];
  }

  deleteLessonPlan(id: string): boolean {
    const data = this.getData();
    const index = data.lessonPlans.findIndex(l => l.id === id);
    if (index === -1) return false;

    data.lessonPlans.splice(index, 1);
    this.saveData(data);
    return true;
  }

  // User Profile Management
  getUser(id: string): User | undefined {
    return this.getData().users.find(u => u.id === id);
  }

  updateUserProfile(id: string, updates: Partial<Omit<User, 'id' | 'createdAt'>>): User | null {
    const data = this.getData();
    const index = data.users.findIndex(u => u.id === id);
    if (index === -1) return null;

    data.users[index] = {
      ...data.users[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.saveData(data);
    return data.users[index];
  }

  // Analytics and Statistics
  getStudentAttendanceStats(studentId: string, startDate?: string, endDate?: string) {
    const records = this.getAttendanceByStudent(studentId, startDate, endDate);
    const total = records.length;
    
    const stats = {
      present: records.filter(r => r.status === 'present').length,
      absent: records.filter(r => r.status === 'absent').length,
      late: records.filter(r => r.status === 'late').length,
      excused: records.filter(r => r.status === 'excused').length,
    };

    return {
      ...stats,
      total,
      attendanceRate: total ? (stats.present + stats.excused) / total : 0
    };
  }

  getClassAttendanceStats(grade: string, section: string, date: string) {
    const records = this.getAttendanceByClass(grade, section, date);
    const total = records.length;

    return {
      present: records.filter(r => r.status === 'present').length,
      absent: records.filter(r => r.status === 'absent').length,
      late: records.filter(r => r.status === 'late').length,
      excused: records.filter(r => r.status === 'excused').length,
      total
    };
  }
}

export const dataService = new DataService();
