#!/usr/bin/env node
/**
 * 🚀 Railway Auto-Deploy Script
 * Automatiza todo o processo de deployment no Railway
 */

const { execSync } = require('child_process');
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function checkRailwayCLI() {
  try {
    execSync('railway --version', { stdio: 'ignore' });
    log('✅ Railway CLI encontrado', 'green');
    return true;
  } catch {
    log('⚠️  Railway CLI não encontrado. Instalando...', 'yellow');
    try {
      execSync('npm install -g @railway/cli', { stdio: 'inherit' });
      log('✅ Railway CLI instalado', 'green');
      return true;
    } catch {
      log('❌ Falha ao instalar Railway CLI', 'red');
      return false;
    }
  }
}

async function login() {
  log('📝 Fazendo login no Railway...', 'yellow');
  try {
    execSync('railway login -b', { stdio: 'inherit' });
    log('✅ Login realizado', 'green');
    return true;
  } catch {
    log('❌ Falha no login', 'red');
    return false;
  }
}

async function deployBackend() {
  log('⬆️  Fazendo upload do código para Railway...', 'yellow');
  try {
    const backendPath = path.join(__dirname, 'backend');
    process.chdir(backendPath);
    
    // Compilar
    log('🔨 Compilando TypeScript...', 'cyan');
    execSync('npm run build', { stdio: 'inherit' });
    
    // Deploy
    execSync('railway up', { stdio: 'inherit' });
    
    process.chdir(__dirname);
    log('✅ Backend deployed', 'green');
    return true;
  } catch (error) {
    log(`❌ Erro ao fazer deploy: ${error.message}`, 'red');
    return false;
  }
}

async function testEndpoint() {
  log('🧪 Testando POST endpoint...', 'yellow');
  
  await sleep(120000); // Esperar 2 minutos
  
  const testOrder = {
    customerName: 'Automated Test',
    customerPhone: '11999999999',
    street: 'Test Street',
    number: '123',
    neighborhood: 'Centro',
    paymentMethod: 'cash',
    items: [
      {
        id: '1',
        name: 'Sushi Roll',
        price: 30,
        quantity: 1,
      },
    ],
    subtotal: 30,
    deliveryFee: 5,
    total: 35,
  };

  const backendUrl = 'https://hana-nori-backend.railway.app';

  try {
    const response = await fetch(`${backendUrl}/api/orders/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testOrder),
    });

    const data = await response.json();

    if (data.id) {
      log(
        `✅ POST endpoint funcionando! Pedido criado: ${data.id}`,
        'green'
      );
      log(`✅ URL: ${backendUrl}`, 'green');
      log('✅ Seu backend está 100% operacional!', 'green');
      return true;
    } else {
      log(`⚠️  Resposta inesperada: ${JSON.stringify(data)}`, 'yellow');
      return false;
    }
  } catch (error) {
    log(
      `⚠️  Erro ao testar endpoint (pode estar aquecendo): ${error.message}`,
      'yellow'
    );
    log('Backend deve estar disponível em: https://hana-nori-backend.railway.app', 'cyan');
    return false;
  }
}

async function main() {
  log('🚀 Iniciando deployment automático no Railway...', 'cyan');
  log('', 'reset');

  // Checklist
  if (!(await checkRailwayCLI())) {
    process.exit(1);
  }

  if (!(await login())) {
    process.exit(1);
  }

  if (!(await deployBackend())) {
    process.exit(1);
  }

  log('', 'reset');
  log('🎉 Deployment concluído!', 'green');
  log('', 'reset');
  log('📝 Próximos passos:', 'cyan');
  log('1. Atualize a URL do frontend para: https://hana-nori-backend.railway.app', 'reset');
  log('2. Sistema de WhatsApp agora recebe pedidos automaticamente', 'reset');
  log('3. Admin panel está pronto para usar', 'reset');
}

main().catch(error => {
  log(`❌ Erro fatal: ${error.message}`, 'red');
  process.exit(1);
});
