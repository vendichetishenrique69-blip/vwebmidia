import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://swgyebiyktipadhastph.supabase.co';
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ';

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function testKey() {
  console.log('🔑 Testando chave Supabase...\n');
  
  try {
    const { count, error } = await supabase
      .from('whatsapp_orders')
      .select('*', { count: 'exact' });
    
    if (error) {
      console.error('❌ ERROR:', error.message);
      process.exit(1);
    }
    
    console.log('✅ Chave é válida!');
    console.log(`📊 Pedidos no banco: ${count || 0}`);
    
    // Agora testar criação
    console.log('\n📝 Testando criação de pedido...');
    
    const newOrder = {
      id: 'test_' + Date.now(),
      customer_name: 'João Silva',
      customer_phone: '11987654321',
      street: 'Rua A',
      number: '123',
      neighborhood: 'Centro',
      payment_method: 'card',
      subtotal: 51.80,
      delivery_fee: 5.00,
      discount: 0,
      total: 56.80,
      status: 'received',
      items: [{ id: 1, name: 'Temaki', quantity: 2, price: 25.90 }],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    const { data, error: insertError } = await supabase
      .from('whatsapp_orders')
      .insert([newOrder])
      .select();
    
    if (insertError) {
      console.error('❌ Erro ao inserir:', insertError.message);
      process.exit(1);
    }
    
    console.log('✅ Pedido criado com sucesso!');
    console.log('🆔 ID:', data[0].id);
    
  } catch (e) {
    console.error('❌ EXCEPTION:', e.message);
    process.exit(1);
  }
}

testKey();
