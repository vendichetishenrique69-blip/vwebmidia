import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userRole: 'admin' | 'user' | null;
  loading: boolean;
  isAuthenticated: boolean;
  signUpWithEmail: (email: string, password: string, name: string) => Promise<boolean>;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  signInWithOAuth: (provider: 'google' | 'github') => Promise<void>;
  signOut: () => Promise<void>;
  updateUserProfile: (name: string, avatarUrl?: string) => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRole, setUserRole] = useState<'admin' | 'user' | null>(null);
  const [loading, setLoading] = useState(true);

  // Verificar sessão ao montar
  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const checkSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        
        if (data?.session) {
          setSession(data.session);
          setUser(data.session.user);
          
          const isAdmin = await checkIfAdmin(data.session.user.id);
          setUserRole(isAdmin ? 'admin' : 'user');
        }
      } catch (error) {
        console.error('Erro ao verificar sessão:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session);
      setUser(session?.user || null);
      
      if (session?.user) {
        const isAdmin = await checkIfAdmin(session.user.id);
        setUserRole(isAdmin ? 'admin' : 'user');
      } else {
        setUserRole(null);
      }
    });

    return () => subscription?.unsubscribe();
  }, []);

  const checkIfAdmin = async (userId: string): Promise<boolean> => {
    if (!supabase) return false;
    try {
      const { data, error } = await supabase
        .from('admins')
        .select('id')
        .eq('user_id', userId)
        .single();

      return !!data && !error;
    } catch {
      return false;
    }
  };

  const signUpWithEmail = useCallback(
    async (email: string, password: string, name: string): Promise<boolean> => {
      try {
        if (!supabase) { toast.error('Supabase não configurado'); return false; }
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
            },
          },
        });

        if (error) {
          toast.error(`Erro ao criar conta: ${error.message}`);
          return false;
        }

        toast.success('Conta criada com sucesso! Verifique seu email.');
        return true;
      } catch (error) {
        const message = error instanceof AuthError ? error.message : 'Erro desconhecido';
        toast.error(message);
        return false;
      }
    },
    []
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      try {
        if (!supabase) { toast.error('Supabase não configurado'); return false; }
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          toast.error(`Erro ao fazer login: ${error.message}`);
          return false;
        }

        toast.success('Login realizado com sucesso!');
        return true;
      } catch (error) {
        const message = error instanceof AuthError ? error.message : 'Erro desconhecido';
        toast.error(message);
        return false;
      }
    },
    []
  );

  const signInWithOAuth = useCallback(
    async (provider: 'google' | 'github'): Promise<void> => {
      try {
        if (!supabase) { toast.error('Supabase não configurado'); return; }
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
            redirectTo: window.location.origin,
          },
        });

        if (error) {
          toast.error(`Erro ao fazer login com ${provider}: ${error.message}`);
        }
      } catch (error) {
        const message = error instanceof AuthError ? error.message : 'Erro desconhecido';
        toast.error(message);
      }
    },
    []
  );

  const signOut = useCallback(async (): Promise<void> => {
    try {
      if (!supabase) return;
      const { error } = await supabase.auth.signOut();

      if (error) {
        toast.error(`Erro ao fazer logout: ${error.message}`);
        return;
      }

      setUser(null);
      setSession(null);
      setUserRole(null);
      toast.success('Logout realizado com sucesso!');
    } catch (error) {
      const message = error instanceof AuthError ? error.message : 'Erro desconhecido';
      toast.error(message);
    }
  }, []);

  const updateUserProfile = useCallback(
    async (name: string, avatarUrl?: string): Promise<boolean> => {
      try {
        if (!supabase) { toast.error('Supabase não configurado'); return false; }
        const { error } = await supabase.auth.updateUser({
          data: {
            full_name: name,
            avatar_url: avatarUrl,
          },
        });

        if (error) {
          toast.error(`Erro ao atualizar perfil: ${error.message}`);
          return false;
        }

        toast.success('Perfil atualizado com sucesso!');
        return true;
      } catch (error) {
        const message = error instanceof AuthError ? error.message : 'Erro desconhecido';
        toast.error(message);
        return false;
      }
    },
    []
  );

  const resetPassword = useCallback(async (email: string): Promise<boolean> => {
    try {
      if (!supabase) { toast.error('Supabase não configurado'); return false; }
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        toast.error(`Erro ao enviar link de reset: ${error.message}`);
        return false;
      }

      toast.success('Link de reset enviado para seu email!');
      return true;
    } catch (error) {
      const message = error instanceof AuthError ? error.message : 'Erro desconhecido';
      toast.error(message);
      return false;
    }
  }, []);

  const value: AuthContextType = {
    user,
    session,
    userRole,
    loading,
    isAuthenticated: !!user,
    signUpWithEmail,
    signInWithEmail,
    signInWithOAuth,
    signOut,
    updateUserProfile,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
}
