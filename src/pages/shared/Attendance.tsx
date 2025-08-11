import React, { useState, useEffect } from 'react';
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Calendar,
  UserCheck,
  Clock,
  CheckCircle,
  X,
  Search,
  Filter,
  Plus,
  Loader2
} from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { dataService } from '@/lib/dataService';
import { getStudents as getStudentsFs } from '@/lib/firestoreService';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export const Attendance: React.FC = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMarkAttendanceOpen, setIsMarkAttendanceOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [attendanceStatus, setAttendanceStatus] = useState<'present' | 'absent' | 'late' | 'excused'>('present');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadData();
  }, [selectedDate, selectedGrade, user]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const allStudents = await getStudentsFs(user?.institutionId);
      let filteredStudents = allStudents;

      if (selectedGrade !== 'all') {
        filteredStudents = allStudents.filter(s => s.grade === selectedGrade);
      }

      setStudents(filteredStudents);

      // Load existing attendance records for the selected date
      const existingRecords = dataService.getAttendanceByDate(selectedDate, user?.institutionId);
      setAttendanceRecords(existingRecords);
    } catch (error) {
      console.error('Error loading attendance data:', error);
      toast({
        title: "Error",
        description: "Failed to load attendance data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAttendance = async () => {
    if (!selectedStudent) return;

    setIsLoading(true);
    try {
      const success = await dataService.markAttendance(
        selectedStudent.id,
        selectedDate,
        attendanceStatus,
        notes,
        user?.institutionId
      );

      if (success) {
        toast({
          title: "Success",
          description: "Attendance marked successfully",
        });
        setIsMarkAttendanceOpen(false);
        setSelectedStudent(null);
        setAttendanceStatus('present');
        setNotes('');
        loadData();
      } else {
        toast({
          title: "Error",
          description: "Failed to mark attendance",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark attendance",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkAttendance = async (status: 'present' | 'absent' | 'late' | 'excused') => {
    setIsLoading(true);
    try {
      const promises = students.map(student =>
        dataService.markAttendance(student.id, selectedDate, status)
      );

      await Promise.all(promises);

      toast({
        title: "Success",
        description: `Marked all students as ${status}`,
      });

      loadData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark bulk attendance",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getAttendanceStatus = (studentId: string) => {
    const record = attendanceRecords.find(r => r.studentId === studentId);
    return record?.status || null;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return 'bg-success text-success-foreground';
      case 'absent': return 'bg-destructive text-destructive-foreground';
      case 'late': return 'bg-warning text-warning-foreground';
      case 'excused': return 'bg-secondary text-secondary-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  // Fixed attendance calculation
  const calculateAttendanceStats = () => {
    const totalStudents = students.length;
    const presentCount = attendanceRecords.filter(r => r.status === 'present').length;
    const absentCount = attendanceRecords.filter(r => r.status === 'absent').length;
    const lateCount = attendanceRecords.filter(r => r.status === 'late').length;
    const excusedCount = attendanceRecords.filter(r => r.status === 'excused').length;
    
    // Calculate percentage based on present vs absent (excluding excused)
    const markedStudents = presentCount + absentCount + lateCount;
    const attendancePercentage = markedStudents > 0 ? ((presentCount + lateCount) / markedStudents) * 100 : 0;
    
    return {
      totalStudents,
      presentCount,
      absentCount,
      lateCount,
      excusedCount,
      attendancePercentage: Math.round(attendancePercentage * 100) / 100 // Round to 2 decimal places
    };
  };

  const stats = calculateAttendanceStats();

  const filteredStudents = students.filter(student =>
    student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.studentId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4 p-3 md:space-y-6 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4">
        <div>
          <h1 className="text-lg md:text-xl lg:text-2xl font-bold">Attendance</h1>
          <p className="text-xs md:text-sm text-muted-foreground">
            Track and manage student attendance
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button 
            variant="outline" 
            onClick={() => handleBulkAttendance('present')} 
            disabled={isLoading} 
            className="text-xs h-8 md:h-9 w-full sm:w-auto"
          >
            {isLoading ? <Loader2 className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2 animate-spin" /> : <CheckCircle className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />}
            Mark All Present
          </Button>
          <Button 
            variant="outline" 
            onClick={() => handleBulkAttendance('absent')} 
            disabled={isLoading} 
            className="text-xs h-8 md:h-9 w-full sm:w-auto"
          >
            {isLoading ? <Loader2 className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2 animate-spin" /> : <X className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />}
            Mark All Absent
          </Button>
        </div>
      </div>

      {/* Filters and Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 md:gap-4">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2 md:pb-3">
            <CardTitle className="text-sm md:text-base">Filters</CardTitle>
            <CardDescription className="text-xs md:text-sm">Filter attendance records</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 md:space-y-4">
            <div className="space-y-1 md:space-y-2">
              <Label htmlFor="date" className="text-xs md:text-sm">Date</Label>
              <Input
                id="date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                disabled={isLoading}
                className="text-xs md:text-sm h-8 md:h-9"
              />
            </div>
            <div className="space-y-1 md:space-y-2">
              <Label htmlFor="grade-filter" className="text-xs md:text-sm">Grade Level</Label>
              <Select value={selectedGrade} onValueChange={setSelectedGrade} disabled={isLoading}>
                <SelectTrigger className="text-xs md:text-sm h-8 md:h-9">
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
            <div className="space-y-1 md:space-y-2">
              <Label htmlFor="search" className="text-xs md:text-sm">Search Student</Label>
              <div className="relative">
                <Search className="absolute left-2 md:left-3 top-1/2 transform -translate-y-1/2 h-3 w-3 md:h-4 md:w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by name or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-6 md:pl-10 text-xs md:text-sm h-8 md:h-9"
                  disabled={isLoading}
                />
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchTerm('');
                setSelectedGrade('all');
              }}
              disabled={isLoading}
              className="w-full text-xs h-8 md:h-9"
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>

        {/* Statistics Cards */}
        <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 lg:gap-4">
          <Card className="p-2 md:p-4 lg:p-6">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 md:pb-2 p-0">
              <CardTitle className="text-xs md:text-sm lg:text-base font-medium">Total Students</CardTitle>
              <UserCheck className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-base md:text-lg lg:text-2xl xl:text-3xl font-bold">{stats.totalStudents}</div>
              <p className="text-xs md:text-sm text-muted-foreground">
                Enrolled students
              </p>
            </CardContent>
          </Card>

          <Card className="p-2 md:p-4 lg:p-6">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 md:pb-2 p-0">
              <CardTitle className="text-xs md:text-sm lg:text-base font-medium">Present Today</CardTitle>
              <CheckCircle className="h-3 w-3 md:h-4 md:w-4 text-success" />
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-base md:text-lg lg:text-2xl xl:text-3xl font-bold text-success">
                {stats.presentCount}
              </div>
              <p className="text-xs md:text-sm text-muted-foreground">
                Students present
              </p>
            </CardContent>
          </Card>

          <Card className="p-2 md:p-4 lg:p-6">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 md:pb-2 p-0">
              <CardTitle className="text-xs md:text-sm lg:text-base font-medium">Absent Today</CardTitle>
              <X className="h-3 w-3 md:h-4 md:w-4 text-destructive" />
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-base md:text-lg lg:text-2xl xl:text-3xl font-bold text-destructive">
                {stats.absentCount}
              </div>
              <p className="text-xs md:text-sm text-muted-foreground">
                Students absent
              </p>
            </CardContent>
          </Card>

          <Card className="p-2 md:p-4 lg:p-6">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 md:pb-2 p-0">
              <CardTitle className="text-xs md:text-sm lg:text-base font-medium">Late Today</CardTitle>
              <Clock className="h-3 w-3 md:h-4 md:w-4 text-warning" />
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-base md:text-lg lg:text-2xl xl:text-3xl font-bold text-warning">
                {stats.lateCount}
              </div>
              <p className="text-xs md:text-sm text-muted-foreground">
                Students late
              </p>
            </CardContent>
          </Card>

          <Card className="p-2 md:p-4 lg:p-6 col-span-2 md:col-span-4">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 md:pb-2 p-0">
              <CardTitle className="text-xs md:text-sm lg:text-base font-medium">Attendance Rate</CardTitle>
              <UserCheck className="h-3 w-3 md:h-4 md:w-4 text-primary" />
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-base md:text-lg lg:text-2xl font-bold text-primary">
                {stats.attendancePercentage}%
              </div>
              <p className="text-xs text-muted-foreground">
                Present + Late
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Attendance Table */}
      <Card>
        <CardHeader className="pb-2 md:pb-3">
          <CardTitle className="text-sm md:text-base lg:text-lg">Attendance Records</CardTitle>
          <CardDescription className="text-xs md:text-sm">
            {filteredStudents.length} students • {selectedDate}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 md:p-0">
          {isLoading ? (
            <Spinner size="lg" className="py-8 md:py-12" />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs md:text-sm">Student</TableHead>
                    <TableHead className="text-xs md:text-sm">Grade</TableHead>
                    <TableHead className="text-xs md:text-sm">Status</TableHead>
                    <TableHead className="text-xs md:text-sm">Notes</TableHead>
                    <TableHead className="text-right text-xs md:text-sm">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => {
                    const currentStatus = getAttendanceStatus(student.id);

                    return (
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
                          {currentStatus ? (
                            <Badge className={`text-xs ${getStatusColor(currentStatus)}`}>
                              {currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">Not Marked</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="text-xs text-muted-foreground">
                            {attendanceRecords.find(r => r.studentId === student.id)?.notes || '-'}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedStudent(student);
                              setAttendanceStatus(currentStatus || 'present');
                              setNotes(attendanceRecords.find(r => r.studentId === student.id)?.notes || '');
                              setIsMarkAttendanceOpen(true);
                            }}
                            disabled={isLoading}
                            className="text-xs h-7 md:h-8"
                          >
                            {currentStatus ? 'Edit' : 'Mark'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          {!isLoading && filteredStudents.length === 0 && (
            <div className="text-center py-8 md:py-12">
              <div className="text-muted-foreground">
                <UserCheck className="w-8 h-8 md:w-12 md:h-12 mx-auto mb-3 md:mb-4 opacity-50" />
                <h3 className="text-base md:text-lg font-medium mb-2">
                  No students found
                </h3>
                <p className="text-xs md:text-sm">
                  {searchTerm || selectedGrade !== 'all'
                    ? 'Try adjusting your search or filters'
                    : 'No students are enrolled in the selected grade'
                  }
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mark Attendance Dialog */}
      <Dialog open={isMarkAttendanceOpen} onOpenChange={setIsMarkAttendanceOpen}>
        <DialogContent className="max-w-full w-full sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm md:text-base">Mark Attendance</DialogTitle>
            <DialogDescription className="text-xs md:text-sm">
              Mark attendance for {selectedStudent?.firstName} {selectedStudent?.lastName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 md:space-y-4">
            <div className="space-y-1 md:space-y-2">
              <Label htmlFor="status" className="text-xs md:text-sm">Status</Label>
              <Select value={attendanceStatus} onValueChange={(value: any) => setAttendanceStatus(value)} disabled={isLoading}>
                <SelectTrigger className="text-xs md:text-sm h-8 md:h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="present">Present</SelectItem>
                  <SelectItem value="absent">Absent</SelectItem>
                  <SelectItem value="late">Late</SelectItem>
                  <SelectItem value="excused">Excused</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1 md:space-y-2">
              <Label htmlFor="notes" className="text-xs md:text-sm">Notes (Optional)</Label>
              <Input
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any notes..."
                disabled={isLoading}
                className="text-xs md:text-sm h-8 md:h-9"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMarkAttendanceOpen(false)} disabled={isLoading} className="text-xs h-8 md:h-9">
              Cancel
            </Button>
            <Button onClick={handleMarkAttendance} disabled={isLoading} className="text-xs h-8 md:h-9">
              {isLoading ? <Loader2 className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2 animate-spin" /> : null}
              Mark Attendance
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
