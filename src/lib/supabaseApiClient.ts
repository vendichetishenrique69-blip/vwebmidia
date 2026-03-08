import { supabase } from './supabase';
import type { Database } from './supabase';

type Product = Database['public']['Tables']['products']['Row'];
type Category = Database['public']['Tables']['categories']['Row'];
type Order = Database['public']['Tables']['orders']['Row'];
type Coupon = Database['public']['Tables']['coupons']['Row'];

function getClient() {
  if (!supabase) throw new Error('Supabase não configurado.');
  return supabase;
}

export const supabaseApiClient = {
  // ==================== PRODUTOS ====================
  async getProducts() {
    const { data, error } = await getClient()
      .from('products')
      .select('*')
      .eq('available', true)
      .order('name');

    if (error) throw error;
    return data as Product[];
  },

  async getProductById(id: string) {
    const { data, error } = await getClient()
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Product;
  },

  async getProductsByCategory(categoryId: string) {
    const { data, error } = await getClient()
      .from('products')
      .select('*')
      .eq('category_id', categoryId)
      .eq('available', true)
      .order('name');

    if (error) throw error;
    return data as Product[];
  },

  // ==================== CATEGORIAS ====================
  async getCategories() {
    const { data, error } = await getClient()
      .from('categories')
      .select('*')
      .order('order');

    if (error) throw error;
    return data as Category[];
  },

  async getCategoryById(id: string) {
    const { data, error } = await getClient()
      .from('categories')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Category;
  },

  // ==================== COUPONS ====================
  async applyCoupon(code: string) {
    const { data, error } = await getClient()
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .single();

    if (error) throw new Error('Cupom inválido');

    if (data && data.expires_at && new Date(data.expires_at) < new Date()) {
      throw new Error('Cupom expirado');
    }

    if (data && data.current_uses >= data.max_uses) {
      throw new Error('Cupom atingiu o limite de usos');
    }

    return data as Coupon;
  },

  // ==================== PEDIDOS ====================
  async createOrder(
    userId: string,
    items: Array<{ productId: string; quantity: number }>,
    total: number,
    deliveryAddress: string,
    notes?: string
  ) {
    const { data, error } = await getClient()
      .from('orders')
      .insert([
        {
          user_id: userId,
          status: 'pending',
          total,
          delivery_address: deliveryAddress,
          notes,
          delivery_fee: 0,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data as Order;
  },

  async getUserOrders(userId: string) {
    const { data, error } = await getClient()
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Order[];
  },

  async getOrderById(id: string) {
    const { data, error } = await getClient()
      .from('orders')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Order;
  },

  async updateOrderStatus(orderId: string, status: string) {
    const { data, error } = await getClient()
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;
    return data as Order;
  },

  // ==================== STORAGE (UPLOADS) ====================
  async uploadProductImage(file: File, productId: string) {
    const client = getClient();
    const fileName = `products/${productId}/${Date.now()}_${file.name}`;

    const { data, error } = await client.storage
      .from('products')
      .upload(fileName, file);

    if (error) throw error;

    const {
      data: { publicUrl },
    } = client.storage.from('products').getPublicUrl(fileName);

    return publicUrl;
  },

  async uploadUserAvatar(file: File, userId: string) {
    const client = getClient();
    const fileName = `avatars/${userId}/${Date.now()}_${file.name}`;

    const { data, error } = await client.storage
      .from('uploads')
      .upload(fileName, file);

    if (error) throw error;

    const {
      data: { publicUrl },
    } = client.storage.from('uploads').getPublicUrl(fileName);

    return publicUrl;
  },

  // ==================== ADMIN ====================
  async createProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await getClient()
      .from('products')
      .insert([product])
      .select()
      .single();

    if (error) throw error;
    return data as Product;
  },

  async updateProduct(id: string, updates: Partial<Product>) {
    const { data, error } = await getClient()
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Product;
  },

  async deleteProduct(id: string) {
    const { error } = await getClient()
      .from('products')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async createCoupon(coupon: Omit<Coupon, 'id' | 'created_at' | 'current_uses'>) {
    const { data, error } = await getClient()
      .from('coupons')
      .insert([{ ...coupon, current_uses: 0 }])
      .select()
      .single();

    if (error) throw error;
    return data as Coupon;
  },
};
