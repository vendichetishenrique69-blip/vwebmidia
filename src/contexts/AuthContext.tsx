import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { login, verifyOTP, verifyToken, getAdminInfo, logout as apiLogout } from '@/lib/apiClient';
import { toast } from 'sonner';

interface Admin {
  id: string;
  username: string;
  email: string;
  twoFactorEnabled: boolean;
  createdAt: string;
  lastLogin?: string;
}

interface AuthContextType {
  admin: Admin | null;
  token: string | null;
  requiresOTP: boolean;
  tempToken: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  verifyOTP: (code: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('adminToken'));
  const [requiresOTP, setRequiresOTP] = useState(false);
  const [tempToken, setTempToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Verificar autenticação ao iniciar
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const savedToken = localStorage.getItem('adminToken');
      if (savedToken) {
        const result = await verifyToken(savedToken);
        if (result.valid) {
          setToken(savedToken);
          const adminInfo = await getAdminInfo(savedToken);
          if (adminInfo.success) {
            setAdmin(adminInfo.admin);
          }
        } else {
          localStorage.removeItem('adminToken');
          setToken(null);
        }
      }
    } catch (error) {
      console.error('Erro ao verificar autenticação:', error);
    } finally {
      setLoading(false);
    }
  };

  const doLogin = async (username: string, password: string) => {
    try {
      setLoading(true);
      const result = await login(username, password);

      if (!result.success) {
        toast.error(result.message || 'Erro ao fazer login');
        return false;
      }

      if (result.requiresOTP) {
        setRequiresOTP(true);
        setTempToken(result.tempToken);
        toast.info('Digite o código 2FA');
        return false; // Não faz login ainda
      }

      // Login sem 2FA
      localStorage.setItem('adminToken', result.token);
      setToken(result.token);
      const adminInfo = await getAdminInfo(result.token);
      if (adminInfo.success) {
        setAdmin(adminInfo.admin);
        toast.success('Bem-vindo ao painel admin!');
        return true;
      }

      return false;
    } catch (error) {
      toast.error('Erro ao fazer login');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const doVerifyOTP = async (code: string) => {
    try {
      setLoading(true);
      if (!tempToken) {
        toast.error('Sessão expirada');
        return false;
      }

      const result = await verifyOTP(tempToken, code);

      if (!result.success) {
        toast.error(result.message || 'Código 2FA inválido');
        return false;
      }

      localStorage.setItem('adminToken', result.token);
      setToken(result.token);
      setRequiresOTP(false);
      setTempToken(null);

      const adminInfo = await getAdminInfo(result.token);
      if (adminInfo.success) {
        setAdmin(adminInfo.admin);
        toast.success('Autenticação bem-sucedida!');
        return true;
      }

      return false;
    } catch (error) {
      toast.error('Erro ao verificar 2FA');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const doLogout = async () => {
    try {
      if (token) {
        await apiLogout(token);
      }
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      localStorage.removeItem('adminToken');
      setToken(null);
      setAdmin(null);
      setRequiresOTP(false);
      setTempToken(null);
      toast.success('Desconectado com sucesso');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        requiresOTP,
        tempToken,
        loading,
        isAuthenticated: !!token && !!admin,
        login: doLogin,
        verifyOTP: doVerifyOTP,
        logout: doLogout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
}
