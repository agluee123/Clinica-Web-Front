import React, { createContext, useContext, useEffect, useState } from 'react';
import { UsuarioAutenticado } from '../types';
import { authService } from '../api/authService';

interface AuthContextType {
  user: UsuarioAutenticado | null;
  loading: boolean;
  login: (email: string, pass: string, rememberMe?: boolean) => Promise<boolean>;
  logout: () => Promise<void>;
  hasRole: (...roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => false,
  logout: async () => {},
  hasRole: () => false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UsuarioAutenticado | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const res = await authService.getCurrentUser();
      if (res.success && res.data) {
        setUser(res.data);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (email: string, pass: string, rememberMe = false): Promise<boolean> => {
    try {
      const res = await authService.login(email, pass, rememberMe);
      if (res.success && res.data) {
        setUser(res.data);
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      window.location.href = '/login';
    }
  };

  const hasRole = (...roles: string[]): boolean => {
    if (!user || !user.roles) return false;
    const normalizedUserRoles = user.roles.map((r) => (r === 'Admin' ? 'Administrador' : r));
    return roles.some(
      (role) =>
        user.roles.includes(role) ||
        normalizedUserRoles.includes(role) ||
        (role === 'Administrador' && user.roles.includes('Admin')) ||
        (role === 'Admin' && user.roles.includes('Administrador'))
    );
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
