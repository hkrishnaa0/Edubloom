import { Student, AttendanceRecord, LessonPlan, sampleStudents, sampleAttendance, sampleLessonPlans } from '@/data/sampleData';

class DataService {
  private storageKey = 'grd-erp-data';

  // Initialize data if not exists
  private initializeData() {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) {
      const initialData = {
        students: sampleStudents,
        attendance: sampleAttendance,
        lessonPlans: sampleLessonPlans
      };
      localStorage.setItem(this.storageKey, JSON.stringify(initialData));
      return initialData;
    }
    return JSON.parse(stored);
  }

  private getData() {
    return this.initializeData();
  }

  private saveData(data: any) {
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  // Student CRUD
  getStudents(): Student[] {
    return this.getData().students;
  }

  getStudent(id: string): Student | undefined {
    return this.getStudents().find(s => s.id === id);
  }

  addStudent(student: Omit<Student, 'id'>): Student {
    const data = this.getData();
    const newStudent = {
      ...student,
      id: `student-${Date.now()}`,
    };
    data.students.push(newStudent);
    this.saveData(data);
    return newStudent;
  }

  updateStudent(id: string, updates: Partial<Student>): Student | null {
    const data = this.getData();
    const index = data.students.findIndex((s: Student) => s.id === id);
    if (index === -1) return null;
    
    data.students[index] = { ...data.students[index], ...updates };
    this.saveData(data);
    return data.students[index];
  }

  deleteStudent(id: string): boolean {
    const data = this.getData();
    const index = data.students.findIndex((s: Student) => s.id === id);
    if (index === -1) return false;
    
    data.students.splice(index, 1);
    // Also remove related attendance records
    data.attendance = data.attendance.filter((a: AttendanceRecord) => a.studentId !== id);
    this.saveData(data);
    return true;
  }

  // Attendance CRUD
  getAttendance(): AttendanceRecord[] {
    return this.getData().attendance;
  }

  getAttendanceByStudent(studentId: string): AttendanceRecord[] {
    return this.getAttendance().filter(a => a.studentId === studentId);
  }

  getAttendanceByDate(date: string): AttendanceRecord[] {
    return this.getAttendance().filter(a => a.date === date);
  }

  addAttendance(attendance: Omit<AttendanceRecord, 'id'>): AttendanceRecord {
    const data = this.getData();
    const newAttendance = {
      ...attendance,
      id: `att-${Date.now()}`,
    };
    data.attendance.push(newAttendance);
    this.saveData(data);
    return newAttendance;
  }

  updateAttendance(id: string, updates: Partial<AttendanceRecord>): AttendanceRecord | null {
    const data = this.getData();
    const index = data.attendance.findIndex((a: AttendanceRecord) => a.id === id);
    if (index === -1) return null;
    
    data.attendance[index] = { ...data.attendance[index], ...updates };
    this.saveData(data);
    return data.attendance[index];
  }

  markAttendance(studentId: string, date: string, status: AttendanceRecord['status'], notes?: string): AttendanceRecord {
    const data = this.getData();
    const existingIndex = data.attendance.findIndex((a: AttendanceRecord) => 
      a.studentId === studentId && a.date === date
    );

    if (existingIndex !== -1) {
      // Update existing record
      data.attendance[existingIndex] = {
        ...data.attendance[existingIndex],
        status,
        notes
      };
      this.saveData(data);
      return data.attendance[existingIndex];
    } else {
      // Create new record
      return this.addAttendance({ studentId, date, status, notes });
    }
  }

  // Lesson Plan CRUD
  getLessonPlans(): LessonPlan[] {
    return this.getData().lessonPlans;
  }

  getLessonPlan(id: string): LessonPlan | undefined {
    return this.getLessonPlans().find(l => l.id === id);
  }

  getLessonPlansByTeacher(teacherId: string): LessonPlan[] {
    return this.getLessonPlans().filter(l => l.createdBy === teacherId);
  }

  addLessonPlan(lessonPlan: Omit<LessonPlan, 'id' | 'createdAt'>): LessonPlan {
    const data = this.getData();
    const newLessonPlan = {
      ...lessonPlan,
      id: `lesson-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    data.lessonPlans.push(newLessonPlan);
    this.saveData(data);
    return newLessonPlan;
  }

  updateLessonPlan(id: string, updates: Partial<LessonPlan>): LessonPlan | null {
    const data = this.getData();
    const index = data.lessonPlans.findIndex((l: LessonPlan) => l.id === id);
    if (index === -1) return null;
    
    data.lessonPlans[index] = { ...data.lessonPlans[index], ...updates };
    this.saveData(data);
    return data.lessonPlans[index];
  }

  deleteLessonPlan(id: string): boolean {
    const data = this.getData();
    const index = data.lessonPlans.findIndex((l: LessonPlan) => l.id === id);
    if (index === -1) return false;
    
    data.lessonPlans.splice(index, 1);
    this.saveData(data);
    return true;
  }

  // Analytics and Reports
  calculateAttendanceRate(studentId: string, startDate?: string, endDate?: string): number {
    const records = this.getAttendanceByStudent(studentId);
    let filteredRecords = records;

    if (startDate && endDate) {
      filteredRecords = records.filter(r => r.date >= startDate && r.date <= endDate);
    }

    if (filteredRecords.length === 0) return 0;

    const presentCount = filteredRecords.filter(r => 
      r.status === 'present' || r.status === 'late'
    ).length;

    return (presentCount / filteredRecords.length) * 100;
  }

  getClassAttendanceStats(date: string) {
    const attendance = this.getAttendanceByDate(date);
    const stats = {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      total: attendance.length
    };

    attendance.forEach(record => {
      stats[record.status]++;
    });

    return stats;
  }
}

export const dataService = new DataService();