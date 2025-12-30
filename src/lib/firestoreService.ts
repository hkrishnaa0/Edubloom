import { db } from './firebase';
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore';
import type {
  Institution,
  Student,
  User,
  ActivityDomain,
  ActivityBand,
  Skill,
  ActivityItem,
  ActivityLog,
  ActivityPlan,
  LessonPlan,
  StudentCategory,
  Feedback,
} from './types';
import { storage } from './firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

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
    // Satisfy Institution required fields
    admins: [adminId],
    teachers: [],
    status: 'active',
  } as Omit<Institution, 'id'> & { adminId: string; joinCode: string; createdAt: string });
  return { id: ref.id, joinCode };
}

// Realtime subscriptions and mutations for notifications
export interface NotificationDoc extends NotificationPayload { id: string }

export function subscribeToUserNotifications(
  userId: string,
  onChange: (items: NotificationDoc[]) => void,
  onlyUnread = false,
): () => void {
  const ref = collection(db, 'notifications');
  const constraints: any[] = [where('userId', '==', userId)];
  if (onlyUnread) constraints.push(where('read', '==', false));
  constraints.push(orderBy('createdAt', 'desc'));
  return onSnapshot(query(ref, ...constraints), (snap) => {
    const items: NotificationDoc[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
    onChange(items);
  });
}

export async function markNotificationRead(id: string): Promise<void> {
  await updateDoc(doc(db, 'notifications', id), { read: true });
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const snap = await getDocs(query(collection(db, 'notifications'), where('userId', '==', userId), where('read', '==', false)));
  await Promise.all(snap.docs.map((d) => updateDoc(d.ref, { read: true })));
}

/**
 * Feedback management (parents -> admins)
 */
export async function addFeedback(entry: Omit<Feedback, 'id'>): Promise<string> {
  // Firestore disallows undefined values
  const payload = Object.fromEntries(
    Object.entries(entry).filter(([, v]) => v !== undefined),
  ) as Omit<Feedback, 'id'>;
  const ref = await addDoc(collection(db, 'feedbacks'), payload as any);
  return ref.id;
}

export async function updateFeedback(id: string, updates: Partial<Feedback>): Promise<void> {
  const payload = Object.fromEntries(
    Object.entries(updates).filter(([, v]) => v !== undefined),
  ) as Partial<Feedback>;
  await updateDoc(doc(db, 'feedbacks', id), payload as any);
}

export async function getFeedbacks(
  institutionId?: string,
  opts?: { status?: Feedback['status'] | 'all'; category?: Feedback['category'] | 'all' }
): Promise<Feedback[]> {
  const refCol = collection(db, 'feedbacks');
  const constraints: any[] = [];
  if (institutionId) constraints.push(where('institutionId', '==', institutionId));
  if (opts?.status && opts.status !== 'all') constraints.push(where('status', '==', opts.status));
  if (opts?.category && opts.category !== 'all') constraints.push(where('category', '==', opts.category));
  const snap = await getDocs(constraints.length ? query(refCol, ...constraints) : refCol);
  const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Feedback, 'id'>) } as Feedback));
  // Sort client-side by createdAt desc to avoid index requirements
  return items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export function subscribeFeedbacks(
  institutionId: string | undefined,
  opts: { status?: Feedback['status'] | 'all'; category?: Feedback['category'] | 'all' } | undefined,
  onData: (items: Feedback[]) => void,
): () => void {
  const refCol = collection(db, 'feedbacks');
  const constraints: any[] = [];
  if (institutionId) constraints.push(where('institutionId', '==', institutionId));
  if (opts?.status && opts.status !== 'all') constraints.push(where('status', '==', opts.status));
  if (opts?.category && opts.category !== 'all') constraints.push(where('category', '==', opts.category));
  const qy = constraints.length ? query(refCol, ...constraints) : refCol;
  return onSnapshot(qy, (snap) => {
    const items = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Feedback, 'id'>) } as Feedback))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    onData(items);
  });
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
 * INSTITUTE APPROVAL FLOW - Complete Rewrite
 * 
 * Flow:
 * 1. Institute user signs up with role='institute', status='pending'
 * 2. abs-admin sees pending requests and can approve/reject
 * 3. On approval: create institution, assign user as admin, set status='active'
 * 4. On rejection: set status='denied', user cannot login
 */

export interface PendingInstituteUser { 
  id: string; 
  name: string; 
  email: string; 
  phone?: string;
  createdAt?: string;
  institutionName?: string; // Requested institution name
}

