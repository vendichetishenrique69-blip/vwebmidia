import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.43.4';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const mercadoPagoToken = Deno.env.get('MERCADOPAGO_ACCESS_TOKEN');

if (!supabaseUrl || !supabaseServiceRoleKey || !mercadoPagoToken) {
  throw new Error('Missing configuration');
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

interface PaymentRequest {
  orderId: string;
  amount: number;
  description: string;
  payerEmail: string;
  installments?: number;
}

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
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const data: PaymentRequest = await req.json();

    // Criar preferência de pagamento no Mercado Pago
    const preferenceData = {
      items: [
        {
          title: `Pedido #${data.orderId}`,
          description: data.description,
          unit_price: data.amount,
          quantity: 1,
          currency_id: 'BRL',
        },
      ],
      payer: {
        email: data.payerEmail,
      },
      back_urls: {
        success: `${Deno.env.get('FRONTEND_URL') || 'http://localhost:5173'}/confirmation/${data.orderId}`,
        failure: `${Deno.env.get('FRONTEND_URL') || 'http://localhost:5173'}/checkout`,
        pending: `${Deno.env.get('FRONTEND_URL') || 'http://localhost:5173'}/tracking/${data.orderId}`,
      },
      auto_return: 'approved',
      external_reference: data.orderId,
      installments: data.installments || 1,
    };

    const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${mercadoPagoToken}`,
      },
      body: JSON.stringify(preferenceData),
    });

    if (!response.ok) {
      throw new Error(`Mercado Pago error: ${response.statusText}`);
    }

    const preference = await response.json();

    // Atualizar pedido com o ID da preferência
    await supabase
      .from('orders')
      .update({ mercado_pago_preference_id: preference.id })
      .eq('id', data.orderId);

    return new Response(
      JSON.stringify({
        success: true,
        preference_id: preference.id,
        init_point: preference.init_point,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Payment error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro ao processar pagamento' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
});
