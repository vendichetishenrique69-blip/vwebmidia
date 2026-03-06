import { Router } from 'express';
import { getAllOrders, getOrderById, createOrder, updateOrderStatus, supabase } from '../services/orders';

const router = Router();

// Health check - Antes de qualquer outra rota
router.get('/health', async (req, res) => {
  try {
    console.log('🏥 Health check para orders');
    
    // Tentar uma query simples no Supabase
    const { error } = await supabase.from('whatsapp_orders').select('count').limit(0).single();
    
    if (error) {
      console.log('❌ Erro no Supabase:', error.message);
      return res.status(200).json({ 
        status: 'error',
        message: 'Supabase connection failed',
        error: error.message
      });
    }
    
    console.log('✅ Supabase OK');
    return res.json({ 
      status: 'ok',
      message: 'Orders service and Supabase connected',
      database: 'whatsapp_orders',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Health check error:', error);
    res.status(200).json({ 
      status: 'error',
      message: String(error)
    });
  }
});

// GET /api/orders - Listar todos os pedidos
router.get('/', async (req, res) => {
  try {
    console.log('🔍 GET /api/orders - Listando pedidos');
    const orders = await getAllOrders();
    res.json(orders);
  } catch (error) {
    console.error('Erro ao buscar pedidos:', error);
    res.status(500).json({ error: 'Erro ao buscar pedidos' });
  }
});

// GET /api/orders/:id - Buscar pedido por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const order = await getOrderById(id);
    
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    
    res.json(order);
  } catch (error) {
    console.error('Erro ao buscar pedido:', error);
    res.status(500).json({ error: 'Erro ao buscar pedido' });
  }
});

// POST /api/orders - Criar novo pedido
router.post('/', async (req, res) => {
  try {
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
    
    // Validações básicas
    if (!customerName || !customerPhone || !street || !number || !neighborhood) {
      return res.status(400).json({ error: 'Dados de entrega incompletos' });
    }
    
    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Pedido deve conter ao menos um item' });
    }
    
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
      console.error('Falha ao criar pedido no banco - createOrder retornou null');
      return res.status(500).json({ error: 'Erro ao criar pedido no banco de dados' });
    }

    res.status(201).json(newOrder);
  } catch (error) {
    console.error('Erro ao criar pedido:', error);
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

