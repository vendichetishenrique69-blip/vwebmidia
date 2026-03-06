#!/usr/bin/env node

import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// Carregar variáveis de ambiente
const envPath = path.resolve(process.cwd(), '.env');

if (!fs.existsSync(envPath)) {
  console.error('❌ Arquivo .env não encontrado!');
  process.exit(1);
}

dotenv.config({ path: envPath });

const PROJECT_ID = process.env.SUPABASE_PROJECT_ID;
const SUPABASE_URL = process.env.SUPABASE_URL;

if (!PROJECT_ID) {
  console.error('❌ SUPABASE_PROJECT_ID não configurado no .env');
  console.error('Adicione: SUPABASE_PROJECT_ID=seu-projeto-id');
  process.exit(1);
}

const functions = [
  { name: 'orders', description: 'Criar pedidos' },
  { name: 'create-payment', description: 'Pagamentos Mercado Pago' },
  { name: 'calculate-delivery', description: 'Cálculo de entrega' },
  { name: 'payment-webhook', description: 'Webhook notificações' },
];

async function deployFunction(name: string, description: string) {
  try {
    console.log(`\n🚀 Deployando: ${name} - ${description}`);

    const functionsPath = path.join(__dirname, '../../supabase/functions');
    const functionPath = path.join(functionsPath, name);

    if (!fs.existsSync(functionPath)) {
      console.error(`❌ Pasta não encontrada: ${functionPath}`);
      return false;
    }

    // Usar Supabase CLI para deploy
    const { stdout, stderr } = await execAsync(
      `supabase functions deploy ${name} --project-id=${PROJECT_ID}`,
      {
        cwd: path.join(__dirname, '../../'),
      }
    );

    if (stderr && !stderr.includes('warning')) {
      console.error(`⚠️  ${stderr}`);
    }

    console.log(`✅ ${name} deployado com sucesso`);
    return true;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro desconhecido';
    console.error(`❌ Erro ao deployer ${name}:`);
    console.error(`   ${message.substring(0, 100)}`);
    return false;
  }
}

async function main() {
  console.log('\n' + '╔' + '═'.repeat(58) + '╗');
  console.log('║' + ' '.repeat(8) + '📡 DEPLOY DE EDGE FUNCTIONS' + ' '.repeat(20) + '║');
  console.log('╚' + '═'.repeat(58) + '╝\n');

  // Verificar se Supabase CLI está instalado
  try {
    await execAsync('supabase --version');
  } catch {
    console.error('❌ Supabase CLI não está instalado!');
    console.error('Instale com: npm install -g supabase');
    process.exit(1);
  }

  console.log('📍 Projeto:', PROJECT_ID);
  console.log('🌐 URL:', SUPABASE_URL);
  console.log(`\n📋 Funções para deploy: ${functions.length}\n`);

  let successCount = 0;

  for (const func of functions) {
    const success = await deployFunction(func.name, func.description);
    if (success) successCount++;
  }

  console.log('\n' + '═'.repeat(60));
  console.log(`✅ DEPLOY COMPLETO: ${successCount}/${functions.length} funções`);
  console.log('═'.repeat(60));

  console.log('\n📚 URLs das Functions:');
  functions.forEach((func) => {
    console.log(`  - ${func.name}:`);
    console.log(`    https://<project>supabase.co/functions/v1/${func.name}`);
  });

  console.log('\n💡 Para testar localmente:');
  console.log('  supabase start');
  console.log('  supabase functions serve');

  process.exit(successCount === functions.length ? 0 : 1);
}

main().catch((err) => {
  console.error('\n❌ Erro fatal:', err.message);
  process.exit(1);
});
