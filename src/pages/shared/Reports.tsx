import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  BarChart3,
  Download,
  Calendar,
  Users,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  FileText,
  Filter,
  Search,
  Loader2,
} from 'lucide-react';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/lib/dataService';
import { getStudents as getStudentsFs } from '@/lib/firestoreService';
import { toast } from '@/hooks/use-toast';
import { Spinner } from '@/components/ui/spinner';

interface ReportData {
  students: any[];
  attendance: any[];
  grades: any[];
  analytics: {
    totalStudents: number;
    averageAttendance: number;
    averageGrade: number;
    attendanceTrend: 'up' | 'down' | 'stable';
    gradeTrend: 'up' | 'down' | 'stable';
  };
  medical: {
    studentId: string;
    studentName: string;
    conditions: string[];
    medications: string[];
  }[];
}

export const Reports: React.FC = () => {
  const { user } = useAuth();
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState('overview');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportType, setExportType] = useState<'students' | 'attendance' | 'grades' | 'all'>('all');
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    loadReportData();
  }, [dateRange, selectedGrade, user]);

  const loadReportData = async () => {
    setLoading(true);
    try {
      const students = await getStudentsFs(user?.institutionId);
      const attendance = dataService.getAttendanceReport(dateRange.startDate, dateRange.endDate, user?.institutionId);
      const grades = dataService.getGrades();

      // Calculate analytics
      const totalStudents = students.length;
      const averageAttendance = attendance.length > 0
        ? attendance.reduce((sum: number, record: any) => sum + record.attendanceRate, 0) / attendance.length
        : 0;

      const averageGrade = grades.length > 0
        ? grades.reduce((sum: number, grade: any) => sum + grade.score, 0) / grades.length
        : 0;

      const attendanceTrend = averageAttendance > 85 ? 'up' : averageAttendance < 75 ? 'down' : 'stable';
      const gradeTrend = averageGrade > 80 ? 'up' : averageGrade < 70 ? 'down' : 'stable';

      const medical = students
        .map((s: any) => ({
          studentId: s.id,
          studentName: `${s.firstName} ${s.lastName}`,
          conditions: s.medicalHistory?.conditions || [],
          medications: s.medicalHistory?.medications || [],
        }))
        .filter((m: any) => m.conditions.length > 0 || m.medications.length > 0);

      setReportData({
        students,
        attendance,
        grades,
        analytics: {
          totalStudents,
          averageAttendance,
          averageGrade,
          attendanceTrend,
          gradeTrend
        },
        medical,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const success = dataService.exportData(exportType);
      if (success) {
        toast({
          title: "Success",
          description: "Data exported successfully",
        });
        setIsExportOpen(false);
      } else {
        toast({
          title: "Error",
          description: "Failed to export data",
          variant: "destructive",
        });
      }
    } finally {
      setIsExporting(false);
    }
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-success" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-destructive" />;
      case 'stable': return <CheckCircle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'text-success';
      case 'B': return 'text-primary';
      case 'C': return 'text-warning';
      case 'D': return 'text-orange-500';
      case 'F': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getAttendanceColor = (rate: number) => {
    if (rate >= 90) return 'text-success';
    if (rate >= 80) return 'text-primary';
    if (rate >= 70) return 'text-warning';
    return 'text-destructive';
  };

  if (loading) {
    return (
      <div className="p-3 md:p-6">
        <Spinner label="Loading reports..." size="lg" className="py-24" />
      </div>
    );
  }

  return (
    <div className="space-y-4 p-3 md:space-y-6 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">Comprehensive insights and data analysis</p>
        </div>
        <Dialog open={isExportOpen} onOpenChange={setIsExportOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-full w-full sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Export Data</DialogTitle>
              <DialogDescription>
                Choose what data to export
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="export-type">Export Type</Label>
                <Select value={exportType} onValueChange={(value: any) => setExportType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Data</SelectItem>
                    <SelectItem value="students">Students Only</SelectItem>
                    <SelectItem value="attendance">Attendance Only</SelectItem>
                    <SelectItem value="grades">Grades Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsExportOpen(false)} disabled={isExporting}>
                Cancel
              </Button>
              <Button onClick={handleExport} disabled={isExporting}>
                {isExporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Export
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Sort */}
      <Card>
        <CardHeader>
          <CardTitle>Report Sort</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-date">Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-date">End Date</Label>
              <Input
                id="end-date"
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="grade-filter">Grade Level</Label>
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Grades</SelectItem>
                  <SelectItem value="9">Grade 9</SelectItem>
                  <SelectItem value="10">Grade 10</SelectItem>
                  <SelectItem value="11">Grade 11</SelectItem>
                  <SelectItem value="12">Grade 12</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Quick Actions</Label>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDateRange({
                      startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
                      endDate: new Date().toISOString().split('T')[0]
                    });
                    setSelectedGrade('all');
                  }}
                >
                  Reset Sort
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportData.analytics.totalStudents}</div>
            <p className="text-xs text-muted-foreground">
              Enrolled students
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Attendance</CardTitle>
            <div className="flex items-center gap-1">
              {getTrendIcon(reportData.analytics.attendanceTrend)}
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getAttendanceColor(reportData.analytics.averageAttendance)}`}>
              {reportData.analytics.averageAttendance.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              This period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Grade</CardTitle>
            <div className="flex items-center gap-1">
              {getTrendIcon(reportData.analytics.gradeTrend)}
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {reportData.analytics.averageGrade.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Overall performance
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Report Period</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-sm font-medium">
              {new Date(dateRange.startDate).toLocaleDateString()} - {new Date(dateRange.endDate).toLocaleDateString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Date range
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-2">
        <CardHeader>
          <CardTitle>Medical Needs</CardTitle>
          <CardDescription>Students with recorded medical conditions</CardDescription>
        </CardHeader>
        <CardContent>
          {reportData.medical.length === 0 ? (
            <p className="text-sm text-muted-foreground">No medical records available</p>
          ) : (
            <ul className="space-y-2">
              {reportData.medical.slice(0, 5).map((m) => (
                <li key={m.studentId}>
                  <span className="font-medium">{m.studentName}:</span> {m.conditions.join(', ')}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Detailed Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 md:gap-6">
        {/* Attendance Report */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance Report</CardTitle>
            <CardDescription>Student attendance statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reportData.attendance.slice(0, 5).map((record: any) => (
                <div key={record.studentId} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{record.studentName}</p>
                    <p className="text-sm text-muted-foreground">
                      {record.presentDays} present, {record.absentDays} absent
                    </p>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold ${getAttendanceColor(record.attendanceRate)}`}>
                      {record.attendanceRate.toFixed(1)}%
                    </div>
                    <Progress value={record.attendanceRate} className="w-20 h-2" />
                  </div>
                </div>
              ))}
              {reportData.attendance.length > 5 && (
                <div className="text-center pt-2">
                  <Button variant="outline" size="sm">
                    View All ({reportData.attendance.length} students)
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Grade Report */}
        <Card>
          <CardHeader>
            <CardTitle>Grade Report</CardTitle>
            <CardDescription>Academic performance overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reportData.grades.slice(0, 5).map((grade: any) => (
                <div key={grade.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{grade.subject}</p>
                    <p className="text-sm text-muted-foreground">
                      Student ID: {grade.studentId}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold ${getGradeColor(grade.grade)}`}>
                      {grade.grade} ({grade.score}%)
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {grade.semester}
                    </p>
                  </div>
                </div>
              ))}
              {reportData.grades.length > 5 && (
                <div className="text-center pt-2">
                  <Button variant="outline" size="sm">
                    View All ({reportData.grades.length} grades)
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Tables */}
      <Card>
        <CardHeader>
          <CardTitle>Student Performance Details</CardTitle>
          <CardDescription>Comprehensive student data and analytics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Attendance Rate</TableHead>
                  <TableHead>Average Grade</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportData.students.map((student) => {
                  const studentAttendance = reportData.attendance.find((a: any) => a.studentId === student.id);
                  const studentGrades = reportData.grades.filter((g: any) => g.studentId === student.id);
                  const averageGrade = studentGrades.length > 0 
                    ? studentGrades.reduce((sum: number, grade: any) => sum + grade.score, 0) / studentGrades.length 
                    : 0;
                  
                  return (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{student.firstName} {student.lastName}</div>
                          <div className="text-sm text-muted-foreground">{student.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">Grade {student.grade}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${getAttendanceColor(studentAttendance?.attendanceRate || 0)}`}>
                            {studentAttendance?.attendanceRate?.toFixed(1) || 0}%
                          </span>
                          <Progress 
                            value={studentAttendance?.attendanceRate || 0} 
                            className="w-16 h-2" 
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${getGradeColor(getGradeFromScore(averageGrade))}`}>
                            {averageGrade.toFixed(1)}%
                          </span>
                          <Badge variant="outline">{getGradeFromScore(averageGrade)}</Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={student.isActive ? "default" : "secondary"}
                          className={student.isActive ? "bg-success text-success-foreground" : ""}
                        >
                          {student.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Helper function to get grade from score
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