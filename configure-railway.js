#!/usr/bin/env node

import https from 'https';

// Token do Railway de ~/.railway/config.json
const RAILWAY_TOKEN = 'rw_Fe26.2**a461d6e74fd4c81986c6bd49ac17db1523b33fa53f46d28a6f3613d90e473aff*CIGTubMSI15IgaCYbHwfsg*LAkR6XQZpSaS8a9mITtG1RLSQaiQ2OdvK7hxB7Q4MqT_pQeQhcd2mYtM_XJZThB28cwdbZsB0C64QJ3hMMrKzg*1775404551748*059008af4c27c7b4a2fbb3dab96c772b65a4a4e0a389cd217232c611c67d81c5*lvveK_bG0iN6TY6JAO-8lJ4Z-2teid_LZzof2nz6e1k';
const PROJECT_ID = '6b9a2746-b86e-42bd-b1e1-0d3a08f5def4';
const ENVIRONMENT_ID = 'cd09c899-23fe-478e-afa7-f1f22d669626';

const variables = {
  NODE_ENV: 'production',
  PORT: '3000',
  SUPABASE_URL: 'https://swgyebiyktipadhastph.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3NDAzNDYsImV4cCI6MjA4ODMxNjM0Nn0.KP0E-z7KwSEITvQFIjvpxL0JYiI0KZIB8s2eLLHp1po',
  SUPABASE_SERVICE_ROLE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ'
};

async function setVariables() {
  console.log('🚀 Configurando variáveis de ambiente no Railway...\n');
  
  for (const [key, value] of Object.entries(variables)) {
    const query = `
      mutation {
        variableUpsert(
          input: {
            projectId: "${PROJECT_ID}"
            environmentId: "${ENVIRONMENT_ID}"
            name: "${key}"
            value: "${value}"
          }
        ) {
          variable {
            name
            value
          }
        }
      }
    `;

    try {
      const result = await graphQL(query);
      if (result.data?.variableUpsert?.variable) {
        console.log(`✅ ${key} = ${result.data.variableUpsert.variable.value.substring(0, 30)}...`);
      }
    } catch (error) {
      console.error(`❌ Erro ao configurar ${key}:`, error.message);
    }
  }

  console.log('\n✨ Concluído! Railway vai fazer o redeploy automaticamente em 3-5 minutos.');
}

function graphQL(query) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ query });

    const options = {
      hostname: 'api.railway.app',
      path: '/graphql',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        'Authorization': `Bearer ${RAILWAY_TOKEN}`
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          if (response.errors) {
            reject(new Error(response.errors.map(e => e.message).join(', ')));
          } else {
            resolve(response);
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

setVariables().catch(console.error);
