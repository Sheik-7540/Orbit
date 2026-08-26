import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (email: string, password: string, displayName: string) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (displayName: string, email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = 'http://localhost:4000/api';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user info is in localStorage to persistent log-in session
    const storedUser = localStorage.getItem('orbit_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        // Refresh detail
        fetch(`${API_URL}/auth/me/${parsed.id}`)
          .then(res => {
            if (res.ok) return res.json();
            throw new Error('Unauthenticated');
          })
          .then(data => {
            setUser(data);
            localStorage.setItem('orbit_user', JSON.stringify(data));
          })
          .catch(() => {
            localStorage.removeItem('orbit_user');
            setUser(null);
          })
          .finally(() => setLoading(false));
      } catch (e) {
        setUser(null);
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Login failed');
    }
    setUser(data.user);
    localStorage.setItem('orbit_user', JSON.stringify(data.user));
    return data.user;
  };

  const register = async (email: string, password: string, displayName: string) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, displayName })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Registration failed');
    }
    setUser(data.user);
    localStorage.setItem('orbit_user', JSON.stringify(data.user));
    return data.user;
  };

  const logout = async () => {
    await fetch(`${API_URL}/auth/logout`, { method: 'POST' });
    setUser(null);
    localStorage.removeItem('orbit_user');
  };

  const updateProfile = async (displayName: string, email: string) => {
    if (!user) return;
    const res = await fetch(`${API_URL}/users/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, displayName, email })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to update profile');
    }
    setUser(data);
    localStorage.setItem('orbit_user', JSON.stringify(data));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