export interface InstituteApprovalRequest {
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  requestedInstitutionName: string;
  status: 'pending' | 'approved' | 'denied';
  createdAt: string;
  processedAt?: string;
  processedBy?: string; // abs-admin user id
  rejectionReason?: string;
}

/**
 * Get all pending institute approval requests
 */
export async function getPendingInstituteUsers(): Promise<PendingInstituteUser[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, 'users'),
        where('role', '==', 'institute'),
        where('status', '==', 'pending')
      )
    );
    
    return snap.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name || '',
        email: data.email || '',
        phone: data.phone,
        createdAt: data.createdAt,
        institutionName: data.requestedInstitutionName || ''
      };
    });
  } catch (error) {
    console.error('Error fetching pending institute users:', error);
    throw new Error('Failed to fetch pending institute users');
  }
}

/**
 * Approve institute user - creates institution and activates user
 */
export async function approveInstituteUser(
  userId: string, 
  institutionName: string,
  adminUserId: string
): Promise<{ institutionId: string; joinCode: string }> {
  try {
    // Validate inputs
    if (!userId || !institutionName || !adminUserId) {
      throw new Error('Missing required parameters for approval');
    }

    // Check if user exists and is pending
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (!userDoc.exists()) {
      throw new Error('User not found');
    }

    const userData = userDoc.data();
    if (userData.role !== 'institute' || userData.status !== 'pending') {
      throw new Error('User is not eligible for approval');
    }

    // Generate unique join code
    const joinCode = Math.random().toString(36).slice(2, 8).toUpperCase();
    
    // Create institution document
    const institutionData = {
      name: institutionName.trim(),
      admins: [userId], // User becomes admin of their institution
      teachers: [],
      status: 'active',
      joinCode,
      contactInfo: {
        email: userData.email,
        phone: userData.phone || ''
      },
      settings: {
        theme: 'system',
        language: 'en'
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: adminUserId
    };

    const institutionRef = await addDoc(collection(db, 'institutions'), institutionData);
    
    // Update user status and assign institution
    await updateDoc(doc(db, 'users', userId), {
      status: 'active',
      institutionId: institutionRef.id,
      approvedAt: new Date().toISOString(),
      approvedBy: adminUserId,
      updatedAt: new Date().toISOString()
    });

    // Create approval record for audit trail (filter out undefined values)
    const approvalRecord = {
      userId,
      userName: userData.name || '',
      userEmail: userData.email || '',
      requestedInstitutionName: institutionName,
      actualInstitutionName: institutionName,
      institutionId: institutionRef.id,
      status: 'approved' as const,
      createdAt: userData.createdAt || new Date().toISOString(),
      processedAt: new Date().toISOString(),
      processedBy: adminUserId
    };

    // Only add userPhone if it exists
    if (userData.phone) {
      (approvalRecord as any).userPhone = userData.phone;
    }

    await addDoc(collection(db, 'instituteApprovals'), approvalRecord);

    return {
      institutionId: institutionRef.id,
      joinCode
    };
  } catch (error) {
    console.error('Error approving institute user:', error);
    throw new Error(`Failed to approve institute user: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Reject institute user - sets status to denied
 */
export async function rejectInstituteUser(
  userId: string, 
  adminUserId: string, 
  reason?: string
): Promise<void> {
  try {
    // Validate inputs
    if (!userId || !adminUserId) {
      throw new Error('Missing required parameters for rejection');
    }

    // Check if user exists and is pending
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (!userDoc.exists()) {
      throw new Error('User not found');
    }

    const userData = userDoc.data();
    if (userData.role !== 'institute' || userData.status !== 'pending') {
      throw new Error('User is not eligible for rejection');
    }

    // Update user status to denied
    await updateDoc(doc(db, 'users', userId), {
      status: 'denied',
      rejectedAt: new Date().toISOString(),
      rejectedBy: adminUserId,
      rejectionReason: reason || 'No reason provided',
      updatedAt: new Date().toISOString()
    });

    // Create rejection record for audit trail (filter out undefined values)
    const rejectionRecord = {
      userId,
      userName: userData.name || '',
      userEmail: userData.email || '',
      requestedInstitutionName: userData.requestedInstitutionName || '',
      status: 'denied' as const,
      createdAt: userData.createdAt || new Date().toISOString(),
      processedAt: new Date().toISOString(),
      processedBy: adminUserId,
      rejectionReason: reason || 'No reason provided'
    };

    // Only add userPhone if it exists
    if (userData.phone) {
      (rejectionRecord as any).userPhone = userData.phone;
    }

    await addDoc(collection(db, 'instituteApprovals'), rejectionRecord);

  } catch (error) {
    console.error('Error rejecting institute user:', error);
    throw new Error(`Failed to reject institute user: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Get approval history for audit purposes
 */
export async function getInstituteApprovalHistory(): Promise<InstituteApprovalRequest[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, 'instituteApprovals'),
        orderBy('processedAt', 'desc')
      )
    );
    
    return snap.docs.map(doc => ({ ...doc.data() } as InstituteApprovalRequest));
  } catch (error) {
    console.error('Error fetching approval history:', error);
    return [];
  }
}

