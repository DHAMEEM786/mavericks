import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { User, UserRole, Language } from '../types';
import { userService } from '../services/userService';
import { authService } from '../services/authService';

interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  user: User | null;
  role: UserRole;
  loading: boolean;
  login: (e: string, p: string) => Promise<FirebaseUser>;
  signUp: (e: string, p: string, n: string, r: UserRole) => Promise<FirebaseUser>;
  loginWithGoogle: (r?: UserRole) => Promise<FirebaseUser>;
  logout: () => Promise<void>;
  switchRole: (r: UserRole) => Promise<void>;
  updateSeniorMode: (enabled: boolean) => Promise<void>;
  updateLanguage: (lang: Language) => Promise<void>;
  updateUserProfile: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>('provider');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Clear legacy mock cache
    localStorage.removeItem("silverhands_all_products");
    localStorage.removeItem("silverhands_all_services");
    localStorage.removeItem("silverhands_all_orders");

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        let profile = await userService.getUserProfile(fbUser.uid);
        if (!profile) {
          profile = await userService.createUserProfile(fbUser.uid, {
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'SilverHands Member',
            email: fbUser.email || '',
            role: role,
            language: 'en',
            location: 'Salem, Tamil Nadu',
            photoURL: fbUser.photoURL || undefined,
            seniorMode: false,
          });
        }
        setUser(profile);
        setRole(profile.role);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const fbUser = await authService.login(email, pass);
      let profile = await userService.getUserProfile(fbUser.uid);
      if (profile) {
        setUser(profile);
        setRole(profile.role);
      }
      return fbUser;
    } catch (e) {
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, pass: string, name: string, r: UserRole) => {
    setLoading(true);
    try {
      const fbUser = await authService.signUp(email, pass, name, r);
      let profile = await userService.getUserProfile(fbUser.uid);
      if (profile) {
        setUser(profile);
        setRole(profile.role);
      }
      return fbUser;
    } catch (e) {
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async (r: UserRole = role) => {
    setLoading(true);
    try {
      const fbUser = await authService.loginWithGoogle(r);
      let profile = await userService.getUserProfile(fbUser.uid);
      if (profile) {
        setUser(profile);
        setRole(profile.role);
      }
      return fbUser;
    } catch (e) {
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await authService.logout().catch(() => {});
    setUser(null);
    setFirebaseUser(null);
  };

  const switchRole = async (newRole: UserRole) => {
    setRole(newRole);
    if (user) {
      setUser({ ...user, role: newRole });
      await userService.updateUserRole(user.uid, newRole).catch(() => {});
    }
  };

  const updateSeniorMode = async (enabled: boolean) => {
    if (user) {
      const updated = { ...user, seniorMode: enabled };
      setUser(updated);
      await userService.updateSeniorMode(user.uid, enabled).catch(() => {});
    }
  };

  const updateLanguage = async (lang: Language) => {
    if (user) {
      const updated = { ...user, language: lang };
      setUser(updated);
      await userService.updateLanguage(user.uid, lang).catch(() => {});
    }
  };

  const updateUserProfile = async (data: Partial<User>) => {
    if (user) {
      const updated = await userService.saveUserProfile(user.uid, data);
      setUser(updated);
    }
  };

  return (
    <AuthContext.Provider value={{
      firebaseUser,
      user,
      role,
      loading,
      login,
      signUp,
      loginWithGoogle,
      logout,
      switchRole,
      updateSeniorMode,
      updateLanguage,
      updateUserProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
