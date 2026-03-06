import { supabaseAdmin } from './src/lib/supabase';
import fs from 'fs';
import path from 'path';

interface MigrationResult {
  table: string;
  success: boolean;
  recordsInserted: number;
  error?: string;
}

const results: MigrationResult[] = [];

async function migrateCategories() {
  try {
    const dataPath = path.join(__dirname, 'data/categories.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

    const { error, count } = await supabaseAdmin
      .from('categories')
      .insert(
        data.map((cat: any) => ({
          name: cat.name,
          description: cat.description,
          icon_url: cat.icon_url,
          order: cat.order,
        }))
      );

    if (error) throw error;

    results.push({
      table: 'categories',
      success: true,
      recordsInserted: count || data.length,
    });

    console.log(`✅ Migradas ${data.length} categorias`);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    results.push({
      table: 'categories',
      success: false,
      recordsInserted: 0,
      error: message,
    });
    console.error(`❌ Erro ao migrar categorias: ${message}`);
  }
}

async function migrateProducts() {
  try {
    const dataPath = path.join(__dirname, 'data/products.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

    // Buscar os IDs das categorias existentes
    const { data: categories } = await supabaseAdmin
      .from('categories')
      .select('id, name');

    const categoryMap: Record<string, string> = {};
    categories?.forEach((cat: any) => {
      categoryMap[cat.name] = cat.id;
    });

    const productsToInsert = data.map((prod: any) => ({
      name: prod.name,
      description: prod.description,
      price: prod.price,
      image_url: prod.image_url,
      category_id: categoryMap[prod.category] || categoryMap['Sushi'],
      available: prod.available !== false,
    }));

    const { error, count } = await supabaseAdmin
      .from('products')
      .insert(productsToInsert);

    if (error) throw error;

    results.push({
      table: 'products',
      success: true,
      recordsInserted: count || data.length,
    });

    console.log(`✅ Migrados ${data.length} produtos`);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    results.push({
      table: 'products',
      success: false,
      recordsInserted: 0,
      error: message,
    });
    console.error(`❌ Erro ao migrar produtos: ${message}`);
  }
}

async function migrateCoupons() {
  try {
    const dataPath = path.join(__dirname, 'data/coupons.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

    const { error, count } = await supabaseAdmin
      .from('coupons')
      .insert(
        data.map((coupon: any) => ({
          code: coupon.code.toUpperCase(),
          discount_percent: coupon.discountPercent,
          discount_fixed: coupon.discountFixed,
          max_uses: coupon.maxUses,
          current_uses: coupon.currentUses || 0,
          active: coupon.active !== false,
          expires_at: coupon.expiresAt ? new Date(coupon.expiresAt).toISOString() : null,
        }))
      );

    if (error) throw error;

    results.push({
      table: 'coupons',
      success: true,
      recordsInserted: count || data.length,
    });

    console.log(`✅ Migrados ${data.length} cupons`);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    results.push({
      table: 'coupons',
      success: false,
      recordsInserted: 0,
      error: message,
    });
    console.error(`❌ Erro ao migrar cupons: ${message}`);
  }
}

async function runMigration() {
  console.log('🚀 Iniciando migração de dados para Supabase...\n');

  await migrateCategories();
  await migrateProducts();
  await migrateCoupons();

  console.log('\n📊 Resumo da migração:');
  console.log('═'.repeat(50));

  results.forEach((result) => {
    const status = result.success ? '✅' : '❌';
    console.log(`${status} ${result.table}: ${result.recordsInserted} registros`);
    if (result.error) {
      console.log(`   Erro: ${result.error}`);
    }
  });

  const totalSuccess = results.filter((r) => r.success).length;
  console.log(`\n✅ ${totalSuccess}/${results.length} tabelas migradas com sucesso`);

  process.exit(totalSuccess === results.length ? 0 : 1);
}

runMigration().catch((error) => {
  console.error('Erro fatal:', error);
  process.exit(1);
});