/**
 * Join a teacher to an institution by join code.
 * Updates the teacher user document's institutionId.
 */
// DEPRECATED: Teacher role removed. Kept for backward compatibility to only attach institutionId.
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
  } as Partial<User>);
  return institution.id;
}

export interface JoinRequest {
  teacherId: string;
  institutionId: string;
  status: 'pending' | 'approved' | 'denied';
  createdAt: string;
}

/**
 * Submit a teacher join request to an institution
 */
export async function requestJoinInstitution(
  teacherId: string,
  institutionId: string,
): Promise<void> {
  // Avoid duplicate pending requests
  const existing = await getDocs(
    query(
      collection(db, 'institutionJoinRequests'),
      where('teacherId', '==', teacherId),
      where('institutionId', '==', institutionId),
      where('status', '==', 'pending'),
    ),
  );
  if (!existing.empty) return;

  await addDoc(collection(db, 'institutionJoinRequests'), {
    teacherId,
    institutionId,
    status: 'pending',
    createdAt: new Date().toISOString(),
  } satisfies JoinRequest);
}

export interface JoinRequestWithId extends JoinRequest { id: string }

export async function getJoinRequestsForInstitution(
  institutionId: string,
): Promise<JoinRequestWithId[]> {
  const snap = await getDocs(
    query(
      collection(db, 'institutionJoinRequests'),
      where('institutionId', '==', institutionId),
      where('status', '==', 'pending'),
    ),
  );
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as JoinRequest) }));
}

/**
 * Fetch a pending join request for a given teacher, if any exists.
 * This helps the UI show status and avoid duplicate submissions.
 */
export async function getPendingJoinRequestForTeacher(
  teacherId: string,
): Promise<JoinRequestWithId | null> {
  const snap = await getDocs(
    query(
      collection(db, 'institutionJoinRequests'),
      where('teacherId', '==', teacherId),
      where('status', '==', 'pending'),
    ),
  );
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...(d.data() as JoinRequest) };
}

// User profile updates
export async function updateUserProfile(uid: string, data: Partial<User>): Promise<void> {
  await updateDoc(doc(db, 'users', uid), data as any)
}

// DEPRECATED: Teacher role removed. This will only set institutionId and status.
export async function approveJoinRequest(
  teacherId: string,
  institutionId: string,
): Promise<void> {
  // Update teacher user doc
  await updateDoc(doc(db, 'users', teacherId), {
    institutionId,
    status: 'active',
  } as Partial<User>);

  // Mark all pending requests for this teacher as approved and delete others
  const snap = await getDocs(
    query(
      collection(db, 'institutionJoinRequests'),
      where('teacherId', '==', teacherId),
      where('institutionId', '==', institutionId),
      where('status', '==', 'pending'),
    ),
  );
  await Promise.all(
    snap.docs.map(async (d) => updateDoc(doc(db, 'institutionJoinRequests', d.id), { status: 'approved' })),
  );
}

export async function denyJoinRequest(
  teacherId: string,
  institutionId: string,
): Promise<void> {
  const snap = await getDocs(
    query(
      collection(db, 'institutionJoinRequests'),
      where('teacherId', '==', teacherId),
      where('institutionId', '==', institutionId),
      where('status', '==', 'pending'),
    ),
  );
  await Promise.all(
    snap.docs.map(async (d) => updateDoc(doc(db, 'institutionJoinRequests', d.id), { status: 'denied' })),
  );
}

// NOTE: Teacher role removed; return institute users as stand-in for staff listing
export async function getTeachers(institutionId?: string): Promise<User[]> {
  const ref = collection(db, 'users');
  const constraints = [where('role', '==', 'institute')];
  if (institutionId) {
    constraints.push(where('institutionId', '==', institutionId));
  }
  const snap = await getDocs(query(ref, ...constraints));
  return snap.docs.map((d) => ({ uid: d.id, ...(d.data() as User) }));
}

export interface ParentInput {
  id: string; // uid of the parent user document
  email: string;
  name: string;
  institutionId: string;
  phone: string;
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

