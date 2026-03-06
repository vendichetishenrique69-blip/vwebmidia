import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://swgyebiyktipadhastph.supabase.co';
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ';

const supabase = createClient(supabaseUrl, serviceRoleKey);

const createOrder = async (order) => {
  try {
    const id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const now = new Date().toISOString();

    console.log('📝 Tentando inserir ordem:', { id, order });

    const { data, error } = await supabase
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
      console.error('❌ Erro Supabase:', error.message, error.details, error.code);
      throw error;
    }

    console.log('✅ Ordem criada:', data);
    return data;
  } catch (error) {
    console.error('❌ Erro createOrder:', error);
    return null;
  }
};

// Test
const testOrder = {
  customer_name: 'Test User',
  customer_phone: '11987654321',
  street: 'Rua Teste',
  number: '123',
  neighborhood: 'Centro',
  complement: '',
  payment_method: 'cash',
  subtotal: 30,
  delivery_fee: 5,
  discount: 0,
  total: 35,
  coupon_code: '',
  status: 'received',
  items: [{ id: '1', name: 'Sushi', price: 30, quantity: 1, subtotal: 30 }]
};

createOrder(testOrder).then(result => {
  if (result) {
    console.log('✅ SUCCESS:', result.id);
  } else {
    console.log('❌ FAILED');
  }
});
