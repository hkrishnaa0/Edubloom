import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { dataService } from '@/lib/dataService';
import { getStudents as getStudentsFs, getStudentById as getStudentByIdFs } from '@/lib/firestoreService';
import { useAuth } from '@/contexts/AuthContext';

interface StudentWithAttendance {
  student: any;
  records: any[];
}

export const MyAttendance: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<StudentWithAttendance[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const items: StudentWithAttendance[] = [];
      if (user.role === 'student') {
        const students = await getStudentsFs(user.institutionId);
        const student = students.find((s: any) => s.email === user.email);
        if (student) {
          items.push({ student, records: dataService.getStudentAttendance(student.id, undefined, undefined, user.institutionId) });
        }
      } else if (user.role === 'parent') {
        for (const id of user.childIds || []) {
          const student = await getStudentByIdFs(id);
          if (student) {
            items.push({ student, records: dataService.getStudentAttendance(id, undefined, undefined, user.institutionId) });
          }
        }
      }
      setData(items);
    };
    load();
  }, [user]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-success text-success-foreground';
      case 'absent':
        return 'bg-destructive text-destructive-foreground';
      case 'late':
        return 'bg-warning text-warning-foreground';
      case 'excused':
        return 'bg-secondary text-secondary-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h1 className="text-2xl font-bold">Attendance</h1>
      {data.length === 0 && (
        <p className="text-muted-foreground">No attendance records found.</p>
      )}
      {data.map(({ student, records }) => (
        <Card key={student.id} className="overflow-hidden">
          <CardHeader>
            <CardTitle>{student.firstName} {student.lastName}</CardTitle>
          </CardHeader>
          <CardContent>
            {records.length === 0 ? (
              <p className="text-muted-foreground">No records available.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell>{r.date}</TableCell>
                      <TableCell><Badge className={getStatusColor(r.status)}>{r.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default MyAttendance;
