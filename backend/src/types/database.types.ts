// Tipos do banco de dados Supabase
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          phone?: string;
          full_name?: string;
          avatar_url?: string;
          address?: string;
          city?: string;
          state?: string;
          zip_code?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          email: string;
          phone?: string;
          full_name?: string;
          avatar_url?: string;
          address?: string;
          city?: string;
          state?: string;
          zip_code?: string;
        };
        Update: {
          phone?: string;
          full_name?: string;
          avatar_url?: string;
          address?: string;
          city?: string;
          state?: string;
          zip_code?: string;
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
          updated_at: string;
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
        Insert: {
          name: string;
          description?: string;
          price: number;
          image_url?: string;
          category_id: string;
          available?: boolean;
        };
        Update: {
          name?: string;
          description?: string;
          price?: number;
          image_url?: string;
          category_id?: string;
          available?: boolean;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          status: 'pending' | 'pending_payment' | 'confirmed' | 'preparing' | 'ready' | 'in_delivery' | 'delivered' | 'cancelled';
          payment_status: 'pending' | 'approved' | 'rejected' | 'refunded';
          total: number;
          subtotal: number;
          delivery_fee: number;
          discount: number;
          delivery_address: string;
          delivery_notes?: string;
          mercado_pago_preference_id?: string;
          payment_id?: string;
          notes?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          status?: 'pending';
          payment_status?: 'pending';
          total: number;
          subtotal?: number;
          delivery_fee?: number;
          discount?: number;
          delivery_address: string;
          delivery_notes?: string;
          notes?: string;
        };
        Update: {
          status?: string;
          payment_status?: string;
          total?: number;
          subtotal?: number;
          delivery_fee?: number;
          discount?: number;
          delivery_address?: string;
          delivery_notes?: string;
          mercado_pago_preference_id?: string;
          payment_id?: string;
          notes?: string;
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          quantity: number;
          unit_price: number;
          extras?: Record<string, any>;
          created_at: string;
        };
        Insert: {
          order_id: string;
          product_id: string;
          quantity: number;
          unit_price: number;
          extras?: Record<string, any>;
        };
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          discount_percent?: number;
          discount_fixed?: number;
          max_uses?: number;
          current_uses: number;
          active: boolean;
          expires_at?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          code: string;
          discount_percent?: number;
          discount_fixed?: number;
          max_uses?: number;
          current_uses?: number;
          active?: boolean;
          expires_at?: string;
        };
        Update: {
          discount_percent?: number;
          discount_fixed?: number;
          max_uses?: number;
          current_uses?: number;
          active?: boolean;
          expires_at?: string;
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
          updated_at: string;
        };
        Insert: {
          user_id: string;
          username: string;
          two_factor_enabled?: boolean;
        };
      };
    };
  };
}
