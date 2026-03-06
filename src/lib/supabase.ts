import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn('⚠️ Variáveis de ambiente Supabase não configuradas');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Tipos para o projeto
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          phone?: string;
          name: string;
          avatar_url?: string;
          created_at: string;
          updated_at: string;
        };
      };
      admins: {
        Row: {
          id: string;
          user_id: string;
          username: string;
          two_factor_enabled: boolean;
          last_login?: string;
          created_at: string;
        };
      };
      products: {
        Row: {
          id: string;
          name: string;
          description?: string;
          price: number;
          image_url?: string;
          category_id: string;
          available: boolean;
          created_at: string;
          updated_at: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          description?: string;
          icon_url?: string;
          order: number;
          created_at: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          status: string;
          total: number;
          delivery_address?: string;
          delivery_fee: number;
          notes?: string;
          created_at: string;
          updated_at: string;
        };
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          discount_percent: number;
          discount_fixed?: number;
          max_uses: number;
          current_uses: number;
          expires_at?: string;
          created_at: string;
        };
      };
    };
  };
}
