import { Router, Request, Response } from 'express';
import { createPaymentPreference, processPayment, createBoletoPayment, createPixPayment } from '../services/mercadopago';
import { getDistanceFromAddress, getAutocompleteAddress, calculateDeliveryFeeFromDistance } from '../services/googlemaps';

const router = Router();

// POST /api/payment/create - Criar preferência de pagamento (LEGADO - uso anterior)
router.post('/create', async (req: Request, res: Response) => {
  try {
    const {
      orderId,
      amount,
      customerName,
      customerEmail,
      customerPhone,
      items,
    } = req.body;

    console.log('📋 Requisição de pagamento recebida:', {
      orderId,
      amount,
      customerName,
      customerEmail,
      customerPhone,
      itemsCount: items?.length || 0,
    });

    if (!orderId || !amount || !customerName || !customerEmail || !customerPhone) {
      const missingFields = [];
      if (!orderId) missingFields.push('orderId');
      if (!amount) missingFields.push('amount');
      if (!customerName) missingFields.push('customerName');
      if (!customerEmail) missingFields.push('customerEmail');
      if (!customerPhone) missingFields.push('customerPhone');
      
      console.warn('⚠️ Campos obrigatórios faltando:', missingFields);
      return res.status(400).json({ 
        error: `Dados incompletos: ${missingFields.join(', ')}` 
      });
    }

    const description = items
      ?.map((item: any) => {
        const itemName = item.product?.name || item.name || 'item';
        const quantity = item.quantity || 1;
        return `${quantity}x ${itemName}`;
      })
      .join(', ') || 'Pedido Hana Nori';

    console.log('🔄 Criando preferência de pagamento...');

    const result = await createPaymentPreference({
      orderId,
      amount,
      description,
      customerName,
      customerEmail,
      customerPhone,
      items,
      returnUrl: process.env.FRONTEND_URL || 'http://localhost:8080',
    });

    console.log('✅ Preferência criada com sucesso:', result);
    res.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao processar pagamento';
    console.error('❌ Erro ao criar pagamento:', errorMessage);
    res.status(500).json({ 
      error: errorMessage,
    });
  }
});

// POST /api/payment/process - Processar diferentes métodos de pagamento
router.post('/process', async (req: Request, res: Response) => {
  try {
    const {
      orderId,
      amount,
      paymentMethod,
      customerName,
      customerEmail,
      customerPhone,
      items,
      paymentData,
    } = req.body;

    console.log(`💳 Processando pagamento [${paymentMethod}]:`, {
      orderId,
      amount,
      paymentMethod,
      customerName,
      customerEmail,
    });

    if (!orderId || !amount || !paymentMethod || !customerEmail) {
      return res.status(400).json({
        error: 'Dados incompletos para processar pagamento',
        received: { orderId, amount, paymentMethod, customerEmail },
      });
    }

    let result: any = null;

    switch (paymentMethod) {
      case 'card':
      case 'credit':
      case 'debit':
        console.log('💳 Processando pagamento com cartão...');
        result = await processPayment({
          orderId,
          amount,
          customerEmail,
          customerName,
          paymentData,
        });
        break;

      case 'pix':
        console.log('🎯 Gerando PIX...');
        result = await createPixPayment({
          orderId,
          amount,
          customerEmail,
          customerName,
          customerPhone,
        });
        break;

      case 'boleto':
        console.log('📄 Gerando Boleto...');
        result = await createBoletoPayment({
          orderId,
          amount,
          customerEmail,
          customerName,
          customerPhone,
        });
        break;

      case 'cash':
        console.log('💵 Registrando pagamento em dinheiro...');
        result = {
          paymentId: `CASH-${orderId}-${Date.now()}`,
          status: 'pending',
          paymentMethod: 'cash',
          amount,
          message: 'Pagamento em dinheiro na entrega',
        };
        break;

      default:
        return res.status(400).json({
          error: `Método de pagamento não suportado: ${paymentMethod}`,
        });
    }

    console.log(`✅ Pagamento [${paymentMethod}] processado:`, result);
    res.json(result);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao processar pagamento';
    console.error(`❌ Erro ao processar pagamento [${req.body.paymentMethod}]:`, errorMessage);
    res.status(500).json({
      error: errorMessage,
      paymentMethod: req.body.paymentMethod,
    });
  }
});

// POST /api/payment/webhook - Webhook do Mercado Pago
router.post('/webhook', (req: Request, res: Response) => {
  try {
    const { id, topic, resource } = req.query;

    console.log('🔔 Webhook recebido:', { topic, id });

    if (topic === 'payment') {
      console.log('💳 Notificação de pagamento:', id);
      // TODO: Atualizar status do pedido no banco de dados
      // TODO: Enviar notificação para o cliente
    }

    res.json({ status: 'received' });
  } catch (error) {
    console.error('❌ Erro no webhook:', error);
    res.status(500).json({ error: 'Erro ao processar webhook' });
  }
});

export default router;
