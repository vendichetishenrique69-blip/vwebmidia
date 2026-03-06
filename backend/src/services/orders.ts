import { createClient } from '@supabase/supabase-js';

// Fallback values for production when env vars aren't configured
const DEFAULT_SUPABASE_URL = 'https://swgyebiyktipadhastph.supabase.co';
const DEFAULT_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ';

const supabaseUrl = process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || DEFAULT_SERVICE_ROLE_KEY;

console.log('🔐 Supabase URL:', supabaseUrl.substring(0, 30) + '...');
console.log('🔐 Service Role Key:', serviceRoleKey.substring(0, 20) + '...');

let supabase: ReturnType<typeof createClient> | null = null;

// Lazy initialization - só criar quando necessário
export function getSupabaseClient() {
  if (!supabase) {
    console.log('🔨 Inicializando Supabase client...');
    supabase = createClient(supabaseUrl, serviceRoleKey);
    console.log('✅ Supabase client criado com sucesso');
  }
  return supabase;
}

// Export para compatibilidade com código antigo
export const supabase = null; // Placeholder

export interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  street: string;
  number: string;
  neighborhood: string;
  complement?: string;
  payment_method: string;
  subtotal: number;
  delivery_fee: number;
  discount: number;
  total: number;
  coupon_code?: string;
  status: 'received' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  created_at: string;
  updated_at: string;
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
}

export async function getAllOrders(): Promise<Order[]> {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('whatsapp_orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as Order[];
  } catch (error) {
    console.error('Erro ao buscar pedidos:', error);
    return [];
  }
}

export async function getOrderById(id: string): Promise<Order | null> {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('whatsapp_orders')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Order;
  } catch (error) {
    console.error('Erro ao buscar pedido:', error);
    return null;
  }
}

export async function createOrder(order: Omit<Order, 'id' | 'created_at' | 'updated_at'>): Promise<Order | null> {
  try {
    console.log('🟢 [createOrder] Starting...');
    const id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const now = new Date().toISOString();

    console.log('🟢 [createOrder] ID generated:', id);
    console.log('🟢 [createOrder] Calling supabase.from().insert()');

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('whatsapp_orders')
      .insert([
        {
          id,
          ...order,
          created_at: now,
          updated_at: now
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('🔴 [createOrder] Supabase error:', error.message, error.details);
      if (error.message.includes('whatsapp_orders')) {
        console.error('⚠️ Tabela whatsapp_orders pode não existir.');
      }
      throw error;
    }
    console.log('🟢 [createOrder] Success! ID:', id);
    return data as Order;
  } catch (error) {
    console.error('🔴 [createOrder] Exception:', error);
    return null;
  }
}

export async function updateOrderStatus(id: string, status: string): Promise<Order | null> {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('whatsapp_orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Order;
  } catch (error) {
    console.error('Erro ao atualizar status:', error);
    return null;
  }
}
