import React, { useState, useEffect } from 'react';
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Plus,
  Search,
  Download,
  Edit,
  Trash2,
  Users,
  UserCheck,
  Clock,
  GraduationCap,
  Loader2
} from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { getStudents as getStudentsFs, updateStudent as updateStudentFs, deleteStudent as deleteStudentFs, addStudentWithParents } from '@/lib/firestoreService';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/hooks/use-toast';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  studentId: string;
  email: string;
  phone: string;
  grade: string;
  gender: string;
  dateOfBirth: string;
  address: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  enrollmentDate: string;
  attendanceRate: number;
  isActive: boolean;
  medicalHistory?: {
    conditions: string[];
    medications: string[];
    notes?: string;
  };
}

export const Students: React.FC = () => {
  const { user } = useAuth();
  const { t, language, speakText } = useLanguage();
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    studentId: '',
    email: '',
    phone: '',
    grade: '',
    gender: '',
    dateOfBirth: '',
    address: '',
    momName: '',
    momPhone: '',
    momEmail: '',
    dadName: '',
    dadPhone: '',
    dadEmail: '',
    medicalConditions: '',
    medications: '',
  });

  useEffect(() => {
    loadStudents();
  }, [user]);

  useEffect(() => {
    filterStudents();
  }, [students, searchTerm, selectedGrade, selectedStatus]);

  const loadStudents = async () => {
    setIsLoading(true);
    try {
      const data = await getStudentsFs(user?.institutionId);
      setStudents(data as unknown as Student[]);

    } catch (error) {
      console.error('Error loading students:', error);
      toast({
        title: "Error",
        description: "Failed to load students",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };


  const filterStudents = () => {
    let filtered = students;

    if (searchTerm) {
      filtered = filtered.filter(student =>
        student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedGrade !== 'all') {
      filtered = filtered.filter(student => student.grade === selectedGrade);
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(student => 
        selectedStatus === 'active' ? student.isActive : !student.isActive
      );
    }

    setFilteredStudents(filtered);
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      studentId: '',
      email: '',
      phone: '',
      grade: '',
      gender: '',
      dateOfBirth: '',
      address: '',
      momName: '',
      momPhone: '',
      momEmail: '',
      dadName: '',
      dadPhone: '',
      dadEmail: '',
      medicalConditions: '',
      medications: '',
    });
  };

  const handleSubmit = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
      if (
        !formData.firstName ||
        !formData.lastName ||
        !formData.studentId ||
        !formData.grade ||
        !formData.momName ||
        !formData.momPhone ||
        !formData.dadName ||
        !formData.dadPhone
      ) {
        toast({
          title: "Error",
          description: "Please fill in all required fields (including both parents)",
          variant: "destructive",
        });
        return;
      }

    setIsLoading(true);
    try {
      const newStudent: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        studentId: formData.studentId,
        email: formData.email,
        phone: formData.phone,
        grade: formData.grade,
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth,
        address: formData.address,
        medicalHistory: {
          conditions: formData.medicalConditions
            ? formData.medicalConditions.split(',').map(s => s.trim()).filter(Boolean)
            : [],
          medications: formData.medications
            ? formData.medications.split(',').map(s => s.trim()).filter(Boolean)
            : [],
          lastUpdated: new Date().toISOString(),
        },
        enrollmentDate: new Date().toISOString(),
        attendanceRate: 0,
        isActive: true,
      };

        const institutionId = user?.institutionId || '';
        const ts = Date.now();
        const parents = [
          {
            id: `parent-mom-${ts}`,
            email: formData.momEmail || '',
            name: formData.momName,
            phone: formData.momPhone,
            institutionId,
          },
          {
            id: `parent-dad-${ts}`,
            email: formData.dadEmail || '',
            name: formData.dadName,
            phone: formData.dadPhone,
            institutionId,
          },
        ];
        await addStudentWithParents({ ...newStudent, userId: '', institutionId }, parents);
      
      toast({
        title: "Success",
        description: "Student added successfully",
      });
      
      resetForm();
      setIsAddDialogOpen(false);
      loadStudents();
      speakText(language === 'en' ? 'Student added successfully' : 'மாணவர் வெற்றிகரமாக சேர்க்கப்பட்டார்');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add student",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
      if (
        !editingStudent ||
        !formData.firstName ||
        !formData.lastName ||
        !formData.studentId ||
        !formData.grade
      ) {
        toast({
          title: "Error",
          description: "Please fill in all required fields",
          variant: "destructive",
        });
        return;
      }

    setIsLoading(true);
    try {
      const { medicalConditions, medications, ...rest } = formData as any;
      const updatedStudent: Student = {
        ...editingStudent,
        ...rest,
        medicalHistory: {
          conditions: medicalConditions
            ? medicalConditions.split(',').map((s: string) => s.trim()).filter(Boolean)
            : [],
          medications: medications
            ? medications.split(',').map((s: string) => s.trim()).filter(Boolean)
            : [],
          lastUpdated: new Date().toISOString(),
        },
      };

      const { id, ...restData } = updatedStudent as any;
      await updateStudentFs(id, restData);
      
          toast({
            title: "Success",
            description: "Student updated successfully",
          });
      
      resetForm();
          setIsEditDialogOpen(false);
      setEditingStudent(null);
      loadStudents();
      speakText(language === 'en' ? 'Student updated successfully' : 'மாணவர் வெற்றிகரமாக புதுப்பிக்கப்பட்டார்');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update student",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (studentId: string) => {
    if (!window.confirm(language === 'en' ? "Are you sure you want to delete this student?" : "இந்த மாணவரை நீக்க விரும்புகிறீர்களா?")) {
      return;
    }

    setIsLoading(true);
    try {
      await deleteStudentFs(studentId);
      
          toast({
            title: "Success",
        description: "Student deleted successfully",
          });

      loadStudents();
      speakText(language === 'en' ? 'Student deleted successfully' : 'மாணவர் வெற்றிகரமாக நீக்கப்பட்டார்');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete student",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData({
      firstName: student.firstName,
      lastName: student.lastName,
      studentId: student.studentId,
      email: student.email,
      phone: student.phone,
      grade: student.grade,
      gender: student.gender,
      dateOfBirth: student.dateOfBirth,
      address: student.address,
      momName: '',
      momPhone: '',
      momEmail: '',
      dadName: '',
      dadPhone: '',
      dadEmail: '',
      medicalConditions: student.medicalHistory?.conditions.join(', ') || '',
      medications: student.medicalHistory?.medications.join(', ') || '',
    });
    setIsEditDialogOpen(true);
  };

  const handleExport = async () => {
    setIsLoading(true);
    try {
      if (students.length === 0) throw new Error('No students to export');

      const headers = Object.keys(students[0]);
      const csvRows = [
        headers.join(','),
        ...students.map((student) =>
          headers.map((h) => JSON.stringify((student as any)[h] ?? '')).join(',')
        ),
      ];
      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'students.csv';
      a.click();
      URL.revokeObjectURL(url);

      toast({
        title: "Success",
        description: "Students exported successfully",
      });
      speakText(
        language === 'en'
          ? 'Students exported successfully'
          : 'மாணவர்கள் வெற்றிகரமாக ஏற்றுமதி செய்யப்பட்டனர்'
      );
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export students",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };


  const handleSelectChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const stats = {
    totalStudents: students.length,
    activeStudents: students.filter(s => s.isActive).length,
    averageAttendance: students.length > 0 
      ? Math.round(students.reduce((sum, s) => sum + s.attendanceRate, 0) / students.length) 
      : 0,
    recentAdditions: students.filter(s => {
      const enrollmentDate = new Date(s.enrollmentDate);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return enrollmentDate > thirtyDaysAgo;
    }).length,
  };

  return (
    <div className="space-y-4 p-3 md:space-y-6 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">{t('students')}</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            {t('manageStudents')}
          </p>
        </div>
        <div className="flex flex-row flex-wrap gap-2 w-full sm:w-auto">
          <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                className="flex-1 sm:flex-none"
                aria-label={t('search')}
              >
                <Search className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('search')}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 sm:w-80">
              <SheetHeader>
                <SheetTitle>Search</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="search" className="text-sm">{t('searchStudents')}</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder={t('searchStudentsPlaceholder')}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 text-sm"
                      disabled={isLoading}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="grade-filter" className="text-sm">{t('gradeLevel')}</Label>
                  <Select value={selectedGrade} onValueChange={setSelectedGrade} disabled={isLoading}>
                    <SelectTrigger className="text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('allGrades')}</SelectItem>
                      <SelectItem value="9">Grade 9</SelectItem>
                      <SelectItem value="10">Grade 10</SelectItem>
                      <SelectItem value="11">Grade 11</SelectItem>
                      <SelectItem value="12">Grade 12</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status-filter" className="text-sm">{t('status')}</Label>
                  <Select value={selectedStatus} onValueChange={setSelectedStatus} disabled={isLoading}>
                    <SelectTrigger className="text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('allStatus')}</SelectItem>
                      <SelectItem value="active">{t('active')}</SelectItem>
                      <SelectItem value="inactive">{t('inactive')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={isLoading}
            className="flex-1 sm:flex-none"
            aria-label={t('export')}
          >
            {isLoading ? <Loader2 className="w-4 h-4 sm:mr-2 animate-spin" /> : <Download className="w-4 h-4 sm:mr-2" />}
            <span className="hidden sm:inline">{t('export')}</span>
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button
                disabled={isLoading}
                className="w-full sm:w-auto"
                aria-label={t('addStudent')}
              >
                {isLoading ? <Loader2 className="w-4 h-4 sm:mr-2 animate-spin" /> : <Plus className="w-4 h-4 sm:mr-2" />}
                <span className="hidden sm:inline">{t('addStudent')}</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-full w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl max-h-[90vh] overflow-hidden">
              <DialogHeader>
                <DialogTitle>{t('addStudent')}</DialogTitle>
                <DialogDescription>
                  {t('registerNewStudent')}
                </DialogDescription>
              </DialogHeader>
              <div className="max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
                    <Label htmlFor="firstName">First Name *</Label>
          <Input
            id="firstName"
            value={formData.firstName}
                      onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                      disabled={isLoading}
          />
        </div>
        <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name *</Label>
          <Input
            id="lastName"
            value={formData.lastName}
                      onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                      disabled={isLoading}
          />
        </div>
                  <div className="space-y-2">
                    <Label htmlFor="studentId">Student ID *</Label>
                    <Input
                      id="studentId"
                      value={formData.studentId}
                      onChange={(e) => setFormData(prev => ({ ...prev, studentId: e.target.value }))}
                      disabled={isLoading}
                    />
      </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      disabled={isLoading}
          />
        </div>
        <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
          <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      disabled={isLoading}
          />
        </div>
        <div className="space-y-2">
                    <Label htmlFor="grade">Grade *</Label>
                    <Select value={formData.grade} onValueChange={(value) => handleSelectChange('grade', value)} disabled={isLoading}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select grade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="9">Grade 9</SelectItem>
                        <SelectItem value="10">Grade 10</SelectItem>
                        <SelectItem value="11">Grade 11</SelectItem>
                        <SelectItem value="12">Grade 12</SelectItem>
                      </SelectContent>
                    </Select>
        </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender *</Label>
                    <Select value={formData.gender} onValueChange={(value) => handleSelectChange('gender', value)} disabled={isLoading}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
      </div>
        <div className="space-y-2">
          <Label htmlFor="dateOfBirth">Date of Birth</Label>
          <Input
            id="dateOfBirth"
            type="date"
            value={formData.dateOfBirth}
                      onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                      disabled={isLoading}
          />
        </div>
                  <div className="space-y-2 md:col-span-2">
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          value={formData.address}
                      onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                      disabled={isLoading}
        />
      </div>
          <div className="space-y-2">
        <Label htmlFor="momName">{t('momName')} *</Label>
        <Input
          id="momName"
          value={formData.momName}
          onChange={(e) => setFormData(prev => ({ ...prev, momName: e.target.value }))}
          disabled={isLoading}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="momPhone">{t('momPhone')} *</Label>
        <Input
          id="momPhone"
          value={formData.momPhone}
          onChange={(e) => setFormData(prev => ({ ...prev, momPhone: e.target.value }))}
          disabled={isLoading}
          required
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="momEmail">{t('momEmail')}</Label>
        <Input
          id="momEmail"
          type="email"
          value={formData.momEmail}
          onChange={(e) => setFormData(prev => ({ ...prev, momEmail: e.target.value }))}
          disabled={isLoading}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="dadName">{t('dadName')} *</Label>
        <Input
          id="dadName"
          value={formData.dadName}
          onChange={(e) => setFormData(prev => ({ ...prev, dadName: e.target.value }))}
          disabled={isLoading}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="dadPhone">{t('dadPhone')} *</Label>
        <Input
          id="dadPhone"
          value={formData.dadPhone}
          onChange={(e) => setFormData(prev => ({ ...prev, dadPhone: e.target.value }))}
          disabled={isLoading}
          required
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="dadEmail">{t('dadEmail')}</Label>
        <Input
          id="dadEmail"
          type="email"
          value={formData.dadEmail}
          onChange={(e) => setFormData(prev => ({ ...prev, dadEmail: e.target.value }))}
          disabled={isLoading}
        />
      </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="medicalConditions">Medical Conditions</Label>
          <Input
            id="medicalConditions"
            placeholder="e.g. Asthma, ADHD"
            value={formData.medicalConditions}
            onChange={(e) => setFormData(prev => ({ ...prev, medicalConditions: e.target.value }))}
            disabled={isLoading}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="medications">Medications</Label>
          <Input
            id="medications"
            placeholder="Comma separated"
            value={formData.medications}
            onChange={(e) => setFormData(prev => ({ ...prev, medications: e.target.value }))}
            disabled={isLoading}
          />
        </div>
      </div>
              </div>
      <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={isLoading}>
                  {t('cancel')}
        </Button>
                <Button onClick={handleSubmit} disabled={isLoading}>
                  {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              {t('addStudent')}
            </Button>
              </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
        <Card className="p-3 md:p-4 lg:p-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
            <CardTitle className="text-xs md:text-sm lg:text-base font-medium">Total Students</CardTitle>
            <Users className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg md:text-xl lg:text-2xl font-bold">{stats.totalStudents}</div>
            <p className="text-xs md:text-sm text-muted-foreground">Enrolled students</p>
          </CardContent>
        </Card>

        <Card className="p-3 md:p-4 lg:p-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
            <CardTitle className="text-xs md:text-sm lg:text-base font-medium">Active Students</CardTitle>
            <UserCheck className="h-3 w-3 md:h-4 md:w-4 text-success" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg md:text-xl lg:text-2xl font-bold text-success">
              {stats.activeStudents}
            </div>
            <p className="text-xs md:text-sm text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>

        <Card className="p-3 md:p-4 lg:p-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
            <CardTitle className="text-xs md:text-sm lg:text-base font-medium">Avg Attendance</CardTitle>
            <Clock className="h-3 w-3 md:h-4 md:w-4 text-warning" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg md:text-xl lg:text-2xl font-bold text-warning">
              {stats.averageAttendance}%
            </div>
            <p className="text-xs md:text-sm text-muted-foreground">Average rate</p>
          </CardContent>
        </Card>

        <Card className="p-3 md:p-4 lg:p-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
            <CardTitle className="text-xs md:text-sm lg:text-base font-medium">Recent Additions</CardTitle>
            <GraduationCap className="h-3 w-3 md:h-4 md:w-4 text-primary" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg md:text-xl lg:text-2xl font-bold text-primary">
              {stats.recentAdditions}
            </div>
            <p className="text-xs md:text-sm text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Students Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base md:text-lg">Student Records</CardTitle>
          <CardDescription>
            {filteredStudents.length} students found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Spinner size="lg" className="py-12" />
          ) : (
            <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
                    <TableHead className="text-xs md:text-sm">Student</TableHead>
                    <TableHead className="text-xs md:text-sm">Grade</TableHead>
                    <TableHead className="text-xs md:text-sm">Contact</TableHead>
                    <TableHead className="text-xs md:text-sm">Attendance</TableHead>
                    <TableHead className="text-xs md:text-sm">Status</TableHead>
                    <TableHead className="text-right text-xs md:text-sm">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStudents.map((student) => (
              <TableRow key={student.id}>
                <TableCell>
                  <div>
                          <div className="font-medium text-xs md:text-sm">{`${student.firstName} ${student.lastName}`}</div>
                          <div className="text-xs text-muted-foreground">
                            {student.studentId}
                          </div>
                  </div>
                </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">Grade {student.grade}</Badge>
                      </TableCell>
                <TableCell>
                        <div className="text-xs">
                          <div>{student.email}</div>
                          <div className="text-muted-foreground">{student.phone}</div>
                    </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span>{student.attendanceRate}%</span>
                    </div>
                          <Progress value={student.attendanceRate} className="h-2" />
                  </div>
                </TableCell>
                      <TableCell>
                        <Badge className={`text-xs ${student.isActive ? 'bg-success text-success-foreground' : 'bg-muted text-muted-foreground'}`}>
                          {student.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                    <Button
                      variant="outline"
                            size="sm"
                      onClick={() => handleEdit(student)}
                            disabled={isLoading}
                            className="text-xs"
                    >
                            <Edit className="h-3 w-3 md:h-4 md:w-4" />
                    </Button>
                    <Button
                      variant="outline"
                            size="sm"
                            onClick={() => handleDelete(student.id)}
                            disabled={isLoading}
                            className="text-xs text-destructive"
                          >
                            <Trash2 className="h-3 w-3 md:h-4 md:w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
            </div>
          )}

          {!isLoading && filteredStudents.length === 0 && (
            <div className="text-center py-12">
              <div className="text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">
                  No students found
                </h3>
                <p className="text-sm">
                  {searchTerm || selectedGrade !== 'all' || selectedStatus !== 'all'
                    ? 'Try adjusting your search or filters'
                    : 'No students have been added yet'
                  }
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Student Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-full w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
            <DialogDescription>
              Update the student's information below.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-firstName">First Name *</Label>
                <Input
                  id="edit-firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-lastName">Last Name *</Label>
                <Input
                  id="edit-lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-studentId">Student ID *</Label>
                <Input
                  id="edit-studentId"
                  value={formData.studentId}
                  onChange={(e) => setFormData(prev => ({ ...prev, studentId: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-grade">Grade *</Label>
                <Select value={formData.grade} onValueChange={(value) => handleSelectChange('grade', value)} disabled={isLoading}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="9">Grade 9</SelectItem>
                    <SelectItem value="10">Grade 10</SelectItem>
                    <SelectItem value="11">Grade 11</SelectItem>
                    <SelectItem value="12">Grade 12</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-gender">Gender *</Label>
                <Select value={formData.gender} onValueChange={(value) => handleSelectChange('gender', value)} disabled={isLoading}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-dateOfBirth">Date of Birth</Label>
                <Input
                  id="edit-dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-address">Address</Label>
                <Input
                  id="edit-address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
        <Label htmlFor="edit-momName">{t('momName')} *</Label>
        <Input
          id="edit-momName"
          value={formData.momName}
          onChange={(e) => setFormData(prev => ({ ...prev, momName: e.target.value }))}
          disabled={isLoading}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="edit-momPhone">{t('momPhone')} *</Label>
        <Input
          id="edit-momPhone"
          value={formData.momPhone}
          onChange={(e) => setFormData(prev => ({ ...prev, momPhone: e.target.value }))}
          disabled={isLoading}
          required
        />
      </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-momEmail">{t('momEmail')}</Label>
                <Input
                  id="edit-momEmail"
                  type="email"
                  value={formData.momEmail}
                  onChange={(e) => setFormData(prev => ({ ...prev, momEmail: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
        <Label htmlFor="edit-dadName">{t('dadName')} *</Label>
        <Input
          id="edit-dadName"
          value={formData.dadName}
          onChange={(e) => setFormData(prev => ({ ...prev, dadName: e.target.value }))}
          disabled={isLoading}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="edit-dadPhone">{t('dadPhone')} *</Label>
        <Input
          id="edit-dadPhone"
          value={formData.dadPhone}
          onChange={(e) => setFormData(prev => ({ ...prev, dadPhone: e.target.value }))}
          disabled={isLoading}
          required
        />
      </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-dadEmail">{t('dadEmail')}</Label>
                <Input
                  id="edit-dadEmail"
                  type="email"
                  value={formData.dadEmail}
                  onChange={(e) => setFormData(prev => ({ ...prev, dadEmail: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-medicalConditions">Medical Conditions</Label>
                <Input
                  id="edit-medicalConditions"
                  value={formData.medicalConditions}
                  onChange={(e) => setFormData(prev => ({ ...prev, medicalConditions: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-medications">Medications</Label>
                <Input
                  id="edit-medications"
                  value={formData.medications}
                  onChange={(e) => setFormData(prev => ({ ...prev, medications: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={isLoading}>
              {t('cancel')}
            </Button>
            <Button onClick={handleUpdate} disabled={isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Update Student
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
