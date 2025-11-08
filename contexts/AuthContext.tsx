import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { User } from 'firebase/auth';
import authService from '../services/authService';
import userProfileService, { ProfileStatus } from '../services/userProfileService';
import { auth } from '../config/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  profileStatus: ProfileStatus | null;
  profileLoading: boolean;
  refreshProfileStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileStatus, setProfileStatus] = useState<ProfileStatus | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const fetchProfileStatus = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setProfileStatus(null);
      setProfileLoading(false);
      return;
    }

    setProfileLoading(true);
    try {
      const status = await userProfileService.getProfileStatus();
      setProfileStatus(status);
    } catch (error) {
      console.error('Failed to fetch profile status', error);
      setProfileStatus({ hasCompletedOnboarding: false });
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const refreshProfileStatus = useCallback(async () => {
    const currentUser = auth.currentUser;
    await fetchProfileStatus(currentUser);
  }, [fetchProfileStatus]);

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = authService.onAuthStateChanged(async (firebaseUser) => {
      if (!isMounted) return;
      setUser(firebaseUser);
      setLoading(false);
      await fetchProfileStatus(firebaseUser);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [fetchProfileStatus]);

  const value = {
    user,
    loading,
    profileStatus,
    profileLoading,
    refreshProfileStatus,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
