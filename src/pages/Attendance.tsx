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
  Loader2,
  Plus,
  Volume2
} from 'lucide-react';
import { dataService } from '@/lib/dataService';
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
  const [language, setLanguage] = useState('en');
  const [isTTSEnabled, setIsTTSEnabled] = useState(false);

  useEffect(() => {
    loadData();
  }, [selectedDate, selectedGrade]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const allStudents = dataService.getStudents();
      let filteredStudents = allStudents;

      if (selectedGrade !== 'all') {
        filteredStudents = allStudents.filter(s => s.grade === selectedGrade);
      }

      setStudents(filteredStudents);

      // Load existing attendance records for the selected date
      const existingRecords = dataService.getAttendanceByDate(selectedDate);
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

  const speakText = (text: string) => {
    if (isTTSEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'en' ? 'en-US' : 'ta-IN';
      speechSynthesis.speak(utterance);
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
        notes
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
        speakText(language === 'en' ? 'Attendance marked successfully' : 'வருகை வெற்றிகரமாக குறிக்கப்பட்டது');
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
      speakText(language === 'en' ? `Marked all students as ${status}` : `அனைத்து மாணவர்களும் ${status} ஆக குறிக்கப்பட்டனர்`);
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
    <div className="space-y-4 md:space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">{language === 'en' ? 'Attendance' : 'வருகை'}</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            {language === 'en' ? 'Track and manage student attendance' : 'மாணவர் வருகையை கண்காணித்து நிர்வகிக்கவும்'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setIsTTSEnabled(!isTTSEnabled);
              speakText(language === 'en' ?
                (isTTSEnabled ? 'Text to speech disabled' : 'Text to speech enabled') :
                (isTTSEnabled ? 'உரை முதல் பேச்சு முடக்கப்பட்டது' : 'உரை முதல் பேச்சு இயக்கப்பட்டது')
              );
            }}
            className={isTTSEnabled ? 'text-primary' : 'text-muted-foreground'}
            aria-label={language === 'en' ? 'Toggle text to speech' : 'உரை முதல் பேச்சை மாற்று'}
          >
            <Volume2 className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={() => handleBulkAttendance('present')} disabled={isLoading}>
            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
            {language === 'en' ? 'Mark All Present' : 'அனைவரும் வந்ததாக குறிக்கவும்'}
          </Button>
          <Button variant="outline" onClick={() => handleBulkAttendance('absent')} disabled={isLoading}>
            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <X className="w-4 h-4 mr-2" />}
            {language === 'en' ? 'Mark All Absent' : 'அனைவரும் வரவில்லை என குறிக்கவும்'}
          </Button>
        </div>
      </div>

      {/* Filters and Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base md:text-lg">{language === 'en' ? 'Filters' : 'வடிப்பான்கள்'}</CardTitle>
            <CardDescription>{language === 'en' ? 'Filter attendance records' : 'வருகை பதிவுகளை வடிக்கவும்'}</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">{language === 'en' ? 'Date' : 'தேதி'}</Label>
              <Input
                id="date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="grade-filter">{language === 'en' ? 'Grade Level' : 'தரம்'}</Label>
              <Select value={selectedGrade} onValueChange={setSelectedGrade} disabled={isLoading}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{language === 'en' ? 'All Grades' : 'அனைத்து தரங்களும்'}</SelectItem>
                  <SelectItem value="9">{language === 'en' ? 'Grade 9' : 'தரம் 9'}</SelectItem>
                  <SelectItem value="10">{language === 'en' ? 'Grade 10' : 'தரம் 10'}</SelectItem>
                  <SelectItem value="11">{language === 'en' ? 'Grade 11' : 'தரம் 11'}</SelectItem>
                  <SelectItem value="12">{language === 'en' ? 'Grade 12' : 'தரம் 12'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="search">{language === 'en' ? 'Search Student' : 'மாணவரைத் தேடுங்கள்'}</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder={language === 'en' ? 'Search by name or ID...' : 'பெயர் அல்லது ஐடி மூலம் தேடுங்கள்...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  disabled={isLoading}
                />
              </div>
            </div>
            <div className="md:col-span-2 flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedGrade('all');
                }}
                disabled={isLoading}
              >
                {language === 'en' ? 'Clear Filters' : 'வடிப்பான்களை அழிக்கவும்'}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'Total Students' : 'மொத்த மாணவர்கள்'}</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStudents}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Enrolled students' : 'பதிவு செய்யப்பட்ட மாணவர்கள்'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'Present Today' : 'இன்று வந்தவர்கள்'}</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              {stats.presentCount}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Students present' : 'வந்த மாணவர்கள்'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'Absent Today' : 'இன்று வரவில்லை'}</CardTitle>
            <X className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {stats.absentCount}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Students absent' : 'வராத மாணவர்கள்'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'Late Today' : 'இன்று தாமதமாக வந்தவர்கள்'}</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">
              {stats.lateCount}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Students late' : 'தாமதமாக வந்த மாணவர்கள்'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'Attendance Rate' : 'வருகை விகிதம்'}</CardTitle>
            <UserCheck className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {stats.attendancePercentage}%
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Present + Late' : 'வந்தவர்கள் + தாமதமாக வந்தவர்கள்'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Attendance Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base md:text-lg">{language === 'en' ? 'Attendance Records' : 'வருகை பதிவுகள்'}</CardTitle>
          <CardDescription>
            {filteredStudents.length} {language === 'en' ? 'students' : 'மாணவர்கள்'} • {selectedDate}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{language === 'en' ? 'Student' : 'மாணவர்'}</TableHead>
                    <TableHead>{language === 'en' ? 'Grade' : 'தரம்'}</TableHead>
                    <TableHead>{language === 'en' ? 'Status' : 'நிலை'}</TableHead>
                    <TableHead>{language === 'en' ? 'Notes' : 'குறிப்புகள்'}</TableHead>
                    <TableHead className="text-right">{language === 'en' ? 'Actions' : 'செயல்கள்'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => {
                    const currentStatus = getAttendanceStatus(student.id);

                    return (
                      <TableRow key={student.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium text-sm">{`${student.firstName} ${student.lastName}`}</div>
                            <div className="text-xs text-muted-foreground">
                              {student.studentId}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">{language === 'en' ? 'Grade' : 'தரம்'} {student.grade}</Badge>
                        </TableCell>
                        <TableCell>
                          {currentStatus ? (
                            <Badge className={`text-xs ${getStatusColor(currentStatus)}`}>
                              {currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">{language === 'en' ? 'Not Marked' : 'குறிக்கப்படவில்லை'}</Badge>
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
                          >
                            {currentStatus ? (language === 'en' ? 'Edit' : 'திருத்து') : (language === 'en' ? 'Mark' : 'குறிக்கவும்')}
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
            <div className="text-center py-12">
              <div className="text-muted-foreground">
                <UserCheck className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">
                  {language === 'en' ? 'No students found' : 'மாணவர்கள் எவரும் கிடைக்கவில்லை'}
                </h3>
                <p className="text-sm">
                  {searchTerm || selectedGrade !== 'all'
                    ? (language === 'en' ? 'Try adjusting your search or filters' : 'உங்கள் தேடல் அல்லது வடிப்பான்களை சரிசெய்ய முயற்சிக்கவும்')
                    : (language === 'en' ? 'No students are enrolled in the selected grade' : 'தேர்ந்தெடுக்கப்பட்ட தரத்தில் மாணவர்கள் எவரும் பதிவு செய்யப்படவில்லை')
                  }
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mark Attendance Dialog */}
      <Dialog open={isMarkAttendanceOpen} onOpenChange={setIsMarkAttendanceOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{language === 'en' ? 'Mark Attendance' : 'வருகையை குறிக்கவும்'}</DialogTitle>
            <DialogDescription>
              {language === 'en' ? 'Mark attendance for' : 'வருகையை குறிக்கவும்'} {selectedStudent?.firstName} {selectedStudent?.lastName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="status">{language === 'en' ? 'Status' : 'நிலை'}</Label>
              <Select value={attendanceStatus} onValueChange={(value: any) => setAttendanceStatus(value)} disabled={isLoading}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="present">{language === 'en' ? 'Present' : 'வந்துள்ளார்'}</SelectItem>
                  <SelectItem value="absent">{language === 'en' ? 'Absent' : 'வரவில்லை'}</SelectItem>
                  <SelectItem value="late">{language === 'en' ? 'Late' : 'தாமதமாக வந்துள்ளார்'}</SelectItem>
                  <SelectItem value="excused">{language === 'en' ? 'Excused' : 'விடுப்பு'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">{language === 'en' ? 'Notes (Optional)' : 'குறிப்புகள் (விருப்பம்)'}</Label>
              <Input
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={language === 'en' ? 'Add any notes...' : 'ஏதேனும் குறிப்புகளை சேர்க்கவும்...'}
                disabled={isLoading}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMarkAttendanceOpen(false)} disabled={isLoading}>
              {language === 'en' ? 'Cancel' : 'ரத்து'}
            </Button>
            <Button onClick={handleMarkAttendance} disabled={isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              {language === 'en' ? 'Mark Attendance' : 'வருகையை குறிக்கவும்'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};