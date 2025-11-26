'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@/lib/models/vehicle';

interface AuthContextType {
  user: User | null;
  token: string | null; // Mantenido por compatibilidad pero no se usa (backend usa sesiones HTTP)
  login: (user: User, token?: string) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored auth on mount
    const storedUser = localStorage.getItem('fleetguard_user');
    
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    
    setIsLoading(false);
  }, []);

  const login = (user: User, token?: string) => {
    setUser(user);
    setToken(token || null);
    localStorage.setItem('fleetguard_user', JSON.stringify(user));
    // No guardamos token porque el backend usa cookies de sesión HTTP
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('fleetguard_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}