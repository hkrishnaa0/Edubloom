import { db } from './firebase';
import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { Institution, Student, User } from './types';

/**
 * Create a new institution document. Only admins should call this.
 * Generates and returns a join code for teachers.
 */
export async function createInstitution(
  name: string,
  adminId: string,
  address?: string,
  contactInfo?: { phone?: string; email?: string },
  settings?: { theme?: 'light' | 'dark' | 'system'; language?: string },
): Promise<{ id: string; joinCode: string }>
{
  const joinCode = Math.random().toString(36).slice(2, 8).toUpperCase();
  const ref = await addDoc(collection(db, 'institutions'), {
    name,
    adminId,
    joinCode,
    address,
    contactInfo: contactInfo || {},
    settings: settings || {},
    createdAt: new Date().toISOString(),
  } as Omit<Institution, 'id'> & { adminId: string; joinCode: string; createdAt: string });
  return { id: ref.id, joinCode };
}

export async function getInstitutions(): Promise<Institution[]> {
  const snap = await getDocs(collection(db, 'institutions'));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Institution) }));
}

export async function getInstitution(id: string): Promise<Institution | null> {
  const ref = doc(db, 'institutions', id);
  const snap = await getDoc(ref);
  return snap.exists() ? ({ id: snap.id, ...(snap.data() as Institution) }) : null;
}

export async function updateInstitution(id: string, data: Partial<Institution>): Promise<void> {
  await updateDoc(doc(db, 'institutions', id), data);
}

/**
 * Join a teacher to an institution by join code.
 * Updates the teacher user document's institutionId.
 */
export async function joinInstitutionAsTeacher(
  uid: string,
  joinCode: string,
): Promise<string> {
  const q = query(
    collection(db, 'institutions'),
    where('joinCode', '==', joinCode),
  );
  const snap = await getDocs(q);
  if (snap.empty) {
    throw new Error('Invalid join code');
  }
  const institution = snap.docs[0];
  await updateDoc(doc(db, 'users', uid), {
    institutionId: institution.id,
    role: 'teacher',
  });
  return institution.id;
}

export interface ParentInput {
  id: string; // uid of the parent user document
  email: string;
  name: string;
  institutionId: string;
}

/**
 * Add a student document and ensure parent documents reference the child.
 * Creates parent documents if they do not exist and maintains the
 * cross-referencing parentIds/childIds arrays.
 */
export async function addStudentWithParents(
  student: Omit<Student, 'id'> & { userId: string; institutionId: string },
  parents: ParentInput[],
): Promise<string> {
  const parentIds = parents.map((p) => p.id);
  const studentRef = doc(collection(db, 'students'));
  await setDoc(studentRef, { ...student, parentIds });

  for (const parent of parents) {
    const parentRef = doc(db, 'users', parent.id);
    await setDoc(
      parentRef,
      {
        uid: parent.id,
        email: parent.email,
        name: parent.name,
        role: 'parent',
        institutionId: parent.institutionId,
      } satisfies User,
      { merge: true },
    );
    await updateDoc(parentRef, { childIds: arrayUnion(studentRef.id) });
  }
  return studentRef.id;
}
