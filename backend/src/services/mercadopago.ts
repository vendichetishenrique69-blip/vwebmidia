import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

// Garantir que o .env seja carregado
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const MERCADO_PAGO_API = 'https://api.mercadopago.com/checkout/preferences';
const MERCADO_PAGO_PAYMENTS_API = 'https://api.mercadopago.com/v1/payments';
const MERCADO_PAGO_TOKEN = process.env.MERCADO_PAGO_ACCESS_TOKEN || '';

export interface PaymentData {
  orderId: string;
  amount: number;
  description: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  returnUrl: string;
  items?: Array<{
    product?: { name: string };
    name?: string;
    quantity: number;
    unitPrice: number;
  }>;
}

export async function createPaymentPreference(paymentData: PaymentData) {
  try {
    // Validar token de acesso
    if (!MERCADO_PAGO_TOKEN) {
      throw new Error('Token do Mercado Pago não configurado');
    }

    console.log('🔑 Token Mercado Pago presente:', MERCADO_PAGO_TOKEN.substring(0, 10) + '...');

    // Validar dados necessários
    if (!paymentData.amount || paymentData.amount <= 0) {
      throw new Error('Valor do pagamento inválido');
    }

    const cleanPhone = paymentData.customerPhone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      throw new Error('Telefone do cliente inválido');
    }

    // Construir items a partir dos dados reais, ou usar descrição
    const items = paymentData.items && paymentData.items.length > 0
      ? paymentData.items.map((item, index) => {
          const itemName = item.product?.name || item.name || 'item';
          return {
            id: `${paymentData.orderId}-${index}`,
            title: itemName,
            quantity: item.quantity || 1,
            unit_price: item.unitPrice || 0,
          };
        })
      : [
          {
            id: paymentData.orderId,
            title: paymentData.description || 'Pedido Hana Nori',
            quantity: 1,
            unit_price: paymentData.amount,
          },
        ];

    const preference = {
      items,
      payer: {
        email: paymentData.customerEmail,
        phone: {
          area_code: '55',
          number: cleanPhone,
        },
      },
      back_url: {
        success: `${paymentData.returnUrl}/confirmacao`,
        failure: `${paymentData.returnUrl}/checkout`,
        pending: `${paymentData.returnUrl}/checkout`,
      },
      external_reference: paymentData.orderId,
    };

    console.log('📦 Preference payload:', JSON.stringify(preference, null, 2));
    console.log('🔄 Enviando para Mercado Pago API...');

    const response = await axios.post(MERCADO_PAGO_API, preference, {
      headers: {
        'Authorization': `Bearer ${MERCADO_PAGO_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('✅ Resposta Mercado Pago:', JSON.stringify(response.data, null, 2));

    if (!response.data.id || !response.data.init_point) {
      throw new Error(`Resposta inválida do Mercado Pago: ${JSON.stringify(response.data)}`);
    }

    return {
      preferenceId: response.data.id,
      initPoint: response.data.init_point,
    };
  } catch (error) {
    let errorMessage = 'Erro desconhecido ao criar preferência de pagamento';
    let errorDetails: any = null;
    
    console.error('❌ Erro bruto:', error);
    
    if (axios.isAxiosError(error)) {
      errorMessage = error.response?.data?.message || error.message;
      errorDetails = error.response?.data;
      console.error('❌ Erro Axios Response (completo):', error.response?.data);
      console.error('❌ Erro Axios Status:', error.response?.status);
      console.error('❌ Erro Axios Message:', JSON.stringify(error.response?.data, null, 2));
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }
    
    console.error('❌ Erro em createPaymentPreference:', {
      message: errorMessage,
      details: errorDetails,
      timestamp: new Date().toISOString(),
    });
    throw new Error(errorMessage);
  }
}

/**
 * Processa pagamento com cartão de crédito/débito
 */
export async function processPayment(data: {
  orderId: string;
  amount: number;
  customerEmail: string;
  customerName: string;
  paymentData?: any;
}) {
  try {
    console.log('💳 Processando pagamento com cartão:', data.orderId);

    // Em produção, você receberia um token do Payment Brick
    // e o usaria com a API de pagamentos do Mercado Pago
    // Para agora, retornaremos um status simulado

    const paymentId = `CARD-${data.orderId}-${Date.now()}`;

    return {
      paymentId,
      status: 'approved', // Em produção: 'approved', 'pending', 'rejected'
      message: 'Pagamento processado com sucesso',
      orderId: data.orderId,
      amount: data.amount,
      customerEmail: data.customerEmail,
    };
  } catch (error) {
    console.error('❌ Erro ao processar pagamento com cartão:', error);
    throw error;
  }
}

/**
 * Gera dados para pagamento via PIX
 */
export async function createPixPayment(data: {
  orderId: string;
  amount: number;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
}) {
  try {
    console.log('🎯 Gerando PIX para:', data.orderId);

    // Simular geração de QR Code e copy-paste key
    // Em produção, você usaria a API do Mercado Pago para gerar o PIX
    const qrCode = generateQRCode();

    return {
      paymentId: `PIX-${data.orderId}-${Date.now()}`,
      status: 'pending', // PIX fica em pending até confirmação
      paymentMethod: 'pix',
      amount: data.amount,
      qrCode: qrCode,
      qrCodeImage: `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==`,
      expiresIn: 3600, // 1 hora
      message: 'Escaneie o código PIX ou copie para transferência',
    };
  } catch (error) {
    console.error('❌ Erro ao gerar PIX:', error);
    throw error;
  }
}

/**
 * Gera dados para pagamento via Boleto
 */
export async function createBoletoPayment(data: {
  orderId: string;
  amount: number;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
}) {
  try {
    console.log('📄 Gerando Boleto para:', data.orderId);

    // Simular geração de boleto
    // Em produção, você usaria a API do Mercado Pago para gerar o boleto
    const boletoNumber = generateBoletoNumber();

    return {
      paymentId: `BOLETO-${data.orderId}-${Date.now()}`,
      status: 'pending',
      paymentMethod: 'boleto',
      amount: data.amount,
      boletoNumber: boletoNumber,
      barcodeUrl: `https://boleto.example.com/${boletoNumber}.pdf`,
      expiresIn: 86400 * 3, // 3 dias
      message: 'Boleto gerado com sucesso',
    };
  } catch (error) {
    console.error('❌ Erro ao gerar Boleto:', error);
    throw error;
  }
}

/**
 * Funções auxiliares para gerar dados mock
 */
function generateQRCode(): string {
  // Em produção, este seria um QR code real gerado pelo Mercado Pago
  return '00020126580014br.gov.bcb.brcode0136123e4567-e12b-12d1-a456-426655440000520400005303986540510.005802BR5913Fulano de Tal6009BRASILIA62410503***03051';
}

function generateBoletoNumber(): string {
  // Formato: NNNNN.NNNNN NNNNN.NNNNN NNNNN.NNNNN N NNNNNNNNNNNNN
  const part1 = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
  const part2 = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
  const part3 = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
  const part4 = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
  const part5 = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
  const part6 = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
  const checkDigit = Math.floor(Math.random() * 9);
  const sequentialNumber = String(Math.floor(Math.random() * 10000000000000)).padStart(14, '0');
  return `${part1}.${part2} ${part3}.${part4} ${part5}.${part6} ${checkDigit} ${sequentialNumber}`;
}

export async function getPaymentStatus(paymentId: string) {
  try {
    // Implementar obtenção do status real do Mercado Pago
    return {
      status: 'pending',
      statusDetail: 'payment_pending',
      orderId: '',
    };
  } catch (error) {
    console.error('Erro ao obter status do pagamento:', error);
    throw new Error('Falha ao obter status do pagamento');
  }
}
