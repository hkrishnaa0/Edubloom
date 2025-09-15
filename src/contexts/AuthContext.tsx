import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

export interface User {
  uid: string;
  email: string | null;
  name: string;
  role: 'abs-admin' | 'institute' | 'parent';
  institutionId: string;
  childIds?: string[];
  status?: 'active' | 'pending';
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; error?: string; role?: User['role'] }>;
  parentLogin: (
    studentId: string,
    phone: string,
  ) => Promise<{ success: boolean; error?: string }>;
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
  setDevRole: (role: User['role']) => void;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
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
  const BYPASS_AUTH = (import.meta as any).env?.VITE_DEV_BYPASS_AUTH === 'true';
  const ALLOW_ADMIN_AUTH = (import.meta as any).env?.VITE_ALLOW_ADMIN_AUTH === 'true';

  useEffect(() => {
    if (BYPASS_AUTH) {
      // Dev bypass: set a default mock user and skip Firebase
      setUser({
        uid: 'dev-user',
        email: 'dev@example.com',
        name: 'Dev User',
        role: 'abs-admin',
        institutionId: 'grd',
        childIds: [],
        status: 'active',
        phone: '0000000000',
      });
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          const data = userDoc.data();
          if (data) {
            // Check if user is denied - force logout
            if (data.status === 'denied') {
              await signOut(auth);
              setUser(null);
              setLoading(false);
              return;
            }

            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              name: data.name,
              role: data.role,
              institutionId: data.institutionId,
              childIds: data.childIds || [],
              status: data.status || 'active',
              phone: data.phone,
            });
          } else {
            // User document doesn't exist, sign out
            await signOut(auth);
            setUser(null);
          }
        } catch (error) {
          console.error('Error loading user data:', error);
          await signOut(auth);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [BYPASS_AUTH]);

  const login = async (
    email: string,
    password: string,
  ): Promise<{ success: boolean; error?: string; role?: User['role'] }> => {
    if (BYPASS_AUTH) {
      // Dev bypass: pretend login succeeded and keep mock user
      return { success: true, role: user?.role };
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      // Eagerly load user profile to avoid UI flash while waiting for onAuthStateChanged
      const userDoc = await getDoc(doc(db, 'users', cred.user.uid));
      const data = userDoc.data();
      
      if (data) {
        // Check user status
        if (data.status === 'denied') {
          await signOut(auth);
          return { 
            success: false, 
            error: 'Your account has been denied. Please contact support.' 
          };
        }

        if (data.status === 'pending' && data.role === 'institute') {
          // Allow login for pending institute users - they'll see pending approval page
          setUser({
            uid: cred.user.uid,
            email: cred.user.email,
            name: data.name,
            role: data.role,
            institutionId: data.institutionId,
            childIds: data.childIds || [],
            status: data.status,
            phone: data.phone,
          });
          return { success: true, role: data.role };
        }

        // Normal active user login
        setUser({
          uid: cred.user.uid,
          email: cred.user.email,
          name: data.name,
          role: data.role,
          institutionId: data.institutionId,
          childIds: data.childIds || [],
          status: data.status || 'active',
          phone: data.phone,
        });
        return { success: true, role: data.role };
      }
      
      // No user data found
      await signOut(auth);
      return { success: false, error: 'User account not found' };
      
    } catch (error: any) {
      let message = 'Invalid email or password';
      if (error?.code === 'auth/invalid-email') {
        message = 'Invalid email address';
      } else if (error?.code === 'auth/user-not-found') {
        message = 'No account found with this email';
      } else if (error?.code === 'auth/wrong-password') {
        message = 'Incorrect password';
      } else if (error?.code === 'auth/too-many-requests') {
        message = 'Too many failed attempts. Please try again later';
      }
      return { success: false, error: message };
    }
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    if (BYPASS_AUTH) {
      // Dev bypass: pretend the email was sent
      return { success: true };
    }
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (error: any) {
      let message = 'Failed to send password reset email';
      if (error?.code === 'auth/invalid-email') message = 'Invalid email address';
      if (error?.code === 'auth/user-not-found') message = 'No user found with this email';
      return { success: false, error: message };
    }
  };

  const parentLogin = async (
    studentId: string,
    parentPhone: string,
  ): Promise<{ success: boolean; error?: string }> => {
    if (BYPASS_AUTH) {
      setUser({
        uid: 'dev-parent',
        email: null,
        name: 'Dev Parent',
        role: 'parent',
        institutionId: 'grd',
        childIds: ['dev-student'],
        phone: parentPhone,
        status: 'active',
      });
      return { success: true };
    }
    try {
      const studentSnap = await getDocs(
        query(collection(db, 'students'), where('studentId', '==', studentId)),
      );
      if (studentSnap.empty) {
        return { success: false, error: 'Invalid student ID or phone number' };
      }
      const studentDocRef = studentSnap.docs[0];
      const s = studentDocRef.data() as any;

      // Normalize phones for a lenient match (digits only)
      const norm = (v?: string) => (v || '').replace(/\D/g, '');
      const provided = norm(parentPhone);
      const candidatePhones = [
        norm(s?.parentPhone),
        norm(s?.parent_phone),
        norm(s?.parentMobile),
        norm(s?.contactInfo?.emergencyContact?.phone),
        norm(s?.contactInfo?.phone),
      ].filter(Boolean);

      if (!provided || candidatePhones.length === 0 || !candidatePhones.includes(provided)) {
        return { success: false, error: 'Invalid student ID or phone number' };
      }

      const displayName = s?.firstName || s?.lastName ? `Parent of ${s?.firstName || ''} ${s?.lastName || ''}`.trim() : 'Parent';

      setUser({
        uid: `local-parent-${studentDocRef.id}-${provided}`,
        email: null,
        name: displayName,
        role: 'parent',
        institutionId: s?.institutionId || '',
        childIds: [studentDocRef.id],
        phone: parentPhone,
        status: 'active',
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Invalid student ID or phone number' };
    }
  };

  const signup = async (userData: {
    email: string;
    password: string;
    name: string;
    role: User['role'];
    institutionId?: string;
    institutionName?: string;
    phone?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    if (BYPASS_AUTH) {
      // Dev bypass: allow signup flow but keep mock user
      return { success: true };
    }
    try {
      if (userData.role === 'abs-admin' && !ALLOW_ADMIN_AUTH) {
        throw new Error('Admin signups are not allowed');
      }
      
      const cred = await createUserWithEmailAndPassword(auth, userData.email, userData.password);

      let resolvedInstitutionId = userData.institutionId || '';
      let status: 'active' | 'pending' = 'active';

      // Institute signup: set pending without institution; abs-admin will create/assign institution
      if (userData.role === 'institute') {
        status = 'pending';
        resolvedInstitutionId = ''; // No institution assigned until approved
        
        // Institution name is now required for new signups
        if (!userData.institutionName?.trim()) {
          throw new Error('Institution name is required for institute signup');
        }
      }

      const payload: any = {
        uid: cred.user.uid,
        name: userData.name.trim(),
        role: userData.role,
        institutionId: resolvedInstitutionId,
        email: userData.email.toLowerCase(),
        status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Add phone if provided
      if (userData.phone?.trim()) {
        payload.phone = userData.phone.trim();
      }

      // Add requested institution name for institute users
      if (userData.role === 'institute' && userData.institutionName) {
        payload.requestedInstitutionName = userData.institutionName.trim();
      }

      // Add childIds for parent users
      if (userData.role === 'parent') {
        payload.childIds = [];
      }

      await setDoc(doc(db, 'users', cred.user.uid), payload);

      return { success: true };
    } catch (error: any) {
      console.error('Signup error:', error);
      return { 
        success: false, 
        error: error.message || 'Failed to create account' 
      };
    }
  };

  const logout = async () => {
    if (BYPASS_AUTH) {
      // Dev bypass: reset mock user instead of signing out
      setUser({
        uid: 'dev-user',
        email: 'dev@example.com',
        name: 'Dev User',
        role: 'abs-admin',
        institutionId: 'grd',
        childIds: [],
        status: 'active',
        phone: '0000000000',
      });
      return;
    }
    await signOut(auth);
    setUser(null);
  };

  const reloadUser = async () => {
    if (BYPASS_AUTH) return;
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
          status: data.status || 'active',
          phone: data.phone,
        });
      }
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    parentLogin,
    signup,
    logout,
    loading,
    reloadUser,
    resetPassword,
    setDevRole: (role: User['role']) => {
      if (!BYPASS_AUTH) return;
      const roleName: Record<User['role'], string> = {
        'abs-admin': 'Dev Admin',
        'institute': 'Dev Institute',
        'parent': 'Dev Parent',
      };
      setUser({
        uid: `dev-${role}`,
        email: `dev+${role}@example.com`,
        name: roleName[role],
        role,
        institutionId: role === 'institute' ? '' : 'grd',
        childIds: [],
        status: role === 'institute' ? 'pending' : 'active',
        phone: '0000000000',
      });
    }
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
