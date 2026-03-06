#!/usr/bin/env node

/**
 * Script para configurar variáveis de ambiente no Vercel automaticamente
 * Uso: node setup-vercel-env.js <VERCEL_TOKEN> <PROJECT_ID>
 */

const https = require('https');

const token = process.env.VERCEL_TOKEN || process.argv[2];
const projectId = process.env.VERCEL_PROJECT_ID || 'backend-gules-one-87';

if (!token) {
  console.error('❌ VERCEL_TOKEN não found!');
  console.error('Uso: VERCEL_TOKEN=xxx node setup-vercel-env.js');
  process.exit(1);
}

const envVars = [
  {
    key: 'SUPABASE_URL',
    value: 'https://swgyebiyktipadhastph.supabase.co'
  },
  {
    key: 'SUPABASE_SERVICE_ROLE_KEY',
    value: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ'
  }
];

async function setEnvVar(key, value) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      key,
      value,
      target: ['production', 'preview', 'development']
    });

    const options = {
      hostname: 'api.vercel.com',
      path: `/v10/projects/${projectId}/env`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        if (res.statusCode === 200 || res.statusCode === 201) {
          resolve({ key, status: 'ok' });
        } else {
          reject({ key, status: res.statusCode, body });
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function main() {
  console.log('🔧 Configurando variáveis no Vercel...');
  
  for (const envVar of envVars) {
    try {
      await setEnvVar(envVar.key, envVar.value);
      console.log(`✅ ${envVar.key} configurada`);
    } catch (error) {
      console.error(`❌ Erro ao configurar ${error.key}:`, error.status, error.body);
    }
  }
  
  console.log('\n✅ Pronto!');
  console.log('📝 Faça o deploy com: git add . && git commit -m "deploy" && git push');
}

main();
