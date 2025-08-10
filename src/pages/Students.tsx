import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { AttendanceRecord, StudentBio } from '@/types';
import {
  addAttendanceRecord,
  createStudent,
  fetchAttendance,
  fetchMyChildren,
  fetchStudentsByInstitution,
  linkParentToStudent,
} from '@/services/firestore';
import { exportStudentsToExcel } from '@/utils/exportToExcel';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Students() {
  const { profile } = useAuth();
  const [students, setStudents] = useState<StudentBio[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentBio | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [filterOnlyAttendance, setFilterOnlyAttendance] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attendanceLoading, setAttendanceLoading] = useState(false);

  const canEdit = profile?.role === 'institute' || profile?.role === 'teacher';

  useEffect(() => {
    async function load() {
      if (!profile) return;
      setLoading(true);
      if (profile.role === 'parent') {
        setStudents(await fetchMyChildren(profile.uid));
      } else if (profile.institutionId) {
        setStudents(await fetchStudentsByInstitution(profile.institutionId));
      }
      setLoading(false);
    }
    load();
  }, [profile]);

  useEffect(() => {
    async function loadAttendance() {
      if (!selectedStudent) return;
      setAttendanceLoading(true);
      const recs = await fetchAttendance(selectedStudent.id);
      setAttendance(recs);
      setAttendanceLoading(false);
    }
    loadAttendance();
  }, [selectedStudent]);

  const displayStudents = useMemo(() => {
    if (!filterOnlyAttendance) return students;
    const ids = new Set(attendance.map(a => a.studentId));
    return students.filter(s => ids.has(s.id));
  }, [students, attendance, filterOnlyAttendance]);

  return (
    <div className="container mx-auto p-4 grid gap-4 md:grid-cols-2">
      <Card className="space-y-4">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Students</CardTitle>
          <div className="flex gap-2">
            {profile?.role !== 'parent' && (
              <Button variant="outline" size="sm" onClick={() => exportStudentsToExcel(students)}>
                Export Excel
              </Button>
            )}
            {canEdit && profile?.institutionId && (
              <NewStudentForm
                onCreate={async (s) => {
                  const created = await createStudent({
                    ...s,
                    institutionId: profile.institutionId!,
                    status: 'active',
                    parentIds: [],
                  });
                  setStudents(prev => [created, ...prev]);
                }}
              />
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">{students.length} records</div>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left">
                    <th className="p-2">Roll No</th>
                    <th className="p-2">Name</th>
                    <th className="p-2">Contact</th>
                    <th className="p-2">Parents</th>
                    <th className="p-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {displayStudents.map(s => (
                    <tr
                      key={s.id}
                      onClick={() => setSelectedStudent(s)}
                      className="cursor-pointer hover:bg-muted"
                    >
                      <td className="p-2">{s.rollNo}</td>
                      <td className="p-2">{s.name}</td>
                      <td className="p-2">{s.contact?.phone ?? '-'}</td>
                      <td className="p-2">{s.parentIds.length}</td>
                      <td className="p-2"><span className="px-2 py-1 rounded bg-muted text-xs">{s.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="space-y-4">
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Details</CardTitle>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={filterOnlyAttendance}
              onChange={e => setFilterOnlyAttendance(e.target.checked)}
            />
            Show attendance only
          </label>
        </CardHeader>
        <CardContent>
          {!selectedStudent && (
            <div className="text-sm text-muted-foreground">Select a student to view details</div>
          )}

          {selectedStudent && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">{selectedStudent.name}</h2>
                  <div className="text-sm text-muted-foreground">Roll No: {selectedStudent.rollNo}</div>
                </div>
                {canEdit && (
                  <RecordAttendance
                    studentId={selectedStudent.id}
                    onSaved={(r) => setAttendance(prev => [r, ...prev])}
                  />
                )}
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">Medical History</div>
                <p className="text-sm">{selectedStudent.medicalHistory ?? '—'}</p>
              </div>
              {canEdit && (
                <LinkParent
                  studentId={selectedStudent.id}
                  onLinked={(pid) =>
                    setSelectedStudent({ ...selectedStudent, parentIds: [...selectedStudent.parentIds, pid] })
                  }
                />
              )}
              <div>
                <h4 className="font-medium">Attendance</h4>
                {attendanceLoading ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : attendance.length === 0 ? (
                  <div className="text-sm text-muted-foreground">No records</div>
                ) : (
                  <ul className="text-sm list-disc pl-4">
                    {attendance.map(a => (
                      <li key={a.id ?? a.date}>
                        {new Date(a.date).toLocaleDateString()} — {a.present ? 'Present' : 'Absent'}
                        {a.notes && ` · ${a.notes}`}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function NewStudentForm({
  onCreate,
}: {
  onCreate: (
    s: Omit<StudentBio, 'id' | 'parentIds' | 'status'> & {
      status?: StudentBio['status'];
      parentIds?: string[];
    }
  ) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [phone, setPhone] = useState('');
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        + New
      </Button>
      {open && (
        <Card className="absolute right-4 z-10 w-80 p-4 space-y-3">
          <h4 className="text-base font-semibold">Create Student</h4>
          <div className="grid gap-2">
            <input
              className="border rounded px-2 py-1"
              placeholder="Name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <input
              className="border rounded px-2 py-1"
              placeholder="Roll No"
              value={rollNo}
              onChange={e => setRollNo(e.target.value)}
            />
            <input
              className="border rounded px-2 py-1"
              placeholder="Phone"
              value={phone}
              onChange={e => setPhone(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={async () => {
                  await onCreate({ name, rollNo, contact: { phone }, institutionId: '' });
                  setOpen(false);
                  setName('');
                  setRollNo('');
                  setPhone('');
                }}
              >
                Create
              </Button>
            </div>
          </div>
        </Card>
      )}
    </>
  );
}

function RecordAttendance({ studentId, onSaved }: { studentId: string; onSaved: (r: AttendanceRecord) => void }) {
  const [saving, setSaving] = useState(false);
  const [present, setPresent] = useState(true);
  const [notes, setNotes] = useState('');
  return (
    <div className="flex gap-2">
      <select
        className="border rounded px-2 py-1 text-sm"
        value={present ? 'present' : 'absent'}
        onChange={e => setPresent(e.target.value === 'present')}
      >
        <option value="present">Present</option>
        <option value="absent">Absent</option>
      </select>
      <input
        className="border rounded px-2 py-1 text-sm"
        placeholder="Notes"
        value={notes}
        onChange={e => setNotes(e.target.value)}
      />
      <Button
        size="sm"
        disabled={saving}
        onClick={async () => {
          setSaving(true);
          const rec = await addAttendanceRecord(studentId, {
            date: new Date().toISOString(),
            present,
            notes,
          });
          onSaved(rec);
          setNotes('');
          setSaving(false);
        }}
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
      </Button>
    </div>
  );
}

function LinkParent({ studentId, onLinked }: { studentId: string; onLinked: (parentId: string) => void }) {
  const [parentId, setParentId] = useState('');
  const [linking, setLinking] = useState(false);
  return (
    <div className="flex gap-2 mt-2">
      <input
        className="border rounded px-2 py-1 text-sm"
        placeholder="Parent user ID"
        value={parentId}
        onChange={e => setParentId(e.target.value)}
      />
      <Button
        variant="secondary"
        size="sm"
        disabled={linking}
        onClick={async () => {
          setLinking(true);
          await linkParentToStudent(studentId, parentId);
          onLinked(parentId);
          setParentId('');
          setLinking(false);
        }}
      >
        {linking ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Link Parent'}
      </Button>
    </div>
  );
}
