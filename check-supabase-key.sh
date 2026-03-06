#!/bin/bash
# Script para ajudar a debugar a chave Supabase

echo "🔍 Verificando chaves Supabase..."
echo ""

# Obter da variável de ambiente do Vercel (você vai colar aqui)
read -p "Cole a nova SERVICE_ROLE_KEY do Supabase Dashboard: " NEW_KEY

if [ -z "$NEW_KEY" ]; then
    echo "❌ Nenhuma chave foi fornecida"
    exit 1
fi

# Salvar em um arquivo temporário
echo "const supabaseUrl = 'https://swgyebiyktipadhastph.supabase.co';" > test-new-key.mjs
echo "const serviceRoleKey = '$NEW_KEY';" >> test-new-key.mjs
cat >> test-new-key.mjs << 'TESTEOF'

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function test() {
  console.log('Testando chave...');
  const { data, error } = await supabase.from('whatsapp_orders').select('count').limit(0).single();
  
  if (error) {
    console.error('❌ Erro:', error.message);
    return false;
  }
  
  console.log('✅ Chave válida!');
  return true;
}

test();
TESTEOF

node test-new-key.mjs
