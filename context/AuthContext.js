import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiFetch } from '../config/api';

const STORAGE_KEYS = {
  user: 'ddl:user',
  token: 'ddl:token',
  onboarding: 'ddl:onboarding',
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function bootstrap() {
      const [storedUser, storedToken, storedOnboarding] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.user),
        AsyncStorage.getItem(STORAGE_KEYS.token),
        AsyncStorage.getItem(STORAGE_KEYS.onboarding),
      ]);

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }

      if (storedToken) {
        setToken(storedToken);
      }

      setHasSeenOnboarding(storedOnboarding === 'true');
      setIsReady(true);
    }

    bootstrap();
  }, []);

  const value = useMemo(() => ({
    user,
    token,
    isReady,
    isAuthenticated: Boolean(user && token),
    hasSeenOnboarding,
    completeOnboarding: async () => {
      setHasSeenOnboarding(true);
      await AsyncStorage.setItem(STORAGE_KEYS.onboarding, 'true');
    },
    signIn: async ({ email, password }) => {
      const response = await apiFetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to sign in');
      }

      setUser(data.user);
      setToken(data.token);

      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(data.user)),
        AsyncStorage.setItem(STORAGE_KEYS.token, data.token),
      ]);

      return data.user;
    },
    signUp: async ({ name, email, phone, password }) => {
      const response = await apiFetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to create account');
      }

      return data.user;
    },
    signOut: async () => {
      setUser(null);
      setToken(null);
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.user),
        AsyncStorage.removeItem(STORAGE_KEYS.token),
      ]);
    },
  }), [hasSeenOnboarding, isReady, token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}