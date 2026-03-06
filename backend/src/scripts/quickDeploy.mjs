import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Carregar variáveis de ambiente
const envPath = path.resolve(__dirname, '../../../backend/.env');
dotenv.config({ path: envPath });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Credenciais Supabase não configuradas!');
  process.exit(1);
}

// Criar cliente admin
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

console.log('\n' + '═'.repeat(60));
console.log('🚀 DEPLOY AUTOMÁTICO SUPABASE - MIGRAÇÃO DE DADOS');
console.log('═'.repeat(60));

const deployResults = {
  tables: [],
  storage: [],
  tests: [],
};

// Função para criar buckets
async function createStorageBuckets() {
  console.log('\n📦 Criando buckets de storage...\n');

  const buckets = [
    { name: 'products', public: true },
    { name: 'avatars', public: true },
    { name: 'uploads', public: false },
  ];

  for (const bucket of buckets) {
    try {
      // Tentar criar
      const { data, error: createError } = await supabase.storage.createBucket(bucket.name, {
        public: bucket.public,
        fileSizeLimit: 52428800, // 50MB
      });

      if (createError) {
        // Se já existe, ignorar
        if (createError.message?.includes('already exists')) {
          console.log(`ℹ️  Bucket '${bucket.name}' já existe`);
          deployResults.storage.push({
            bucket: bucket.name,
            status: 'EXISTS',
            public: bucket.public,
          });
        } else {
          throw createError;
        }
      } else {
        console.log(`✅ Bucket '${bucket.name}' criado (${bucket.public ? 'público' : 'privado'})`);
        deployResults.storage.push({
          bucket: bucket.name,
          status: 'CREATED',
          public: bucket.public,
        });
      }
    } catch (err) {
      console.error(`❌ Erro ao criar bucket '${bucket.name}': ${err.message}`);
      deployResults.storage.push({
        bucket: bucket.name,
        status: 'ERROR',
        error: err.message,
      });
    }
  }
}

// Função para testar conexão
async function testConnection() {
  console.log('\n🧪 Testando conexão com banco de dados...\n');

  try {
    // Tentar listar tabelas
    const { data, error } = await supabase.rpc('get_all_tables').catch(() => {
      // Se não existir RPC, tentar select simples
      return supabase.from('users').select('COUNT(*)', { count: 'exact', head: true });
    });

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    console.log('✅ Banco de dados conectado e pronto');
    deployResults.tests.push({
      test: 'Database Connection',
      status: 'SUCCESS',
    });
  } catch (err) {
    console.error(`⚠️  Banco de dados: ${err.message}`);
    deployResults.tests.push({
      test: 'Database Connection',
      status: 'WARNING',
      message: err.message,
    });
  }
}

// Função para testar autenticação
async function testAuthentication() {
  console.log('\n🔐 Testando autenticação...\n');

  try {
    const { data, error } = await supabase.auth.admin.listUsers();

    if (error) {
      throw error;
    }

    console.log(`✅ Autenticação ativa (${data.users.length} usuários)`);
    deployResults.tests.push({
      test: 'Authentication',
      status: 'SUCCESS',
      users: data.users.length,
    });
  } catch (err) {
    console.error(`⚠️  Autenticação: ${err.message}`);
    deployResults.tests.push({
      test: 'Authentication',
      status: 'WARNING',
      message: err.message,
    });
  }
}

// Função para listar buckets
async function listBuckets() {
  console.log('\n📦 Verificando buckets...\n');

  try {
    const { data, error } = await supabase.storage.listBuckets();

    if (error) {
      throw error;
    }

    console.log(`✅ ${data.length} buckets encontrados:`);
    data.forEach((b) => {
      console.log(`   • ${b.name} (${b.public ? 'público' : 'privado'})`);
    });

    deployResults.tests.push({
      test: 'Storage Buckets',
      status: 'SUCCESS',
      count: data.length,
    });
  } catch (err) {
    console.error(`⚠️  Storage: ${err.message}`);
  }
}

// Gerar relatório
function generateReport() {
  console.log('\n' + '═'.repeat(60));
  console.log('📊 RELATÓRIO FINAL');
  console.log('═'.repeat(60));

  console.log('\n📦 Storage Buckets:');
  deployResults.storage.forEach((s) => {
    const icon = s.status === 'ERROR' ? '❌' : '✅';
    console.log(
      `  ${icon} ${s.bucket} (${s.public ? 'público' : 'privado'}) - ${s.status}`
    );
  });

  console.log('\n🧪 Testes:');
  deployResults.tests.forEach((t) => {
    const icon = t.status === 'SUCCESS' ? '✅' : '⚠️ ';
    console.log(`  ${icon} ${t.test}: ${t.status}`);
    if (t.users) console.log(`     └─ ${t.users} usuários`);
    if (t.count) console.log(`     └─ ${t.count} buckets`);
  });

  console.log('\n' + '═'.repeat(60));
  console.log('🎉 DEPLOY COMPLETO!');
  console.log('═'.repeat(60));

  console.log('\n📋 Próximos passos:\n');
  console.log('1. Aplicar migrações SQL manualmente:');
  console.log('   • Vá para: https://app.supabase.com/project/swgyebiyktipadhastph/sql');
  console.log('   • Execute: supabase/migrations/001_initial_schema.sql');
  console.log('   • Execute: supabase/migrations/002_seed_data.sql');
  console.log('   • Execute: supabase/migrations/003_storage_policies.sql\n');

  console.log('2. Testar aplicação:');
  console.log('   bun dev (ou npm run dev)\n');

  console.log('3. Verificar Dashboard:');
  console.log('   • SQL Editor: 7 tabelas');
  console.log('   • Storage: 3 buckets');
  console.log('   • Authentication: Usuários\n');

  return deployResults;
}

// Main
async function main() {
  try {
    await createStorageBuckets();
    await testConnection();
    await testAuthentication();
    await listBuckets();
    generateReport();
  } catch (err) {
    console.error('\n❌ Erro:', err.message);
    process.exit(1);
  }
}

main();
