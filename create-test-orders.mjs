#!/usr/bin/env node

const API_BASE = "https://backend-gules-one-87.vercel.app/api";

const testOrders = [
  {
    customerName: "João Silva",
    customerPhone: "5511987654321",
    street: "Rua das Flores",
    number: "123",
    neighborhood: "Vila Mariana",
    complement: "Apto 42",
    paymentMethod: "whatsapp",
    subtotal: 89.90,
    deliveryFee: 8.00,
    discount: 0,
    total: 97.90,
    couponCode: null,
    items: [
      {
        id: "product-1",
        name: "Sushi Mix Premium",
        quantity: 2,
        price: 45.00,
        subtotal: 90.00
      }
    ]
  },
  {
    customerName: "Maria Santos",
    customerPhone: "5511998765432",
    street: "Avenida Paulista",
    number: "1000",
    neighborhood: "Bela Vista",
    complement: null,
    paymentMethod: "whatsapp",
    subtotal: 120.00,
    deliveryFee: 12.00,
    discount: 10.00,
    total: 122.00,
    couponCode: "PROMO10",
    items: [
      {
        id: "product-2",
        name: "Temaki Especial",
        quantity: 1,
        price: 65.00,
        subtotal: 65.00
      },
      {
        id: "product-3",
        name: "Alga Salada",
        quantity: 3,
        price: 18.00,
        subtotal: 54.00
      }
    ]
  },
  {
    customerName: "Pedro Costa",
    customerPhone: "5511988776655",
    street: "Rua Augusta",
    number: "500",
    neighborhood: "Consolação",
    complement: "Sala 205",
    paymentMethod: "whatsapp",
    subtotal: 156.50,
    deliveryFee: 15.00,
    discount: 0,
    total: 171.50,
    couponCode: null,
    items: [
      {
        id: "product-4",
        name: "Hot Roll Picante",
        quantity: 2,
        price: 78.00,
        subtotal: 156.50
      }
    ]
  },
  {
    customerName: "Ana Oliveira",
    customerPhone: "5511991234567",
    street: "Rua Oscar Freire",
    number: "800",
    neighborhood: "Pinheiros",
    complement: null,
    paymentMethod: "whatsapp",
    subtotal: 95.00,
    deliveryFee: 10.00,
    discount: 0,
    total: 105.00,
    couponCode: null,
    items: [
      {
        id: "product-5",
        name: "Sashimi Salmão",
        quantity: 1,
        price: 95.00,
        subtotal: 95.00
      }
    ]
  }
];

async function createTestOrders() {
  console.log("📦 Criando pedidos de teste...\n");
  
  const results = [];
  
  for (const order of testOrders) {
    try {
      const response = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log(`✅ ${order.customerName} - ID: ${data.id}`);
        results.push(data);
      } else {
        console.log(`❌ ${order.customerName} - Erro: ${response.status}`);
      }
    } catch (error) {
      console.log(`❌ ${order.customerName} - ${error.message}`);
    }
  }
  
  console.log(`\n✅ Total criado: ${results.length} pedidos`);
  console.log("\n🔗 Acesse o admin para visualizar:");
  console.log("https://hana-nori-frontend.vercel.app/admin\n");
}

createTestOrders();
