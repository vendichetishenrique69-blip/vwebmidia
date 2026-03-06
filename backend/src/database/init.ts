import fs from 'fs';
import path from 'path';

const dataDir = path.join(__dirname, '../../data');

// Criar diretório apenas em desenvolvimento
if (process.env.NODE_ENV !== 'production' && !fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Caminhos dos arquivos JSON
export const dbPaths = {
  categories: path.join(dataDir, 'categories.json'),
  products: path.join(dataDir, 'products.json'),
  proteinOptions: path.join(dataDir, 'protein_options.json'),
  extras: path.join(dataDir, 'extras.json'),
  productProteins: path.join(dataDir, 'product_proteins.json'),
  productExtras: path.join(dataDir, 'product_extras.json'),
  coupons: path.join(dataDir, 'coupons.json'),
  promotions: path.join(dataDir, 'promotions.json'),
  orders: path.join(dataDir, 'orders.json'),
};

// Helper para ler dados
export function readData<T>(filePath: string): T[] {
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data);
}

// Helper para escrever dados
export function writeData<T>(filePath: string, data: T[]): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export function initDatabase() {
  console.log('📦 Inicializando banco de dados JSON...');
  
  // Em produção (Vercel), não tentar criar arquivos (filesystem read-only)
  if (process.env.NODE_ENV === 'production') {
    console.log('⚠️ Modo produção: usando sistema de arquivos read-only');
    return;
  }
  
  // Criar arquivos vazios se não existirem (apenas em dev)
  Object.values(dbPaths).forEach(filePath => {
    if (!fs.existsSync(filePath)) {
      writeData(filePath, []);
    }
  });
  
  console.log('✅ Banco de dados JSON inicializado!');
}
