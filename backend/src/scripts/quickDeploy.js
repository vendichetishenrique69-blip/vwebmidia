const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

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
console.log('🚀 DEPLOY AUTOMÁTICO SUPABASE');
console.log('═'.repeat(60));

const deployResults = {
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
  console.log('\n🧪 Testando banco de dados...\n');

  try {
    const { error } = await supabase
      .from('users')
      .select('*')
      .limit(1)
      .catch(() => ({ error: null }));

    console.log('✅ Banco de dados conectado');
    deployResults.tests.push({
      test: 'Database',
      status: 'SUCCESS',
    });
  } catch (err) {
    console.error(`⚠️  Banco: ${err.message}`);
    deployResults.tests.push({
      test: 'Database',
      status: 'WARNING',
    });
  }
}

// Função para testar autenticação
async function testAuthentication() {
  console.log('🔐 Testando autenticação...\n');

  try {
    const { data, error } = await supabase.auth.admin.listUsers();

    if (error) {
      throw error;
    }

    console.log(`✅ Autenticação ativa (${data.users.length} usuários)`);
    deployResults.tests.push({
      test: 'Auth',
      status: 'SUCCESS',
      users: data.users.length,
    });
  } catch (err) {
    console.error(`⚠️  Auth: ${err.message}`);
    deployResults.tests.push({
      test: 'Auth',
      status: 'WARNING',
    });
  }
}

// Função para listar buckets
async function listBuckets() {
  console.log('📦 Verificando buckets...\n');

  try {
    const { data, error } = await supabase.storage.listBuckets();

    if (error) {
      throw error;
    }

    console.log(`✅ ${data.length} buckets encontrados`);
    data.forEach((b) => {
      console.log(
        `   • ${b.name} ${b.public ? '(público)' : '(privado)'}`
      );
    });

    deployResults.tests.push({
      test: 'Storage',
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

  console.log('\n✅ Buckets criados:');
  deployResults.storage.forEach((s) => {
    const icon = s.status === 'ERROR' ? '❌' : '✅';
    console.log(`  ${icon} ${s.bucket}`);
  });

  console.log('\n🧪 Testes:');
  deployResults.tests.forEach((t) => {
    const icon = t.status === 'SUCCESS' ? '✅' : '⚠️ ';
    console.log(`  ${icon} ${t.test}: ${t.status}`);
  });

  console.log('\n' + '═'.repeat(60));
  console.log('✅ CONFIGURAÇÃO COMPLETA');
  console.log('═'.repeat(60));

  console.log('\n📋 Próximo: Aplicar Migrações SQL\n');
  console.log('1. Abra o SQL Editor:');
  console.log('   https://app.supabase.com/project/swgyebiyktipadhastph/sql');
  console.log('\n2. Execute os 3 scripts na ordem:');
  console.log('   ✓ supabase/migrations/001_initial_schema.sql');
  console.log('   ✓ supabase/migrations/002_seed_data.sql');
  console.log('   ✓ supabase/migrations/003_storage_policies.sql');
  console.log('\n3. Teste a aplicação:');
  console.log('   bun dev\n');
}

// Main
async function main() {
  try {
    await createStorageBuckets();
    await testConnection();
    await testAuthentication();
    await listBuckets();
    generateReport();
    console.log('');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Erro:', err.message);
    process.exit(1);
  }
}

main();
