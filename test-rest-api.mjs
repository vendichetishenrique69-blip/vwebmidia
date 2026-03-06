// Test using Supabase REST API directly (might work with just anon key)
const SUPABASE_URL = 'https://swgyebiyktipadhastph.supabase.co';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDM2ODkwMDAsImV4cCI6MTczNzI4OTAwMH0.vXWo7JRVMi5t5bP7KQZ77F_Y7bzXfPvp5T8gKhST_-c';

async function testRestAPI() {
  console.log('Testing via REST API...\n');
  
  // Test 1: GET /rest/v1/whatsapp_orders
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/whatsapp_orders?select=*&limit=1`, {
      method: 'GET',
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${ANON_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('GET Status:', response.status);
    const text = await response.text();
    console.log('Response:', text.substring(0, 200));
    
    if (response.status === 200) {
      console.log('✅ GET works with anon key!');
    }
  } catch (e) {
    console.error('GET Error:', e.message);
  }
  
  // Test 2: POST new order
  console.log('\nTrying POST with anon key...');
  try {
    const newOrder = {
      id: 'test_' + Date.now(),
      customer_name: 'Test User',
      customer_phone: '11999999999',
      street: 'Rua Test',
      number: '999',
      neighborhood: 'Test',
      payment_method: 'card',
      subtotal: 50,
      delivery_fee: 5,
      discount: 0,
      total: 55,
      status: 'received',
      items: []
    };
    
    const response = await fetch(`${SUPABASE_URL}/rest/v1/whatsapp_orders`, {
      method: 'POST',
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(newOrder)
    });
    
    console.log('POST Status:', response.status);
    const text = await response.text();
    console.log('Response:', text.substring(0, 300));
    
  } catch (e) {
    console.error('POST Error:', e.message);
  }
}

testRestAPI();
