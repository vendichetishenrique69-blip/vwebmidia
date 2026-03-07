// ==================== SERVIDOR HANA NORI ====================
// Versão: 2.2 - Railway Environment Fix
// Última atualização: 2026-03-06 - Use env vars directly
// ===============================================================

// Carregar variáveis de ambiente PRIMEIRO, antes de qualquer import
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Apenas carregar .env files em DESENVOLVIMENTO
// Railway fornece variáveis via environment automaticamente
if (process.env.NODE_ENV !== 'production') {
  console.log('🔄 Modo DESENVOLVIMENTO - carregando .env...');
  let envPath = path.resolve(__dirname, '../.env.local');
  if (!fs.existsSync(envPath)) {
    envPath = path.resolve(__dirname, '../.env');
  }
  
  console.log('📝 Carregando .env de:', envPath);
  const result = dotenv.config({ path: envPath });
  
  if (result.error) {
    console.warn('⚠️ Arquivo .env não encontrado (ok para Railway)');
  } else {
    console.log('✅ Variáveis locais carregadas');
  }
} else {
  console.log('🚀 Modo PRODUÇÃO - usando variáveis de ambiente do Railway');
}

console.log('✅ Environment Config Summary:');
console.log('  - NODE_ENV:', process.env.NODE_ENV);
console.log('  - PORT:', process.env.PORT);
console.log('  - SUPABASE_URL:', process.env.SUPABASE_URL ? '✓' : '✗');
console.log('  - SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY ? '✓' : '✗');
console.log('  - SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? '✓' : '✗');

import express from 'express';
import cors from 'cors';
import { initDatabase } from './database/init';
import productsRouter from './routes/products';
import categoriesRouter from './routes/categories';
import couponsRouter from './routes/coupons';
import promotionsRouter from './routes/promotions';
import ordersRouter from './routes/orders';
import paymentRouter from './routes/payment';
import deliveryRouter from './routes/delivery';
import authRouter from './routes/auth';
import adminRouter from './routes/admin';

const app = express();
const PORT = process.env.PORT || 3001;
const PORT_NUM = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001;

// Middleware
app.use(cors());
app.use(express.json());

// SUPER SIMPLE TEST - This should always work
app.get('/test-simple', (req, res) => {
  res.send('OK - Simple Test Works!');
});

// Inicializar banco de dados
initDatabase();

// Root endpoint
app.get('/', (req, res) => {
  console.log('🔵 GET / called');
  res.json({ 
    message: 'Hana Nori Delivery API',
    version: '2.2-hot-fix',
    build: new Date('2026-03-06T20:00:00Z').toISOString(),
    status: 'running',
    timestamp: new Date().toISOString()
  });
});

console.log('📌 Registrando rotas:');
app.use('/api/auth', authRouter);
console.log('  ✅ /api/auth');
app.use('/api/admin', adminRouter);
console.log('  ✅ /api/admin');
app.use('/api/products', productsRouter);
console.log('  ✅ /api/products');
app.use('/api/categories', categoriesRouter);
console.log('  ✅ /api/categories');
app.use('/api/coupons', couponsRouter);
console.log('  ✅ /api/coupons');
app.use('/api/promotions', promotionsRouter);
console.log('  ✅ /api/promotions');
app.use('/api/orders', ordersRouter);
console.log('  ✅ /api/orders');
app.use('/api/payment', paymentRouter);
console.log('  ✅ /api/payment');
app.use('/api/delivery', deliveryRouter);
console.log('  ✅ /api/delivery');

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Debug endpoint
app.get('/debug', (req, res) => {
  res.json({ 
    env: process.env.NODE_ENV,
    port: PORT_NUM,
    supabase_url: process.env.SUPABASE_URL ? '✓' : '✗',
    version: '2.2-fix'
  });
});

// 404 Catch All
app.use((req, res) => {
  console.log(`❌ 404 Not Found: ${req.method} ${req.path}`);
  res.status(404).json({ error: 'Not Found', path: req.path, method: req.method });
});

// Iniciar servidor
const PORT_NUM = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001;
const server = app.listen(PORT_NUM, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT_NUM}`);
  console.log(`📍 http://localhost:${PORT_NUM}`);
  console.log(`🌍 NODE_ENV: ${process.env.NODE_ENV}`);
  console.log(`📊 Supabase conectado: ${process.env.SUPABASE_URL ? 'Sim ✓' : 'Não ✗'}`);
});

export default app;
