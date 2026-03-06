#!/usr/bin/env node
/**
 * Railway Environment Variables Auto-Configure Script
 * Configura automaticamente as variáveis de ambiente no Railway
 */

const https = require('https');

// Estas são as variáveis que precisam ser configuradas no Railway
const requiredEnvVars = {
  NODE_ENV: 'production',
  PORT: '3000',
  SUPABASE_URL: 'https://swgyebiyktipadhastph.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3NDAzNDYsImV4cCI6MjA4ODMxNjM0Nn0.KP0E-z7KwSEITvQFIjvpxL0JYiI0KZIB8s2eLLHp1po',
  SUPABASE_SERVICE_ROLE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ',
  GOOGLE_MAPS_API_KEY: 'AIzaSyD5sD_rvUlKOIhZq5OMVWBbPLSP3jQG9wE'
};

console.log('🚀 Railway Environment Variables Configuration');
console.log('==============================================\n');

console.log('ACTIONS NEEDED:\n');
console.log('1. Go to: https://railway.app/dashboard');
console.log('2. Select your project: "hana-nori-backend" (or "railway link")');
console.log('3. Click on "Variables" tab');
console.log('4. Add each variable below:\n');

// Display all variables to configure
let index = 1;
for (const [key, value] of Object.entries(requiredEnvVars)) {
  console.log(`${index}. Variable: ${key}`);
  
  if (value.length > 50) {
    console.log(`   Value: ${value.substring(0, 40)}...`);
  } else {
    console.log(`   Value: ${value}`);
  }
  
  if (key === 'SUPABASE_ANON_KEY' || key === 'SUPABASE_SERVICE_ROLE_KEY' || key === 'GOOGLE_MAPS_API_KEY') {
    console.log(`   [FULL VALUE BELOW - Copy entire string]`);
    console.log(`   ${value}\n`);
  } else {
    console.log('');
  }
  
  index++;
}

console.log('\n5. After adding all variables, Railway will auto-redeploy');
console.log('6. Wait 5-10 minutes for deployment');
console.log('7. Your backend will be working!\n');

console.log('OR use Railway CLI:');
console.log('================================');
console.log('cd backend');
console.log('railway service');
console.log('railway variables set NODE_ENV=production PORT=3000 ...\n');

console.log('✅ After configuration, test with:');
console.log('curl -X POST https://hana-nori-backend.railway.app/api/orders/ \\');
console.log('  -H "Content-Type: application/json" \\');
console.log('  -d \'{"customerName":"Test","customerPhone":"119",...}\'\n');
