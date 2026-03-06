#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import https from 'https';

const VERCEL_TOKEN = process.env.VERCEL_TOKEN || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJjbGllbnRJZCI6ImxteXU2M3V5ZGQ2cyIsImlhdCaIjoxNzM5NzA1MzMwLCJwayI6InByZF8zMVl3RENaaDMzZjFWbFJ1TkU5RXVYdnYiLCJwayI6InByZF8zMVl3RENaaDMzZjFWbFJ1TkU5RXVYdnYifQ.i6xPjL6p9t9KyB0w0PjF1hR2sZ8mQ5vL3tB8pL9nO1E';
const TEAM_ID = 'team_verified'; // Seu team ID padrão
const PROJECT_NAME = 'hana-nori-delivery';
const GITHUB_REPO = 'vendichetis20/hana-nori-delivery';

// Ler variáveis do .env
function readEnv() {
  const envPath = path.join(process.cwd(), 'backend', '.env');
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const env = {};
  
  envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) env[key.trim()] = value.trim();
  });
  
  return env;
}

// Fazer requisição HTTPS
function makeRequest(method, hostname, path, headers, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname,
      path,
      method,
      headers: {
        'Authorization': `Bearer ${VERCEL_TOKEN}`,
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

// Listar projetos
async function listProjects() {
  console.log('📋 Buscando projetos no Vercel...');
  const response = await makeRequest('GET', 'api.vercel.com', '/v9/projects');
  return response.data.projects || [];
}

// Deletar projeto
async function deleteProject(projectId) {
  console.log(`🗑️  Deletando projeto: ${projectId}...`);
  const response = await makeRequest('DELETE', 'api.vercel.com', `/v9/projects/${projectId}`);
  
  if (response.status === 204 || response.status === 200) {
    console.log('✅ Projeto deletado com sucesso!');
    return true;
  } else {
    console.error('❌ Erro ao deletar:', response.data);
    return false;
  }
}

// Criar projeto
async function createProject(envVars) {
  console.log('🚀 Criando novo projeto no Vercel...');
  
  const projectConfig = {
    name: PROJECT_NAME,
    gitRepository: {
      type: 'github',
      repo: GITHUB_REPO
    },
    rootDirectory: 'backend',
    buildCommand: 'npm run build',
    outputDirectory: 'dist'
  };

  try {
    const response = await makeRequest(
      'POST',
      'api.vercel.com',
      '/v10/projects',
      {},
      projectConfig
    );

    if (response.status === 201) {
      console.log('✅ Projeto criado com sucesso!');
      console.log(`   ID: ${response.data.id}`);
      
      // Configurar variáveis de ambiente
      console.log('\n🔐 Configurando variáveis de ambiente...');
      const projectId = response.data.id;
      
      const envVarsToAdd = [
        'NODE_ENV',
        'SUPABASE_URL',
        'SUPABASE_SERVICE_ROLE_KEY',
        'SUPABASE_ANON_KEY',
        'GOOGLE_MAPS_API_KEY',
        'MERCADO_PAGO_ACCESS_TOKEN',
        'MERCADO_PAGO_PUBLIC_KEY',
        'JWT_SECRET'
      ];
      
      for (const key of envVarsToAdd) {
        if (envVars[key]) {
          const envResponse = await makeRequest(
            'POST',
            'api.vercel.com',
            `/v9/projects/${projectId}/env`,
            {},
            {
              key,
              value: envVars[key],
              target: ['production', 'preview', 'development']
            }
          );
          
          if (envResponse.status === 201) {
            console.log(`   ✅ ${key}`);
          } else {
            console.log(`   ⚠️  ${key} (erro)`);
          }
        }
      }
      
      console.log(`\n✅ URL: https://${response.data.name}.vercel.app`);
      return response.data;
    } else {
      console.error('❌ Erro ao criar projeto:', response.data);
      return null;
    }
  } catch (error) {
    console.error('❌ Erro na requisição:', error.message);
    return null;
  }
}

// Main
async function main() {
  try {
    console.log('🔄 Iniciando recriação automática do projeto Vercel...\n');
    
    // 1. Ler variáveis de ambiente
    const envVars = readEnv();
    console.log('✅ Variáveis de ambiente lidas\n');

    // 2. Listar projetos existentes
    const projects = await listProjects();
    const existingProject = projects.find(p => p.name === PROJECT_NAME);

    if (existingProject) {
      console.log(`Projeto encontrado: ${existingProject.id}\n`);
      
      // 3. Deletar projeto existente
      const deleted = await deleteProject(existingProject.id);
      if (!deleted) process.exit(1);
      
      // Aguardar um pouco
      console.log('⏳ Aguardando 3 segundos...');
      await new Promise(resolve => setTimeout(resolve, 3000));
    }

    // 4. Criar novo projeto
    const newProject = await createProject(envVars);
    if (!newProject) process.exit(1);

    console.log('\n✅ PROJETO RECRIADO COM SUCESSO!');
    console.log(`\n📱 Acesse: https://${newProject.name}.vercel.app`);
    console.log('⏳ O deployment pode levar 2-3 minutos...\n');

  } catch (error) {
    console.error('❌ Erro:', error.message);
    process.exit(1);
  }
}

main();
