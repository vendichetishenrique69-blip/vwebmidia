

const API_BASE_URL = 'https://backend-gules-one-87.vercel.app';

async function waitForAPI(maxRetries = 30) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/health`);
      if (response.ok) {
        console.log('✅ API está pronta!');
        return true;
      }
    } catch (error) {
      // API ainda não está pronta
    }
    
    console.log(`⏳ Aguardando API... tentativa ${i + 1}/${maxRetries}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  return false;
}

async function createTestOrder(orderData) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData)
    });

    const data = await response.json();

    if (!response.ok) {
      console.log(`❌ Erro ao criar pedido:`, data);
      return null;
    }

    console.log(`✅ Pedido criado com ID: ${data.id}`);
    return data;
  } catch (error) {
    console.log(`❌ Erro ao conectar com API: ${error.message}`);
    return null;
  }
}

async function getOrders() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/orders`);
    const orders = await response.json();
    console.log(`\n📊 Total de pedidos no banco: ${orders.length}`);
    return orders;
  } catch (error) {
    console.log(`❌ Erro ao buscar pedidos: ${error.message}`);
    return [];
  }
}

// Dados de teste
const testOrders = [
  {
    customerName: 'João Silva',
    customerPhone: '11987654321',
    street: 'Rua A',
    number: '123',
    neighborhood: 'Centro',
    complement: 'Apt 42',
    paymentMethod: 'card',
    items: [
      { id: 1, name: 'Temaki California', quantity: 2, price: 25.90 },
      { id: 2, name: 'Temaki Filadélfia', quantity: 1, price: 28.90 }
    ],
    subtotal: 80.70,
    deliveryFee: 5.00,
    discount: 0,
    total: 85.70
  },
  {
    customerName: 'Maria Santos',
    customerPhone: '11998765432',
    street: 'Rua B',
    number: '456',
    neighborhood: 'Vila',
    complement: 'Casa',
    paymentMethod: 'cash',
    items: [
      { id: 3, name: 'Combo Executivo', quantity: 1, price: 49.90 }
    ],
    subtotal: 49.90,
    deliveryFee: 7.50,
    discount: 5.00,
    total: 52.40
  }
];

async function main() {
  console.log('🚀 Iniciando teste de criação de pedidos...\n');
  
  // Esperar API ficar pronta
  const apiReady = await waitForAPI();
  if (!apiReady) {
    console.log('❌ API não ficou pronta dentro do tempo limite');
    process.exit(1);
  }

  console.log('\n📝 Criando pedidos de teste...\n');
  
  let createdCount = 0;
  for (let i = 0; i < testOrders.length; i++) {
    console.log(`\n[${i + 1}/${testOrders.length}]`);
    const order = await createTestOrder(testOrders[i]);
    if (order) {
      createdCount++;
    }
    await new Promise(resolve => setTimeout(resolve, 1000)); // Esperar 1 segundo entre requisições
  }

  console.log(`\n✅ Total criado: ${createdCount} pedidos`);
  
  // Buscar todos os pedidos
  await new Promise(resolve => setTimeout(resolve, 2000)); // Aguardar 2 segundos
  await getOrders();
}

main().catch(console.error);
