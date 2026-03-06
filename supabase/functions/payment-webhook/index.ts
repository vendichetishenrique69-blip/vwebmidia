import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.43.4';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Missing Supabase configuration');
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

interface MercadoPagoNotification {
  topic: string;
  id: string;
  action: string;
}

interface PaymentData {
  id: string;
  status: string;
  external_reference: string;
  transaction_details?: {
    total_paid_amount: number;
  };
}

const getPaymentData = async (paymentId: string): Promise<PaymentData | null> => {
  // Aqui você buscaria os dados reais do Mercado Pago
  // Por enquanto, retornaremos null para evitar erros
  return null;
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'authorization, content-type',
      },
    });
  }

  try {
    const notification: MercadoPagoNotification = await req.json();

    // Apenas processar notificações de pagamento
    if (notification.topic !== 'payment') {
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Buscar dados do pagamento no Mercado Pago
    const paymentData = await getPaymentData(notification.id);

    if (!paymentData) {
      console.warn(`Payment data not found for ID: ${notification.id}`);
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const orderId = paymentData.external_reference;
    let orderStatus = 'pending';

    // Mapear status do Mercado Pago para nosso status
    switch (paymentData.status) {
      case 'approved':
      case 'processed':
        orderStatus = 'confirmed';
        break;
      case 'rejected':
        orderStatus = 'cancelled';
        break;
      case 'pending':
        orderStatus = 'pending_payment';
        break;
      case 'in_process':
        orderStatus = 'pending_payment';
        break;
      default:
        orderStatus = 'pending';
    }

    // Atualizar pedido
    const { error } = await supabase
      .from('orders')
      .update({
        status: orderStatus,
        payment_status: paymentData.status,
        payment_id: paymentData.id,
      })
      .eq('id', orderId);

    if (error) {
      console.error('Error updating order:', error);
      throw error;
    }

    console.log(`Order ${orderId} updated to status: ${orderStatus}`);

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Webhook error' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
});
