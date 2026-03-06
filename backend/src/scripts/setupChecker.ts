#!/usr/bin/env node

import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Carregar do .env
const envPath = path.resolve(process.cwd(), '.env');
const backendEnvPath = path.resolve(process.cwd(), 'backend/.env');

console.log('\n' + '╔' + '═'.repeat(58) + '╗');
console.log('║' + ' '.repeat(15) + '⚙️  SETUP SUPABASE' + ' '.repeat(24) + '║');
console.log('╚' + '═'.repeat(58) + '╝\n');

console.log('📋 CHECKLIST DE CONFIGURAÇÃO\n');

const checks = [
  {
    name: 'Arquivo .env (Frontend)',
    file: envPath,
    vars: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
  },
  {
    name: 'Arquivo .env (Backend)',
    file: backendEnvPath,
    vars: ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_ANON_KEY'],
  },
];

let allOk = true;

checks.forEach((check, idx) => {
  console.log(`${idx + 1}. ${check.name}`);

  if (fs.existsSync(check.file)) {
    console.log(`   ✅ Arquivo existe: ${check.file}`);

    const env = dotenv.parse(fs.readFileSync(check.file, 'utf-8'));

    let allVarsOk = true;
    check.vars.forEach((v) => {
      if (env[v]) {
        console.log(`   ✅ ${v}: ••••••••`);
      } else {
        console.log(`   ❌ ${v}: AUSENTE`);
        allVarsOk = false;
      }
    });

    if (!allVarsOk) allOk = false;
  } else {
    console.log(`   ❌ Arquivo não encontrado: ${check.file}`);
    console.log(`   📝 Criar baseado em: ${check.file}.example`);
    allOk = false;
  }

  console.log('');
});

if (allOk) {
  console.log('═'.repeat(60));
  console.log('✅ TUDO CONFIGURADO! Você pode executar:\n');
  console.log('   Frontend:');
  console.log('     bun dev\n');
  console.log('   Backend (Deploy Supabase):');
  console.log('     cd backend');
  console.log('     bun run supabase:deploy\n');
  console.log('   Ou tudo de uma vez:');
  console.log('     bun run supabase:all\n');
  console.log('═'.repeat(60));
} else {
  console.log('═'.repeat(60));
  console.log('❌ FALTAM CONFIGURAÇÕES!\n');
  console.log('Passos para completar:\n');
  console.log('1. Copie os arquivos .example:');
  console.log('   cp backend/.env.example backend/.env');
  console.log('   cp .env.example .env\n');
  console.log('2. Acesse supabase.com e crie um projeto\n');
  console.log('3. Copie as credenciais para os .env:\n');

  checks.forEach((check) => {
    console.log(`   ${check.name} (${check.file}):`);
    check.vars.forEach((v) => {
      console.log(`     - ${v}`);
    });
    console.log('');
  });

  console.log('4. Execute o setup:');
  console.log('   cd backend && bun run supabase:deploy\n');
  console.log('═'.repeat(60));

  process.exit(1);
}