  // Create student doc referencing parentIds
  const studentRef = doc(collection(db, 'students'));
  await setDoc(studentRef, { ...student, parentIds });

  // Ensure each parent exists and references the child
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
        phone: parent.phone,
        status: 'active',
      } satisfies User,
      { merge: true },
    );
    await updateDoc(parentRef, { childIds: arrayUnion(studentRef.id) });
  }
  return studentRef.id;
}

/**
 * One-time migration: update legacy user roles to new roles
 * - admin -> abs-admin
 * - institute-admin -> institute
 * - student -> handled by strategy
 * Strategy options:
 *  - 'delete': remove student users
 *  - 'archive': move to archivedUsers collection and delete original
 *  - 'parent': convert to parent with empty childIds
 */
export async function migrateUserRoles(studentStrategy: 'delete' | 'archive' | 'parent' = 'delete'):
  Promise<{ updated: number; deleted: number; archived: number; convertedToParent: number }>
{
  const usersSnap = await getDocs(collection(db, 'users'));
  let updated = 0;
  let deleted = 0;
  let archived = 0;
  let convertedToParent = 0;

  await Promise.all(usersSnap.docs.map(async (d) => {
    const data = d.data() as any;
    const currentRole = data.role as string | undefined;
    if (!currentRole) return;

    // Map legacy admin to abs-admin
    if (currentRole === 'admin') {
      await updateDoc(d.ref, { role: 'abs-admin' as User['role'] });
      updated++;
      return;
    }

    // Map legacy institute-admin to institute
    if (currentRole === 'institute-admin') {
      await updateDoc(d.ref, { role: 'institute' as User['role'] });
      updated++;
      return;
    }

    // Handle student role
    if (currentRole === 'student') {
      if (studentStrategy === 'delete') {
        await deleteDoc(d.ref);
        deleted++;
        return;
      }
      if (studentStrategy === 'archive') {
        // Write to archivedUsers/{uid}
        await setDoc(doc(db, 'archivedUsers', d.id), { ...data, archivedAt: new Date().toISOString() });
        await deleteDoc(d.ref);
        archived++;
        return;
      }
      if (studentStrategy === 'parent') {
        const childIds = Array.isArray(data.childIds) ? data.childIds : [];
        await updateDoc(d.ref, { role: 'parent' as User['role'], childIds });
        convertedToParent++;
        return;
      }
    }
  }));

  return { updated, deleted, archived, convertedToParent };
}

/**
 * Student management
 */
export async function getStudents(institutionId?: string): Promise<Student[]> {
  const ref = collection(db, 'students');
  const q = institutionId ? query(ref, where('institutionId', '==', institutionId)) : ref;
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Student) }));
}

export async function getStudentById(id: string): Promise<Student | null> {
  const docRef = doc(db, 'students', id);
  const snap = await getDoc(docRef);
  return snap.exists() ? ({ id: snap.id, ...(snap.data() as Student) }) : null;
}

