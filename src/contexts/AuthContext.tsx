import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { Supervisor } from '../types';

interface AuthContextType {
  supervisor: Supervisor | null;
  loading: boolean;
  login: (pin: string) => Promise<void>;
  register: (pin: string, nome: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [supervisor, setSupervisor] = useState<Supervisor | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((supervisorData) => {
      setSupervisor(supervisorData);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (pin: string) => {
    try {
      const supervisorData = await authService.fazerLogin(pin);
      setSupervisor(supervisorData);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const register = async (pin: string, nome: string) => {
    try {
      const supervisorData = await authService.criarConta(pin, nome);
      setSupervisor(supervisorData);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const logout = async () => {
    try {
      await authService.fazerLogout();
      setSupervisor(null);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const value: AuthContextType = {
    supervisor,
    loading,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
