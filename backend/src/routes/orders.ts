import { Router } from 'express';
import { dbPaths, readData, writeData } from '../database/init';
import crypto from 'crypto';

const router = Router();

interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  street: string;
  number: string;
  neighborhood: string;
  complement?: string;
  payment_method: string;
  subtotal: number;
  delivery_fee: number;
  discount: number;
  total: number;
  coupon_code?: string;
  status: string;
  created_at: string;
  updated_at: string;
  items?: any[];
}

// GET /api/orders - Listar todos os pedidos
router.get('/', (req, res) => {
  try {
    const { status, limit = 50 } = req.query;
    
    let orders = readData<Order>(dbPaths.orders);
    
    if (status) {
      orders = orders.filter(o => o.status === status);
    }
    
    orders = orders
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, Number(limit));
    
    res.json(orders);
  } catch (error) {
    console.error('Erro ao buscar pedidos:', error);
    res.status(500).json({ error: 'Erro ao buscar pedidos' });
  }
});

// GET /api/orders/:id - Buscar pedido por ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const orders = readData<Order>(dbPaths.orders);
    const order = orders.find(o => o.id === id);
    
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
router.post('/', (req, res) => {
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
    
    // Gerar ID único para o pedido
    const orderId = crypto.randomBytes(8).toString('hex');
    
    const newOrder: Order = {
      id: orderId,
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
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      items
    };
    
    const orders = readData<Order>(dbPaths.orders);
    orders.push(newOrder);
    writeData(dbPaths.orders, orders);
    
    res.status(201).json({ 
      success: true, 
      orderId,
      order: newOrder
    });
  } catch (error) {
    console.error('Erro ao criar pedido:', error);
    res.status(500).json({ error: 'Erro ao criar pedido' });
  }
});

// PATCH /api/orders/:id/status - Atualizar status do pedido
router.patch('/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const validStatuses = ['received', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Status inválido' });
    }
    
    const orders = readData<Order>(dbPaths.orders);
    const orderIndex = orders.findIndex(o => o.id === id);
    
    if (orderIndex === -1) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    
    orders[orderIndex].status = status;
    orders[orderIndex].updated_at = new Date().toISOString();
    
    writeData(dbPaths.orders, orders);
    
    res.json(orders[orderIndex]);
  } catch (error) {
    console.error('Erro ao atualizar status:', error);
    res.status(500).json({ error: 'Erro ao atualizar status' });
  }
});

// GET /api/orders/:id/tracking - Obter status de rastreamento
router.get('/:id/tracking', (req, res) => {
  try {
    const { id } = req.params;
    const orders = readData<Order>(dbPaths.orders);
    const order = orders.find(o => o.id === id);
    
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    
    const statusMap: { [key: string]: number } = {
      'received': 1,
      'preparing': 2,
      'out_for_delivery': 3,
      'delivered': 4,
      'cancelled': 0
    };
    
    const currentStep = statusMap[order.status] || 0;
    
    const steps = [
      { label: 'Pedido recebido', emoji: '📋', done: currentStep >= 1 },
      { label: 'Preparando', emoji: '👨‍🍳', done: currentStep >= 2 },
      { label: 'Saiu para entrega', emoji: '🛵', done: currentStep >= 3 },
      { label: 'Entregue', emoji: '✅', done: currentStep >= 4 },
    ];
    
    res.json({
      orderId: id,
      status: order.status,
      steps,
      createdAt: order.created_at,
      updatedAt: order.updated_at
    });
  } catch (error) {
    console.error('Erro ao buscar rastreamento:', error);
    res.status(500).json({ error: 'Erro ao buscar rastreamento' });
  }
});

export default router;

