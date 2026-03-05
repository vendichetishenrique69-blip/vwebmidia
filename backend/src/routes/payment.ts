import { Router, Request, Response } from 'express';
import { createPaymentPreference } from '../services/mercadopago';
import { getDistanceFromAddress, getAutocompleteAddress, calculateDeliveryFeeFromDistance } from '../services/googlemaps';

const router = Router();

// POST /api/payment/create - Criar preferência de pagamento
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

    if (!orderId || !amount || !customerName || !customerEmail || !customerPhone) {
      return res.status(400).json({ error: 'Dados incompletos' });
    }

    const description = items
      ?.map((item: any) => `${item.quantity}x ${item.name}`)
      .join(', ') || 'Pedido Hana Nori';

    const result = await createPaymentPreference({
      orderId,
      amount,
      description,
      customerName,
      customerEmail,
      customerPhone,
      returnUrl: process.env.FRONTEND_URL || 'http://localhost:8080',
    });

    res.json(result);
  } catch (error) {
    console.error('Erro ao criar pagamento:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : 'Erro ao processar' });
  }
});

// POST /api/payment/webhook - Webhook do Mercado Pago
router.post('/webhook', (req: Request, res: Response) => {
  try {
    const { id, topic, resource } = req.query;

    // Validar assinatura (implementar validação real com Mercado Pago)
    if (topic === 'payment') {
      console.log('Pagamento recebido:', id);
      // TODO: Atualizar status do pedido no banco de dados
      // TODO: Enviar notificação para o cliente
    }

    res.json({ status: 'received' });
  } catch (error) {
    console.error('Erro no webhook:', error);
    res.status(500).json({ error: 'Erro ao processar webhook' });
  }
});

export default router;
