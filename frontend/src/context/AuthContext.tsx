import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('auth_user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const signUp = async (name: string, email: string, password: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const error = await res.json();
        return { success: false, error: error.detail || 'Could not create account.' };
      }

      const data = await res.json();
      const newUser: User = {
        id: data.id || email,
        name: data.name || name,
        email: data.email || email,
      };
      localStorage.setItem('auth_user', JSON.stringify(newUser));
      setUser(newUser);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach the server.' };
    }
  };

  const signIn = async (email: string, password: string) => {
    const form = new URLSearchParams();
    form.append('username', email);
    form.append('password', password);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
      });

      if (!res.ok) {
        const error = await res.json();
        return { success: false, error: error.detail || 'Invalid credentials' };
      }

      const data = await res.json();
      localStorage.setItem('clerk_token', data.access_token);
      const loggedIn: User = {
        id: email,
        name: data.name || email,
        email,
      };
      localStorage.setItem('auth_user', JSON.stringify(loggedIn));
      setUser(loggedIn);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach the server.' };
    }
  };

  const signOut = () => {
    localStorage.removeItem('auth_user');
    localStorage.removeItem('clerk_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
