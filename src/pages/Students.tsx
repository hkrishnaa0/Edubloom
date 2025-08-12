import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import type { AttendanceRecord, StudentBio } from '@/types';
import { addAttendanceRecord, createStudent, fetchAttendance, fetchMyChildren, fetchStudentsByInstitution, linkParentToStudent } from '@/services/firestore';
import { exportStudentsToExcel } from '@/utils/exportToExcel';

export default function Students() {
  const { profile } = useAuth();
  const [students, setStudents] = useState<StudentBio[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentBio | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [filterOnlyAttendance, setFilterOnlyAttendance] = useState(false);

  const canEdit = profile?.role === 'institute' || profile?.role === 'teacher';

  useEffect(() => {
    async function load() {
      if (!profile) return;
      if (profile.role === 'parent') {
        setStudents(await fetchMyChildren(profile.uid));
      } else if (profile.institutionId) {
        setStudents(await fetchStudentsByInstitution(profile.institutionId));
      }
    }
    load();
  }, [profile]);

  useEffect(() => {
    async function loadAttendance() {
      if (!selectedStudent) return;
      const recs = await fetchAttendance(selectedStudent.id);
      setAttendance(recs);
    }
    loadAttendance();
  }, [selectedStudent]);

  const displayStudents = useMemo(() => {
    if (!filterOnlyAttendance) return students;
    const ids = new Set(attendance.map(a => a.studentId));
    return students.filter(s => ids.has(s.id));
  }, [students, attendance, filterOnlyAttendance]);

  return (
    <div className="grid cols-2">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>Students</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            {(profile?.role !== 'parent') && (
              <button className="btn secondary" onClick={() => exportStudentsToExcel(students)}>Export Excel</button>
            )}
            {canEdit && profile?.institutionId && <NewStudentForm onCreate={async (s) => {
              const created = await createStudent({ ...s, institutionId: profile.institutionId!, status: 'active', parentIds: [] });
              setStudents(prev => [created, ...prev]);
            }} />}
          </div>
        </div>

        <div className="subtitle" style={{ marginTop: 4 }}>{students.length} records</div>

        <div style={{ overflowX: 'auto', marginTop: 12 }}>
          <table>
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Contact</th>
                <th>Parents</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {displayStudents.map(s => (
                <tr key={s.id} onClick={() => setSelectedStudent(s)} style={{ cursor: 'pointer' }}>
                  <td>{s.rollNo}</td>
                  <td>{s.name}</td>
                  <td>{s.contact?.phone ?? '-'}</td>
                  <td>{s.parentIds.length}</td>
                  <td><span className="chip">{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>Details</h3>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={filterOnlyAttendance} onChange={e => setFilterOnlyAttendance(e.target.checked)} />
            <span className="subtitle">Show attendance only</span>
          </label>
        </div>

        {!selectedStudent && <div className="subtitle">Select a student to view details</div>}

        {selectedStudent && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: 0 }}>{selectedStudent.name}</h2>
                <div className="subtitle">Roll No: {selectedStudent.rollNo}</div>
              </div>
              {canEdit && <RecordAttendance studentId={selectedStudent.id} onSaved={(r) => setAttendance(prev => [r, ...prev])} />}
            </div>
            <div style={{ marginTop: 16 }}>
              <div className="subtitle">Medical History</div>
              <p>{selectedStudent.medicalHistory ?? '—'}</p>
            </div>
            {canEdit && <LinkParent studentId={selectedStudent.id} onLinked={(pid) => setSelectedStudent({ ...selectedStudent, parentIds: [...selectedStudent.parentIds, pid] })} />}

            <div style={{ marginTop: 16 }}>
              <h4>Attendance</h4>
              {attendance.length === 0 && <div className="subtitle">No records</div>}
              <ul>
                {attendance.map(a => (
                  <li key={a.id ?? a.date}>{new Date(a.date).toLocaleDateString()} — {a.present ? 'Present' : 'Absent'} {a.notes && `· ${a.notes}`}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function NewStudentForm({ onCreate }: { onCreate: (s: Omit<StudentBio, 'id' | 'parentIds' | 'status'> & { status?: StudentBio['status'], parentIds?: string[] }) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [phone, setPhone] = useState('');
  return (
    <>
      <button className="btn" onClick={() => setOpen(true)}>+ New</button>
      {open && (
        <div className="card" style={{ position: 'absolute', right: 16, zIndex: 10, width: 360 }}>
          <h4 style={{ marginTop: 0 }}>Create Student</h4>
          <div style={{ display: 'grid', gap: 8 }}>
            <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
            <input placeholder="Roll No" value={rollNo} onChange={e => setRollNo(e.target.value)} />
            <input placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn ghost" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn" onClick={async () => {
                await onCreate({ name, rollNo, contact: { phone }, institutionId: '' });
                setOpen(false);
                setName(''); setRollNo(''); setPhone('');
              }}>Create</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function RecordAttendance({ studentId, onSaved }: { studentId: string; onSaved: (r: AttendanceRecord) => void }) {
  const [saving, setSaving] = useState(false);
  const [present, setPresent] = useState(true);
  const [notes, setNotes] = useState('');
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <select value={present ? 'present' : 'absent'} onChange={e => setPresent(e.target.value === 'present')}>
        <option value="present">Present</option>
        <option value="absent">Absent</option>
      </select>
      <input placeholder="Notes" value={notes} onChange={e => setNotes(e.target.value)} />
      <button className="btn" disabled={saving} onClick={async () => {
        setSaving(true);
        const rec = await addAttendanceRecord(studentId, { date: new Date().toISOString(), present, notes });
        onSaved(rec);
        setNotes('');
        setSaving(false);
      }}>Save</button>
    </div>
  );
}

function LinkParent({ studentId, onLinked }: { studentId: string; onLinked: (parentId: string) => void }) {
  const [parentId, setParentId] = useState('');
  const [linking, setLinking] = useState(false);
  return (
    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
      <input placeholder="Parent user ID" value={parentId} onChange={e => setParentId(e.target.value)} />
      <button className="btn secondary" disabled={linking} onClick={async () => {
        setLinking(true);
        await linkParentToStudent(studentId, parentId);
        onLinked(parentId);
        setParentId('');
        setLinking(false);
      }}>Link Parent</button>
    </div>
  );
}

