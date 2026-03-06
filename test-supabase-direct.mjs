import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://swgyebiyktipadhastph.supabase.co';
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcwMzY4OTAwMCwiZXhwIjoxNzM3Mjg5MDAwfQ.WODhN76B7nLpKQqBHi8k2DrNdQzVyKglXQ_qAFNpvf0';

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function testOrderCreation() {
  console.log('🧪 Testando criação de pedido...\n');
  
  const testOrder = {
    id: 'test_' + Date.now(),
    customer_name: 'João Silva',
    customer_phone: '11987654321',
    street: 'Rua A',
    number: '123',
    neighborhood: 'Centro',
    complement: 'Apt 42',
    payment_method: 'card',
    subtotal: 51.80,
    delivery_fee: 5.00,
    discount: 0,
    total: 56.80,
    status: 'received',
    items: [
      { id: 1, name: 'Temaki California', quantity: 2, price: 25.90 }
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  console.log('📝 Tentando inserir:', JSON.stringify(testOrder, null, 2));
  
  const { data, error } = await supabase
    .from('whatsapp_orders')
    .insert([testOrder])
    .select();

  if (error) {
    console.error('❌ Erro ao criar pedido:', error);
    console.error('   Message:', error.message);
    console.error('   Details:', error.details);
    return;
  }

  console.log('✅ Pedido criado com sucesso!');
  console.log('📦 Resposta:', data);

  // Now try to fetch it
  console.log('\n📊 Buscando pedidos...');
  const { data: orders, error: fetchError } = await supabase
    .from('whatsapp_orders')
    .select('*');

  if (fetchError) {
    console.error('❌ Erro ao buscar pedidos:', fetchError);
    return;
  }

  console.log(`✅ Total de pedidos: ${orders.length}`);
  orders.forEach(order => {
    console.log(`   - ${order.customer_name} (${order.id})`);
  });
}

testOrderCreation().catch(console.error);