export async function addStudent(student: Partial<Student>): Promise<string> {
  const docRef = await addDoc(collection(db, 'students'), {
    ...student,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  return docRef.id;
}

export async function updateStudent(id: string, data: Partial<Student>): Promise<void> {
  await updateDoc(doc(db, 'students', id), {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteStudent(id: string): Promise<void> {
  await deleteDoc(doc(db, 'students', id));
}

/**
 * Events management
 */
export interface CalendarEvent { id: string; [key: string]: any }

export async function getEvents(institutionId?: string): Promise<CalendarEvent[]> {
  const ref = collection(db, 'events');
  const q = institutionId ? query(ref, where('institutionId', '==', institutionId)) : ref;
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as CalendarEvent));
}

export async function addEvent(eventData: any, institutionId: string): Promise<string> {
  const docRef = await addDoc(collection(db, 'events'), {
    ...eventData,
    institutionId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  return docRef.id;
}

export async function updateEvent(id: string, data: any): Promise<void> {
  await updateDoc(doc(db, 'events', id), {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteEvent(id: string): Promise<void> {
  await deleteDoc(doc(db, 'events', id));
}

/**
 * Notices management
 */
export interface Notice { id: string; [key: string]: any }

export async function getNotices(institutionId?: string): Promise<Notice[]> {
  const ref = collection(db, 'notices');
  const q = institutionId ? query(ref, where('institutionId', '==', institutionId)) : ref;
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Notice));
}

export async function addNotice(noticeData: any, institutionId: string): Promise<string> {
  const docRef = await addDoc(collection(db, 'notices'), {
    ...noticeData,
    institutionId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  return docRef.id;
}

export async function updateNotice(id: string, data: any): Promise<void> {
  await updateDoc(doc(db, 'notices', id), {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteNotice(id: string): Promise<void> {
  await deleteDoc(doc(db, 'notices', id));
}

/**
 * Notifications (basic): write per-parent notification docs when new content is created
 */
interface NotificationPayload {
  userId: string;
  title: string;
  body: string;
  type: 'notice' | 'activity_plan';
  refType: 'notice' | 'activity_plan';
  refId: string;
  institutionId: string;
  createdAt: string;
  read: boolean;
}

async function getParentUserIdsByInstitution(institutionId: string): Promise<string[]> {
  const snap = await getDocs(
    query(collection(db, 'users'), where('role', '==', 'parent'), where('institutionId', '==', institutionId))
  );
  return snap.docs.map((d) => d.id);
}

export async function notifyParentsOfNotice(
  institutionId: string,
  noticeId: string,
  title: string,
  body: string,
  priority?: string,
): Promise<number> {
  if (!institutionId) return 0;
  const parentIds = await getParentUserIdsByInstitution(institutionId);
  if (parentIds.length === 0) return 0;
  const now = new Date().toISOString();
  const items: NotificationPayload[] = parentIds.map((uid) => ({
    userId: uid,
    title,
    body: priority ? `${body}\n(${priority})` : body,
    type: 'notice',
    refType: 'notice',
    refId: noticeId,
    institutionId,
    createdAt: now,
    read: false,
  }));
  await Promise.all(items.map((it) => addDoc(collection(db, 'notifications'), it as any)));
  return items.length;
}

export async function notifyParentsOfActivityPlan(
  institutionId: string,
  planId: string,
  title: string,
  dateISO: string,
  categories?: string[],
): Promise<number> {
  if (!institutionId) return 0;
  const parentIds = await getParentUserIdsByInstitution(institutionId);
  if (parentIds.length === 0) return 0;
  const now = new Date().toISOString();
  const bodyLines = [dateISO, categories && categories.length ? `Categories: ${categories.join(', ')}` : '']
    .filter(Boolean)
    .join(' | ');
  const items: NotificationPayload[] = parentIds.map((uid) => ({
    userId: uid,
    title,
    body: bodyLines,
    type: 'activity_plan',
    refType: 'activity_plan',
    refId: planId,
    institutionId,
    createdAt: now,
    read: false,
  }));
  await Promise.all(items.map((it) => addDoc(collection(db, 'notifications'), it as any)));
  return items.length;
}

/**
 * Gallery management (scoped by institution)
 */
export interface GalleryDoc { id: string; [key: string]: any }

export async function getGalleryItems(
  institutionId?: string,
): Promise<GalleryDoc[]> {
  const ref = collection(db, 'gallery');
  const queries = [];

  if (institutionId) {
    queries.push(getDocs(query(ref, where('institutionId', '==', institutionId))));
  }

  // Global content is stored with isGlobal === true
  queries.push(getDocs(query(ref, where('isGlobal', '==', true))));

  const snaps = await Promise.all(queries);
  return snaps.flatMap((snap) =>
    snap.docs.map((d) => ({ id: d.id, ...d.data() } as GalleryDoc)),
  );
}

export async function addGalleryItem(
  item: any,
  institutionId?: string,
  isGlobal = false,
): Promise<string> {
  const docRef = await addDoc(collection(db, 'gallery'), {
    ...item,
    institutionId: isGlobal ? null : institutionId,
    isGlobal,
    uploadedAt: new Date().toISOString(),
  });
  return docRef.id;
}

export async function updateGalleryItem(id: string, data: any): Promise<void> {
  await updateDoc(doc(db, 'gallery', id), data);
}

export async function deleteGalleryItem(id: string): Promise<void> {
  await deleteDoc(doc(db, 'gallery', id));
}

/**
 * Activity-first data model APIs
 */

// Domains
export async function getActivityDomains(institutionId?: string): Promise<ActivityDomain[]> {
  const ref = collection(db, 'activityDomains');
  const q = institutionId ? query(ref, where('institutionId', '==', institutionId)) : ref;
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ActivityDomain) }));
}

export async function upsertActivityDomain(id: string | null, data: Omit<ActivityDomain, 'id'>): Promise<string> {
  if (id) {
    await setDoc(doc(db, 'activityDomains', id), data as any, { merge: true });
    return id;
  }
  const ref = await addDoc(collection(db, 'activityDomains'), data as any);
  return ref.id;
}

// Bands
export async function getActivityBands(institutionId?: string): Promise<ActivityBand[]> {
  const ref = collection(db, 'activityBands');
  const q = institutionId ? query(ref, where('institutionId', '==', institutionId)) : ref;
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ActivityBand) }));
}

export async function upsertActivityBand(id: string | null, data: Omit<ActivityBand, 'id'>): Promise<string> {
  if (id) {
    await setDoc(doc(db, 'activityBands', id), data as any, { merge: true });
    return id;
  }
  const ref = await addDoc(collection(db, 'activityBands'), data as any);
  return ref.id;
}

// Skills
export async function getSkills(institutionId?: string, domainId?: string, bandId?: string): Promise<Skill[]> {
  let refQ: any = collection(db, 'skills');
  const filters: any[] = [];
  if (institutionId) filters.push(where('institutionId', '==', institutionId));
  if (domainId) filters.push(where('domainId', '==', domainId));
  if (bandId) filters.push(where('bandId', '==', bandId));
  const q = filters.length ? query(refQ, ...filters) : refQ;
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Skill) }));
}

