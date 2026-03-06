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
    // Validar token de acesso
    if (!process.env.MERCADO_PAGO_ACCESS_TOKEN) {
      throw new Error('Token do Mercado Pago não configurado. Verifique a variável MERCADO_PAGO_ACCESS_TOKEN');
    }

    // Validar dados necessários
    if (!paymentData.amount || paymentData.amount <= 0) {
      throw new Error('Valor do pagamento inválido');
    }

    const cleanPhone = paymentData.customerPhone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      throw new Error('Telefone do cliente inválido');
    }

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
          number: cleanPhone,
        },
      },
      back_urls: {
        success: `${paymentData.returnUrl}/confirmacao`,
        failure: `${paymentData.returnUrl}/checkout`,
        pending: `${paymentData.returnUrl}/checkout`,
      },
      auto_return: 'approved' as const,
      external_reference: paymentData.orderId,
      notification_url: `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/payment/webhook`,
    };

    const payment = new Payment(mercadopago);
    const response = await payment.create({ body: preference });

    if (!response.id || !(response as any).init_point) {
      throw new Error('Resposta inválida do Mercado Pago: faltam campos necessários');
    }

    return {
      preferenceId: response.id,
      initPoint: (response as any).init_point,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao criar preferência de pagamento';
    console.error('Erro ao criar preferência de pagamento:', {
      error: errorMessage,
      stack: error instanceof Error ? error.stack : null,
      timestamp: new Date().toISOString(),
    });
    throw new Error(errorMessage);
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
