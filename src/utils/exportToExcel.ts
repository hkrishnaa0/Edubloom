import * as XLSX from 'xlsx';
import type { StudentBio } from '@/types';

export function exportStudentsToExcel(students: StudentBio[]) {
  const rows = students.map(s => ({
    RollNo: s.rollNo,
    Name: s.name,
    Phone: s.contact?.phone ?? '',
    Email: s.contact?.email ?? '',
    Parents: s.parentIds.length,
    Status: s.status
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Students');
  XLSX.writeFile(wb, 'students.xlsx');
}

