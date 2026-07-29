import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { User, AppConfiguration } from '../types';
import { toast } from 'react-toastify';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  storageMode: 'JSON' | 'DATABASE';
  showStorageModal: boolean;
  setShowStorageModal: (show: boolean) => void;
  setStorageMode: (mode: 'JSON' | 'DATABASE') => void;
  login: (credentials: any) => Promise<boolean>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateStorageMode: (mode: 'JSON' | 'DATABASE') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState<boolean>(true);
  const [storageMode, setStorageModeState] = useState<'JSON' | 'DATABASE'>('JSON');
  const [showStorageModal, setShowStorageModal] = useState<boolean>(false);

  useEffect(() => {
    if (token) {
      refreshUser();
      fetchConfig();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchConfig = async () => {
    try {
      const res = await api.get('/configuration');
      if (res.data && res.data.storageMode) {
        setStorageModeState(res.data.storageMode);
      }
    } catch (err) {
      console.error('Error fetching config:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    try {
      const res = await api.get('/me');
      setUser(res.data);
      localStorage.setItem('user', JSON.stringify(res.data));
    } catch (err) {
      console.error('Error refreshing user:', err);
    }
  };

  const login = async (credentials: any): Promise<boolean> => {
    try {
      const res = await api.post('/login', credentials);
      const { token: jwtToken, user: userData, shouldPromptStorageMode, storageMode: mode } = res.data;

      localStorage.setItem('token', jwtToken);
      localStorage.setItem('user', JSON.stringify(userData));

      setToken(jwtToken);
      setUser(userData);
      if (mode) setStorageModeState(mode);

      toast.success(`Welcome back, ${userData.name}!`);

      if (shouldPromptStorageMode) {
        setShowStorageModal(true);
      }

      return true;
    } catch (error: any) {
      const msg = error.response?.data?.error || 'Login failed. Please check your credentials.';
      toast.error(msg);
      return false;
    }
  };

  const logout = () => {
    api.post('/logout').catch(() => {});
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    toast.info('Logged out successfully');
  };

  const updateStorageMode = async (mode: 'JSON' | 'DATABASE') => {
    try {
      await api.put('/configuration', { storageMode: mode, promptedStorageModeOnLogin: true });
      setStorageModeState(mode);
      toast.success(`Storage mode updated to ${mode}`);
    } catch (error: any) {
      toast.error('Failed to update storage mode');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        loading,
        storageMode,
        showStorageModal,
        setShowStorageModal,
        setStorageMode: setStorageModeState,
        login,
        logout,
        refreshUser,
        updateStorageMode
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
