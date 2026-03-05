import { MercadoPagoConfig, Payment } from 'mercadopago';
import dotenv from 'dotenv';
import path from 'path';

// Garantir que o .env seja carregado
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const mercadopago = new MercadoPagoConfig({
  accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN || '',
});

export interface PaymentData {
  orderId: string;
  amount: number;
  description: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  returnUrl: string;
}

export async function createPaymentPreference(paymentData: PaymentData) {
  try {
    const preference = {
      items: [
        {
          id: paymentData.orderId,
          title: paymentData.description,
          quantity: 1,
          unit_price: paymentData.amount,
        },
      ],
      payer: {
        name: paymentData.customerName,
        email: paymentData.customerEmail,
        phone: {
          area_code: '55',
          number: paymentData.customerPhone.replace(/\D/g, ''),
        },
      },
      back_urls: {
        success: `${paymentData.returnUrl}/confirmacao`,
        failure: `${paymentData.returnUrl}/checkout`,
        pending: `${paymentData.returnUrl}/checkout`,
      },
      auto_return: 'approved' as const,
      external_reference: paymentData.orderId,
      notification_url: `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/webhooks/mercadopago`,
    };

    const payment = new Payment(mercadopago);
    const response = await payment.create({ body: preference });

    return {
      preferenceId: response.id,
      initPoint: (response as any).init_point,
    };
  } catch (error) {
    console.error('Erro ao criar preferência de pagamento:', error);
    throw new Error('Falha ao processar pagamento');
  }
}

export async function getPaymentStatus(paymentId: string) {
  try {
    const payment = new Payment(mercadopago);
    const response = await payment.get({ id: paymentId });

    return {
      status: response.status,
      statusDetail: response.status_detail,
      orderId: response.external_reference,
    };
  } catch (error) {
    console.error('Erro ao obter status do pagamento:', error);
    throw new Error('Falha ao obter status do pagamento');
  }
}
