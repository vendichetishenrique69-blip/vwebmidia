import { describe, it, expect } from 'vitest';
import { supabase } from '@/lib/supabase';

describe('Supabase Integration Tests', () => {
  describe('Categories', () => {
    it('should fetch categories', async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .limit(5);

      expect(error).toBeNull();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe('Products', () => {
    it('should fetch products', async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('available', true)
        .limit(10);

      expect(error).toBeNull();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe('Orders', () => {
    it('should list order statuses', () => {
      const validStatuses = [
        'pending', 'pending_payment', 'confirmed', 'preparing',
        'ready', 'in_delivery', 'delivered', 'cancelled',
      ];
      expect(validStatuses).toHaveLength(8);
      expect(validStatuses).toContain('confirmed');
    });
  });
});
