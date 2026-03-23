import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authStorage } from '../lib/supabase';
import { api } from '../lib/api';

interface User {
  _id: string;
  email: string;
  full_name: string;
  role: string;
  total_sales: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, full_name: string, role: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      const token = authStorage.getToken();
      const storedUser = authStorage.getUser();

      if (token && storedUser) {
        try {
          // Verify token is still valid by fetching current user
          const userData = await api.auth.me();
          setUser(userData);
          authStorage.setUser(userData);
        } catch (error) {
          // Token is invalid, clear auth
          authStorage.clear();
          setUser(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.auth.login(email, password);
    authStorage.setToken(response.token);
    authStorage.setUser(response.user);
    setUser(response.user);
  };

  const signup = async (email: string, password: string, full_name: string, role: string) => {
    const response = await api.auth.signup(email, password, full_name, role);
    authStorage.setToken(response.token);
    authStorage.setUser(response.user);
    setUser(response.user);
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch (error) {
      // Continue logout even if API call fails
    }
    authStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
