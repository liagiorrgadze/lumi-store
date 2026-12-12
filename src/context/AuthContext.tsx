import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, TOKEN_STORAGE_KEY, extractApiError } from '../lib/api';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: { firstName: string; lastName: string; email: string; password: string }) => Promise<User>;
  logout: () => void;
  updateProfile: (data: {
    firstName: string;
    lastName: string;
    phone: string;
    country: string;
    city: string;
    address: string;
  }) => Promise<User>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get<{ user: User }>('/auth/me');
      setUser(res.data.user);
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  const login = async (email: string, password: string): Promise<User> => {
    try {
      const res = await api.post<{ token: string; user: User }>('/auth/login', { email, password });
      localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
      setUser(res.data.user);
      return res.data.user;
    } catch (err) {
      throw new Error(extractApiError(err, 'Unable to sign in'));
    }
  };

  const register = async (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }): Promise<User> => {
    try {
      const res = await api.post<{ token: string; user: User }>('/auth/register', data);
      localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
      setUser(res.data.user);
      return res.data.user;
    } catch (err) {
      throw new Error(extractApiError(err, 'Unable to register account'));
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  };

  const updateProfile = async (data: {
    firstName: string;
    lastName: string;
    phone: string;
    country: string;
    city: string;
    address: string;
  }): Promise<User> => {
    try {
      const res = await api.put<{ user: User }>('/auth/profile', data);
      setUser(res.data.user);
      return res.data.user;
    } catch (err) {
      throw new Error(extractApiError(err, 'Unable to update profile'));
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
    try {
      await api.put('/auth/password', { currentPassword, newPassword });
    } catch (err) {
      throw new Error(extractApiError(err, 'Unable to update password'));
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
