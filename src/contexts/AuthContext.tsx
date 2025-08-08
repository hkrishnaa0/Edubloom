import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { authService } from '@/lib/auth';

export interface User {
  uid: string;
  email: string | null;
  name: string;
  role: 'admin' | 'teacher' | 'student' | 'parent' | 'institute-admin';
  institutionId: string;
  childIds?: string[];
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (userData: {
    email: string;
    password: string;
    name: string;
    role: User['role'];
    institutionId?: string;
    institutionName?: string;
    childIds?: string[];
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  loading: boolean;
  reloadUser: () => Promise<void>;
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
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        const data = userDoc.data();
        if (data) {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: data.name,
            role: data.role,
            institutionId: data.institutionId,
            childIds: data.childIds || [],
          });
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
      await signInWithEmailAndPassword(auth, email, password);
      authService.login(email, password);
      return true;
    } catch (error) {
      return !!authService.login(email, password);
    }
  };

  const signup = async (userData: {
    email: string;
    password: string;
    name: string;
    role: User['role'];
    institutionId?: string;
    institutionName?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    try {
      if (userData.role === 'admin') {
        throw new Error('Admin signups are not allowed');
      }
      const cred = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
      await setDoc(doc(db, 'users', cred.user.uid), {
        name: userData.name,
        role: userData.role,
        institutionId: userData.institutionId || '',
        email: userData.email,
        childIds: userData.childIds || [],
      });
      const result = authService.signup(userData);
      return { success: result.success, error: result.error };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const reloadUser = async () => {
    const firebaseUser = auth.currentUser;
    if (firebaseUser) {
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      const data = userDoc.data();
      if (data) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: data.name,
          role: data.role,
          institutionId: data.institutionId,
          childIds: data.childIds || [],
        });
      }
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    loading,
    reloadUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};