import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  runTransaction
} from 'firebase/firestore';
import { db } from './firebase';
import type { AttendanceRecord, Institution, Notice, StudentBio, UserProfile } from '@/types';
import { auth } from './firebase';

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  return snap.exists() ? ({ uid, ...(snap.data() as any) }) : null;
}

export async function createAdminProfile(params: { uid: string; email?: string; displayName?: string }): Promise<UserProfile> {
  const { uid, email, displayName } = params;
  const ref = doc(db, 'users', uid);
  const data = {
    uid,
    email: email ?? '',
    displayName: displayName ?? '',
    role: 'admin',
    status: 'active',
    createdAt: Date.now()
  } as UserProfile;
  await setDoc(ref, data, { merge: true });
  return data;
}

export async function isAdminCreated(): Promise<boolean> {
  const metaRef = doc(db, 'meta', 'app');
  const snap = await getDoc(metaRef);
  const flag = (snap.exists() ? (snap.data() as any).adminCreated : undefined);
  if (typeof flag === 'boolean') return flag;
  // Fallback: check any user with role == 'admin'
  const q = query(collection(db, 'users'), where('role', '==', 'admin'), limit(1));
  const qs = await getDocs(q);
  return !qs.empty;
}

export async function ensureAdminSignupAllowed(providedSecret?: string): Promise<void> {
  const requiredSecret = import.meta.env.VITE_ADMIN_SIGNUP_SECRET as string | undefined;
  const metaRef = doc(db, 'meta', 'app');
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(metaRef);
    const data = snap.exists() ? (snap.data() as any) : {};
    if (data.adminCreated === true) {
      throw new Error('An admin account already exists.');
    }
    if (requiredSecret && providedSecret !== requiredSecret) {
      throw new Error('Invalid admin signup code.');
    }
    tx.set(metaRef, { ...(data || {}), adminCreated: true }, { merge: true });
  });
}

export async function fetchInstitutions(): Promise<Institution[]> {
  const q = query(collection(db, 'institutions'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
}

export async function createInstitution({ name, address, contactEmail }: { name: string; address?: string; contactEmail?: string; }): Promise<Institution> {
  const data = {
    name,
    address: address ?? '',
    contactEmail: contactEmail ?? '',
    status: 'pending',
    createdAt: Date.now(),
    createdBy: auth.currentUser?.uid ?? 'system'
  };
  const ref = await addDoc(collection(db, 'institutions'), data);
  return { id: ref.id, ...(data as any) };
}

export async function approveInstitution(id: string, approve: boolean): Promise<Institution> {
  const ref = doc(db, 'institutions', id);
  const upd = { status: approve ? 'approved' : 'rejected', approvedBy: auth.currentUser?.uid ?? 'system' } as any;
  await updateDoc(ref, upd);
  const snap = await getDoc(ref);
  return { id, ...(snap.data() as any) };
}

export async function fetchStudentsByInstitution(institutionId: string): Promise<StudentBio[]> {
  const q = query(collection(db, 'students'), where('institutionId', '==', institutionId), orderBy('name'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
}

export async function fetchMyChildren(parentUid: string): Promise<StudentBio[]> {
  const q = query(collection(db, 'students'), where('parentIds', 'array-contains', parentUid), orderBy('name'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
}

export async function createStudent(student: Omit<StudentBio, 'id'>): Promise<StudentBio> {
  const ref = await addDoc(collection(db, 'students'), student);
  return { id: ref.id, ...student };
}

export async function linkParentToStudent(studentId: string, parentId: string): Promise<void> {
  const ref = doc(db, 'students', studentId);
  const snap = await getDoc(ref);
  const data = snap.data() as any;
  const parentIds: string[] = Array.isArray(data.parentIds) ? data.parentIds : [];
  if (!parentIds.includes(parentId)) parentIds.push(parentId);
  await updateDoc(ref, { parentIds });
}

export async function addAttendanceRecord(studentId: string, partial: Omit<AttendanceRecord, 'studentId' | 'id' | 'recordedBy'>): Promise<AttendanceRecord> {
  const data = { ...partial, studentId, recordedBy: auth.currentUser?.uid ?? 'system' };
  const ref = await addDoc(collection(db, 'students', studentId, 'attendance'), data);
  return { id: ref.id, ...(data as any) };
}

export async function fetchAttendance(studentId: string): Promise<AttendanceRecord[]> {
  const q = query(collection(db, 'students', studentId, 'attendance'), orderBy('date', 'desc'), limit(100));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
}

export async function fetchNotices(institutionId: string, max?: number): Promise<Notice[]> {
  const qBase = query(collection(db, 'notices'), where('institutionId', '==', institutionId), orderBy('createdAt', 'desc'));
  const q = max ? query(qBase, limit(max)) : qBase;
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
}

export async function createNotice({ title, body }: { title: string; body: string; }): Promise<Notice> {
  const user = auth.currentUser!;
  const profileSnap = await getDoc(doc(db, 'users', user.uid));
  const profile = profileSnap.data() as any;
  const data = {
    institutionId: profile.institutionId,
    authorId: user.uid,
    authorRole: profile.role,
    title,
    body,
    createdAt: Date.now()
  };
  const ref = await addDoc(collection(db, 'notices'), data);
  return { id: ref.id, ...(data as any) };
}
