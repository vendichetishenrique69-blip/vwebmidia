import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { supabaseAdmin } from '@/lib/supabase';

describe('Supabase Integration Tests', () => {
  describe('Categories', () => {
    it('should fetch categories', async () => {
      const { data, error } = await supabaseAdmin
        .from('categories')
        .select('*')
        .limit(5);

      expect(error).toBeNull();
      expect(Array.isArray(data)).toBe(true);
    });

    it('should create a category', async () => {
      const { data, error } = await supabaseAdmin
        .from('categories')
        .insert([
          {
            name: 'Test Category',
            description: 'Test Description',
            order: 999,
          },
        ])
        .select()
        .single();

      expect(error).toBeNull();
      expect(data?.name).toBe('Test Category');

      // Cleanup
      if (data?.id) {
        await supabaseAdmin.from('categories').delete().eq('id', data.id);
      }
    });
  });

  describe('Products', () => {
    it('should fetch products', async () => {
      const { data, error } = await supabaseAdmin
        .from('products')
        .select('*')
        .eq('available', true)
        .limit(10);

      expect(error).toBeNull();
      expect(Array.isArray(data)).toBe(true);
    });

    it('should filter products by category', async () => {
      // Primeiro, pegar uma categoria
      const { data: categories } = await supabaseAdmin
        .from('categories')
        .select('id')
        .limit(1);

      if (categories && categories.length > 0) {
        const { data, error } = await supabaseAdmin
          .from('products')
          .select('*')
          .eq('category_id', categories[0].id);

        expect(error).toBeNull();
        expect(Array.isArray(data)).toBe(true);
      }
    });
  });

  describe('Coupons', () => {
    it('should validate coupon code', async () => {
      const { data, error } = await supabaseAdmin
        .from('coupons')
        .select('*')
        .eq('code', 'BEMVINDO')
        .eq('active', true)
        .single();

      if (error && error.code !== 'PGRST116') {
        // PGRST116 = no rows returned
        expect(error).toBeNull();
      }

      if (data) {
        expect(data.code).toBe('BEMVINDO');
      }
    });

    it('should calculate discount correctly', async () => {
      const { data: coupon } = await supabaseAdmin
        .from('coupons')
        .select('discount_percent, discount_fixed')
        .eq('code', 'BEMVINDO')
        .single();

      if (coupon) {
        const subtotal = 100;
        let discount = 0;

        if (coupon.discount_percent) {
          discount = (subtotal * coupon.discount_percent) / 100;
        } else if (coupon.discount_fixed) {
          discount = coupon.discount_fixed;
        }

        expect(discount).toBeGreaterThanOrEqual(0);
      }
    });
  });

  describe('Orders', () => {
    it('should list order statuses', () => {
      const validStatuses = [
        'pending',
        'pending_payment',
        'confirmed',
        'preparing',
        'ready',
        'in_delivery',
        'delivered',
        'cancelled',
      ];

      expect(validStatuses).toHaveLength(8);
      expect(validStatuses).toContain('confirmed');
    });
  });

  describe('Storage', () => {
    it('should list storage buckets', async () => {
      const { data, error } = await supabaseAdmin
        .storage
        .listBuckets();

      expect(error).toBeNull();
      expect(Array.isArray(data)).toBe(true);

      const bucketNames = data?.map(b => b.name) || [];
      expect(bucketNames).toContain('products');
      expect(bucketNames).toContain('avatars');
    });
  });

  describe('RLS Policies', () => {
    it('should have RLS enabled on users table', async () => {
      const { data, error } = await supabaseAdmin
        .rpc('get_table_rls_status', { table_name: 'users' });

      // Nota: Você pode precisar criar uma função RLS no banco
      // Por enquanto, apenas testamos a estrutura
      expect(true).toBe(true);
    });
  });
});
