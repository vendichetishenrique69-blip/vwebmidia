#!/usr/bin/env node
import https from "https";

async function checkRailwayStatus() {
  console.log("🔍 Verificando status do Railway backend...\n");

  const urls = [
    { name: "Root", url: "https://hana-nori-backend.railway.app/", method: "GET" },
    { name: "GET /api/orders", url: "https://hana-nori-backend.railway.app/api/orders", method: "GET" },
    { 
      name: "POST /api/orders", 
      url: "https://hana-nori-backend.railway.app/api/orders/", 
      method: "POST",
      body: JSON.stringify({
        customerName: "Check",
        customerPhone: "11999",
        street: "Test St",
        number: "1",
        neighborhood: "Centro",
        paymentMethod: "cash",
        items: [{ id: "1", name: "Test", price: 30, quantity: 1 }],
        subtotal: 30,
        deliveryFee: 5,
        total: 35
      })
    }
  ];

  for (const test of urls) {
    try {
      const response = await fetch(test.url, {
        method: test.method,
        headers: test.method === "POST" ? { "Content-Type": "application/json" } : {},
        body: test.body
      });

      const body = await response.text();
      const isJson = body.startsWith("{") || body.startsWith("[");
      const bodyPreview = isJson ? body.substring(0, 150) : body.substring(0, 100);

      console.log(`${test.name}: ${response.status}`);
      console.log(`  Response: ${bodyPreview}`);
      
      if (response.status === 201 || response.status === 200) {
        console.log(`  ✅ OK!\n`);
      } else if (response.status === 404) {
        console.log(`  ⚠️ STILL 404 - Env vars may not be configured\n`);
      } else {
        console.log(`  ❌ Error\n`);
      }
    } catch (e) {
      console.log(`${test.name}: ERROR - ${e.message}\n`);
    }
  }

  console.log("📋 Próximos passos:");
  console.log("1. Abra: https://railway.app/dashboard");
  console.log("2. Selecione: 'railway link' (ou 'hana-nori-backend')");
  console.log("3. Clique: 'Variables'");
  console.log("4. Adicione as 5 variáveis:");
  console.log("   - NODE_ENV=production");
  console.log("   - PORT=3000");
  console.log("   - SUPABASE_URL=https://swgyebiyktipadhastph.supabase.co");
  console.log("   - SUPABASE_ANON_KEY=eyJh...");
  console.log("   - SUPABASE_SERVICE_ROLE_KEY=eyJh...");
  console.log("5. Clique: Save");
  console.log("6. Aguarde: 3-5 minutos para redeploy\n");
}

checkRailwayStatus();
