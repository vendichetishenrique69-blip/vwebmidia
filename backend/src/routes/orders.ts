import { Router } from 'express';
import { getAllOrders, getOrderById, createOrder, updateOrderStatus, supabase } from '../services/orders';

const router = Router();

// ⚠️ CRITICAL: Must define specific routes BEFORE generic :id routes
// Order matters - Express evaluates routes in order defined

// Debug endpoint
router.get('/debug', async (req, res) => {
  res.json({
    status: 'debug',
    env: {
      NODE_ENV: process.env.NODE_ENV,
      SUPABASE_URL: process.env.SUPABASE_URL ? 'SET' : 'NOT SET',
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SET' : 'NOT SET'
    },
    message: 'Debug info'
  });
});

// Health check
router.get('/health', async (req, res) => {
  try {
    console.log('✅ Health check for orders endpoint');
    
    const { data, error } = await supabase
      .from('whatsapp_orders')
      .select('count')
      .limit(1);
    
    if (error) {
      console.error('❌ Supabase error:', error);
      return res.json({ 
        status: 'error',
        message: error.message
      });
    }
    
    console.log('✅ Supabase connected OK');
    res.json({ 
      status: 'ok',
      message: 'Ready',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Health check exception:', error);
    res.json({ 
      status: 'error',
      message: String(error)
    });
  }
});

// GET /api/orders - List all orders  
router.get('/', async (req, res) => {
  try {
    console.log('📦 GET /api/orders - list all');
    const orders = await getAllOrders();
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Error fetching orders' });
  }
});

// GET /api/orders/:id - Get order by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const order = await getOrderById(id);
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Error fetching order' });
  }
});

// DEBUG: Test endpoint
router.get('/test-debug', async (req, res) => {
  res.json({
    message: 'Test debug endpoint',
    env: {
      NODE_ENV: process.env.NODE_ENV,
      SUPABASE_URL: process.env.SUPABASE_URL?.substring(0, 40),
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SET' : 'NOT SET'
    }
  });
});

// POST /api/orders - Criar novo pedido
router.post('/', async (req, res) => {
  try {
    console.log('📝 POST /api/orders - Raw body:', req.body);
    
    const {
      customerName,
      customerPhone,
      street,
      number,
      neighborhood,
      complement,
      paymentMethod,
      items,
      subtotal,
      deliveryFee,
      discount,
      total,
      couponCode
    } = req.body;
    
    console.log('📝 Parsed fields:', {
      customerName: !!customerName,
      customerPhone: !!customerPhone,
      street: !!street,
      number: !!number,
      neighborhood: !!neighborhood,
      paymentMethod: !!paymentMethod,
      items: items?.length || 0,
      subtotal,
      deliveryFee,
      total
    });
    
    // Validações básicas
    if (!customerName || !customerPhone || !street || !number || !neighborhood) {
      console.log('❌ Validação falhou - dados incompletos');
      return res.status(400).json({ error: 'Dados de entrega incompletos' });
    }
    
    if (!items || items.length === 0) {
      console.log('❌ Validação falhou - items vazio');
      return res.status(400).json({ error: 'Pedido deve conter ao menos um item' });
    }
    
    console.log('✅ Validações passaram. Chamando createOrder...');
    
    const newOrder = await createOrder({
      customer_name: customerName,
      customer_phone: customerPhone,
      street,
      number,
      neighborhood,
      complement,
      payment_method: paymentMethod,
      subtotal,
      delivery_fee: deliveryFee,
      discount: discount || 0,
      total,
      coupon_code: couponCode,
      status: 'received',
      items
    });

    if (!newOrder) {
      console.error('❌ Falha ao criar pedido - createOrder retornou null');
      return res.status(500).json({ error: 'Erro ao criar pedido no banco de dados' });
    }

    console.log('✅ Pedido criado com sucesso:', newOrder.id);
    res.status(201).json(newOrder);
  } catch (error) {
    console.error('❌ Erro ao criar pedido (catch):', error);
    res.status(500).json({ error: 'Erro ao criar pedido', details: String(error) });
  }
});

// PATCH /api/orders/:id/status - Atualizar status do pedido
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status é obrigatório' });
    }

    const validStatuses = ['received', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Status inválido' });
    }

    const updated = await updateOrderStatus(id, status);

    if (!updated) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    res.json(updated);
  } catch (error) {
    console.error('Erro ao atualizar status:', error);
    res.status(500).json({ error: 'Erro ao atualizar status' });
  }
});

// GET /api/orders/:id/tracking - Obter status de rastreamento
router.get('/:id/tracking', async (req, res) => {
  try {
    const { id } = req.params;
    const order = await getOrderById(id);
    
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    
    res.json({
      id: order.id,
      status: order.status,
      customerName: order.customer_name,
      items: order.items
    });
  } catch (error) {
    console.error('Erro ao buscar rastreamento:', error);
    res.status(500).json({ error: 'Erro ao buscar rastreamento' });
  }
});

export default router;