export async function upsertSkill(id: string | null, data: Omit<Skill, 'id'>): Promise<string> {
  if (id) {
    await setDoc(doc(db, 'skills', id), data as any, { merge: true });
    return id;
  }
  const ref = await addDoc(collection(db, 'skills'), data as any);
  return ref.id;
}

// Activities
export async function getActivities(institutionId?: string, domainId?: string): Promise<ActivityItem[]> {
  let refQ: any = collection(db, 'activities');
  const filters: any[] = [];
  if (institutionId) filters.push(where('institutionId', '==', institutionId));
  // Firestore cannot query array-contains-any with dynamic list easily; when domainId is provided, filter client-side after fetch
  const q = filters.length ? query(refQ, ...filters) : refQ;
  const snap = await getDocs(q);
  let items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as ActivityItem) }));
  if (domainId) items = items.filter((a) => Array.isArray(a.domainIds) && a.domainIds.includes(domainId));
  return items;
}

export async function upsertActivity(id: string | null, data: Omit<ActivityItem, 'id'>): Promise<string> {
  if (id) {
    await setDoc(doc(db, 'activities', id), data as any, { merge: true });
    return id;
  }
  const ref = await addDoc(collection(db, 'activities'), data as any);
  return ref.id;
}

// Activity Logs
export async function addActivityLog(entry: Omit<ActivityLog, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'activityLogs'), entry as any);
  return ref.id;
}

export async function getActivityLogsByStudent(studentId: string, limitCount = 50): Promise<ActivityLog[]> {
  const refQ = query(collection(db, 'activityLogs'), where('studentId', '==', studentId));
  const snap = await getDocs(refQ);
  // Client-side limit to keep simple and avoid extra import for orderBy
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as ActivityLog) }))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, limitCount);
}

// Activity Plans (rebranded Lesson Plans)
export async function getActivityPlans(
  institutionId?: string,
  teacherId?: string,
  date?: string,
): Promise<ActivityPlan[]> {
  let refQ: any = collection(db, 'activityPlans');
  const filters: any[] = [];
  if (institutionId) filters.push(where('institutionId', '==', institutionId));
  if (teacherId) filters.push(where('teacherId', '==', teacherId));
  if (date) filters.push(where('date', '==', date));
  const q = filters.length ? query(refQ, ...filters) : refQ;
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ActivityPlan) }));
}

export async function upsertActivityPlan(id: string | null, data: Omit<ActivityPlan, 'id'>): Promise<string> {
  // Remove undefined fields to satisfy Firestore's constraint (no undefined in writes)
  const payload = Object.fromEntries(
    Object.entries(data).filter(([, v]) => v !== undefined),
  ) as Omit<ActivityPlan, 'id'>;

  if (id) {
    await setDoc(doc(db, 'activityPlans', id), payload as any, { merge: true });
    return id;
  }
  const ref = await addDoc(collection(db, 'activityPlans'), payload as any);
  return ref.id;
}

export async function deleteActivityPlan(id: string): Promise<void> {
  await deleteDoc(doc(db, 'activityPlans', id));
}

// Lesson Plans Management
export async function getLessonPlans(institutionId: string): Promise<LessonPlan[]> {
  const q = query(
    collection(db, 'lessonPlans'),
    where('institutionId', '==', institutionId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LessonPlan));
}

