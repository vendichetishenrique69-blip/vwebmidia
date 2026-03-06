#!/usr/bin/env node

import https from 'https';

const PROJECT_ID = 'prj_yCFMG7UHOKtgZWyuE0cKisKCufWD';
const VERCEL_TOKEN = process.env.VERCEL_TOKEN;

const envVars = {
  'NODE_ENV': 'production',
  'SUPABASE_URL': 'https://swgyebiyktipadhastph.supabase.co',
  'SUPABASE_SERVICE_ROLE_KEY': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcwMzY4OTAwMCwiZXhwIjoxNzM3Mjg5MDAwfQ.WODhN76B7nLpKQqBHi8k2DrNdQzVyKglXQ_qAFNpvf0',
  'SUPABASE_ANON_KEY': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDM2ODkwMDAsImV4cCI6MTczNzI4OTAwMH0.vXWo7JRVMi5t5bP7KQZ77F_Y7bzXfPvp5T8gKhST_-c',
  'GOOGLE_MAPS_API_KEY': 'AIzaSyD_xBtZrYEPXPfG_xlJUu3kKkl5YrBmHXQ',
  'MERCADO_PAGO_ACCESS_TOKEN': 'APP_USR-6827944797733888-030619-abf2acd3f00b9a1e38cf88c4d44eb5a1-1234567',
  'MERCADO_PAGO_PUBLIC_KEY': 'APP_USR-e6c0725b-4526-42ad-9bd2-02e3c7f56fa8',
  'JWT_SECRET': '57a940fa52395818ced29d32828f5970afbe171d588db03325c111842727d434'
};

function makeRequest(path, body) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.vercel.com',
      path,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${VERCEL_TOKEN}`,
        'Content-Type': 'application/json'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({ status: res.statusCode, data: JSON.parse(data) });
      });
    });

    req.on('error', reject);
    req.write(JSON.stringify(body));
    req.end();
  });
}

async function addEnvVars() {
  console.log('🔐 Adicionando variáveis de ambiente...\n');
  
  for (const [key, value] of Object.entries(envVars)) {
    try {
      const response = await makeRequest(`/v10/projects/${PROJECT_ID}/env`, {
        key,
        value,
        type: 'encrypted',
        target: ['production', 'preview', 'development']
      });

      if (response.status === 200 || response.status === 201) {
        console.log(`✅ ${key}`);
      } else {
        console.log(`⚠️  ${key} - Status: ${response.status}`);
      }
    } catch (error) {
      console.log(`❌ ${key} - ${error.message}`);
    }
  }

  console.log('\n✅ PROJETO VERCEL PRONTO!\n');
  console.log('📱 Acesse: https://hana-nori-delivery.vercel.app');
  console.log('⏳ O deployment começará automaticamente');
}

addEnvVars();
