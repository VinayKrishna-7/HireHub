import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/services';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hirehub_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener('hirehub:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('hirehub:unauthorized', handleUnauthorized);
  }, []);

  const saveSession = (authResponse) => {
    const userData = {
      userId: authResponse.userId,
      fullName: authResponse.fullName,
      email: authResponse.email,
      role: authResponse.role
    };
    localStorage.setItem('hirehub_token', authResponse.token);
    localStorage.setItem('hirehub_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    return saveSession(data);
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    return saveSession(data);
  };

  const logout = () => {
    localStorage.removeItem('hirehub_token');
    localStorage.removeItem('hirehub_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