export async function upsertLessonPlan(lessonPlan: Partial<LessonPlan>): Promise<string> {
  const now = new Date().toISOString();
  const payload = {
    ...lessonPlan,
    updatedAt: now,
    ...(lessonPlan.id ? {} : { createdAt: now })
  };

  if (lessonPlan.id) {
    await updateDoc(doc(db, 'lessonPlans', lessonPlan.id), payload);
    return lessonPlan.id;
  }
  const ref = await addDoc(collection(db, 'lessonPlans'), payload as any);
  return ref.id;
}

export async function deleteLessonPlan(id: string): Promise<void> {
  await deleteDoc(doc(db, 'lessonPlans', id));
}

// Migration helper: best-effort map LessonPlan -> ActivityPlan
export function mapLessonPlanToActivityPlan(lp: LessonPlan, teacherIdFallback?: string): Omit<ActivityPlan, 'id'> {
  const combinedNotes = [
    lp.objectives?.length ? `Objectives: ${lp.objectives.join('; ')}` : '',
    lp.materials?.length ? `Materials: ${lp.materials.join('; ')}` : '',
    lp.accommodations?.length ? `Accommodations: ${lp.accommodations.join('; ')}` : '',
    lp.assessment ? `Assessment: ${lp.assessment}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return {
    institutionId: lp.institutionId,
    title: lp.title,
    notes: combinedNotes || undefined,
    date: lp.date,
    activityIds: [], // cannot auto-map string activity titles to ids
    skillIds: [],
    categories: [],
    bandIds: undefined,
    domainIds: undefined,
    teacherId: lp.teacherId || teacherIdFallback || lp.createdBy,
    createdBy: lp.createdBy,
    createdAt: lp.createdAt,
    updatedAt: lp.updatedAt,
  };
}

// Student Categories Management
export async function getStudentCategories(institutionId: string): Promise<StudentCategory[]> {
  const institution = await getInstitution(institutionId);
  if (!institution || !institution.categories || institution.categories.length === 0) {
    return [
      {
        id: 'cat-1',
        displayName: 'Grade 9',
        order: 1,
        isActive: true,
        createdBy: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'cat-2',
        displayName: 'Grade 10',
        order: 2,
        isActive: true,
        createdBy: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'cat-3',
        displayName: 'Grade 11',
        order: 3,
        isActive: true,
        createdBy: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'cat-4',
        displayName: 'Grade 12',
        order: 4,
        isActive: true,
        createdBy: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ];
  }
  return institution.categories.filter(cat => cat.isActive).sort((a, b) => a.order - b.order);
}

export async function addStudentCategory(
  institutionId: string,
  categoryData: Omit<StudentCategory, 'id'>
): Promise<string> {
  const institutionDoc = await getDoc(doc(db, 'institutions', institutionId));
  if (!institutionDoc.exists()) throw new Error('Institution not found');
  
  const institution = institutionDoc.data();
  const categories = institution.categories || [];
  const maxOrder = categories.length > 0 ? Math.max(...categories.map((c: StudentCategory) => c.order)) : 0;
  const newCategory: StudentCategory = {
    id: `cat-${Date.now()}-${Math.random().toString(36).substring(7)}`,
    ...categoryData,
    order: maxOrder + 1,
  };
  
  const updatedCategories = [...categories, newCategory];
  await updateDoc(doc(db, 'institutions', institutionId), {
    categories: updatedCategories,
    updatedAt: new Date().toISOString()
  });
  
  return newCategory.id;
}

export async function updateStudentCategory(
  institutionId: string,
  categoryId: string,
  updates: Partial<Pick<StudentCategory, 'displayName' | 'order' | 'isActive'>> & { updatedAt: string }
): Promise<void> {
  const institutionDoc = await getDoc(doc(db, 'institutions', institutionId));
  if (!institutionDoc.exists()) throw new Error('Institution not found');
  
  const institution = institutionDoc.data();
  const categories: StudentCategory[] = institution.categories || [];
  const categoryIndex = categories.findIndex((c: StudentCategory) => c.id === categoryId);
  if (categoryIndex === -1) throw new Error('Category not found');
  
  const updatedCategories = [...categories];
  updatedCategories[categoryIndex] = {
    ...updatedCategories[categoryIndex],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  await updateDoc(doc(db, 'institutions', institutionId), {
    categories: updatedCategories,
    updatedAt: new Date().toISOString()
  });
}

export async function deleteStudentCategory(
  institutionId: string,
  categoryId: string
): Promise<void> {
  const institutionDoc = await getDoc(doc(db, 'institutions', institutionId));
  if (!institutionDoc.exists()) throw new Error('Institution not found');
  
  const institution = institutionDoc.data();
  const categories: StudentCategory[] = institution.categories || [];
  
  const updatedCategories = categories.map((cat: StudentCategory) => 
    cat.id === categoryId ? { ...cat, isActive: false, updatedAt: new Date().toISOString() } : cat
  );
  
  await updateDoc(doc(db, 'institutions', institutionId), {
    categories: updatedCategories,
    updatedAt: new Date().toISOString()
  });
}

/**
 * Get admin statistics for the admin dashboard
 */
export async function getAdminStats() {
  try {
    // Get all institutions
    const institutionsSnapshot = await getDocs(collection(db, 'institutions'));
    const institutions = institutionsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
    
    // Get all students across all institutions
    const studentsSnapshot = await getDocs(collection(db, 'students'));
    const students = studentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
    
    // Get global media count
    const globalMediaSnapshot = await getDocs(query(collection(db, 'media'), where('isGlobal', '==', true)));
    const globalMediaCount = globalMediaSnapshot.size;
    
    const totalInstitutions = institutions.length;
    const totalStudents = students.length;
    const activeInstitutions = institutions.filter((inst: any) => inst.status === 'active').length;
    const pendingInstitutions = institutions.filter((inst: any) => inst.status === 'pending').length;
    const averageStudentsPerInstitution = totalInstitutions > 0 ? totalStudents / totalInstitutions : 0;
    
    return {
      totalInstitutions,
      totalStudents,
      averageStudentsPerInstitution,
      activeInstitutions,
      pendingInstitutions,
      globalMediaCount,
    };
  } catch (error) {
    console.error('Error getting admin stats:', error);
    return {
      totalInstitutions: 0,
      totalStudents: 0,
      averageStudentsPerInstitution: 0,
      activeInstitutions: 0,
      pendingInstitutions: 0,
      globalMediaCount: 0,
    };
  }
}

/**
 * Upload global media that will be visible to all institutions
 */
export async function uploadGlobalMedia(file: File, uploaderId: string) {
  try {
    // Create a unique filename
    const timestamp = Date.now();
    const fileName = `${timestamp}_${file.name}`;
    const storageRef = ref(storage, `global-media/${fileName}`);
    
    // Upload file to storage
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    // Create media document in Firestore
    const mediaDoc = {
      fileName: file.name,
      originalName: file.name,
      url: downloadURL,
      storageKey: `global-media/${fileName}`, // Store the storage path for reference
      type: file.type.startsWith('image/') ? 'image' : 'video',
      size: file.size,
      uploaderId,
      uploaderName: 'Admin', // You might want to get actual admin name
      isGlobal: true,
      institutionId: null, // Global media has no specific institution
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await addDoc(collection(db, 'media'), mediaDoc);
    
    return { success: true, url: downloadURL };
  } catch (error) {
    console.error('Error uploading global media:', error);
    throw error;
  }
}

/**
 * Delete a media file from both Firebase Storage and Firestore
 */
export async function deleteMediaFile(mediaId: string, storageKey?: string): Promise<boolean> {
  try {
    // Delete from Firebase Storage if it's a global media file
    if (storageKey && storageKey.startsWith('global-media/')) {
      const storageRef = ref(storage, storageKey);
      await deleteObject(storageRef);
    }
    
    // Delete from Firestore media collection
    await deleteDoc(doc(db, 'media', mediaId));
    
    return true;
  } catch (error) {
    console.error('Error deleting media file:', error);
    return false;
  }
}

/**
 * Get media files with visibility rules
 * - Admin uploads are visible to all institutions (isGlobal: true)
 * - Institution/teacher uploads are only visible to their institution
 */
export async function getMediaFiles(institutionId?: string, includeGlobal: boolean = true) {
  try {
    const queries = [];
    
    // Always include global media (uploaded by admin)
    if (includeGlobal) {
      queries.push(query(collection(db, 'media'), where('isGlobal', '==', true)));
    }
    
    // Include institution-specific media if institutionId is provided
    if (institutionId) {
      queries.push(query(collection(db, 'media'), where('institutionId', '==', institutionId)));
    }
    
    const allMedia = [];
    for (const q of queries) {
      const snapshot = await getDocs(q);
      const media = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
      allMedia.push(...media);
    }
    
    // Remove duplicates and sort by creation date
    const uniqueMedia = allMedia.filter((media, index, self) => 
      index === self.findIndex(m => m.id === media.id)
    );
    
    return uniqueMedia.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch (error) {
    console.error('Error getting media files:', error);
    return [];
  }
}
