import { collection, doc, onSnapshot, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

export interface Institution {
  id: string;
  name: string;
}

export const createInstitution = async (name: string) => {
  const ref = doc(collection(db, 'institutes'));
  await setDoc(ref, { name, createdAt: new Date().toISOString() });
  return ref.id;
};

export const listenInstitutions = (callback: (institutions: Institution[]) => void) => {
  const col = collection(db, 'institutes');
  return onSnapshot(col, (snapshot) => {
    const data = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
    callback(data as Institution[]);
  });
};

export const deleteInstitution = async (id: string) => {
  await deleteDoc(doc(db, 'institutes', id));
};
