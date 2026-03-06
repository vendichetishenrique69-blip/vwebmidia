import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://swgyebiyktipadhastph.supabase.co';
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcwMzY4OTAwMCwiZXhwIjoxNzM3Mjg5MDAwfQ.WODhN76B7nLpKQqBHi8k2DrNdQzVyKglXQ_qAFNpvf0';

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function checkAndCreateTable() {
  try {
    console.log('🔍 Verificando se tabela whatsapp_orders existe...\n');
    
    // Try to query the table
    const { data, error } = await supabase
      .from('whatsapp_orders')
      .select('*')
      .limit(1);

    if (error && error.message.includes('relation "whatsapp_orders" does not exist')) {
      console.log('❌ Tabela whatsapp_orders não existe!\n');
      console.log('📋 Execute este SQL no Supabase Dashboard:');
      console.log('   https://supabase.com/dashboard/project/swgyebiyktipadhastph/sql/new\n');
      
      const sql = `
-- Create WhatsApp Orders table
CREATE TABLE IF NOT EXISTS whatsapp_orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  street TEXT NOT NULL,
  number TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  complement TEXT,
  payment_method TEXT NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  delivery_fee DECIMAL(10, 2) NOT NULL,
  discount DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  coupon_code TEXT,
  status TEXT DEFAULT 'received',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

CREATE INDEX IF NOT EXISTS idx_whatsapp_orders_phone ON whatsapp_orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_whatsapp_orders_status ON whatsapp_orders(status);
CREATE INDEX IF NOT EXISTS idx_whatsapp_orders_created_at ON whatsapp_orders(created_at DESC);
      `;
      
      console.log(sql);
      console.log('\n📌 Depois execute este script novamente para confirmar.');
      process.exit(1);
    } else if (error) {
      console.log('❌ Erro ao verificar tabela:', error.message);
      process.exit(1);
    } else {
      console.log('✅ Tabela whatsapp_orders já existe!');
      console.log(`   Registros atuais: ${data.length}`);
    }

  } catch (error) {
    console.error('❌ Erro:', error);
    process.exit(1);
  }
}

checkAndCreateTable();

