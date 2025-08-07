import React, { createContext, useContext, useState, useEffect } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { User } from '@/lib/types';
import { auth, db } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (userData: {
    email: string;
    password: string;
    name: string;
    role: User['role'];
    institution: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const rootDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        const role = rootDoc.data()?.id_type as User['role'] | undefined;
        if (role) {
          const detailsDoc = await getDoc(doc(db, 'users', firebaseUser.uid, role, firebaseUser.uid));
          if (detailsDoc.exists()) {
            setUser({ id: firebaseUser.uid, ...(detailsDoc.data() as Omit<User, 'id'>), role });
          }
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const rootDoc = await getDoc(doc(db, 'users', cred.user.uid));
      const role = rootDoc.data()?.id_type as User['role'] | undefined;
      if (role) {
        const detailsDoc = await getDoc(doc(db, 'users', cred.user.uid, role, cred.user.uid));
        if (detailsDoc.exists()) {
          setUser({ id: cred.user.uid, ...(detailsDoc.data() as Omit<User, 'id'>), role });
          return true;
        }
      }
      return false;
    } catch {
      return false;
    }
  };

  const signup = async (userData: {
    email: string;
    password: string;
    name: string;
    role: User['role'];
    institution: string;
  }): Promise<{ success: boolean; error?: string }> => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
      const profile: User = {
        id: cred.user.uid,
        name: userData.name,
        email: userData.email,
        role: userData.role,
        institution: userData.role === 'admin' ? undefined : userData.institution,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'users', cred.user.uid), { id_type: userData.role });
      await setDoc(doc(db, 'users', cred.user.uid, userData.role, cred.user.uid), profile);
      if (userData.role !== 'admin') {
        await setDoc(doc(db, 'institutes', userData.institution, 'users', cred.user.uid), profile);
      }
      setUser(profile);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};