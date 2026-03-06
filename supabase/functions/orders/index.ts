import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.43.4';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Missing Supabase configuration');
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

// Serv: Calcular taxa de entrega com base na distância
async function calculateDeliveryFee(distance: number): Promise<number> {
  const BASE_FEE = 5.0; // Taxa base em reais
  const PER_KM = 1.5; // Custo por km
  const MAX_FEE = 15.0; // Taxa máxima

  const fee = Math.min(BASE_FEE + distance * PER_KM, MAX_FEE);
  return Math.round(fee * 100) / 100; // Arredondar para 2 casas decimais
}

Deno.serve(async (req) => {
  // CORS headers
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
      return new Response('Unauthorized', { status: 401 });
    }

    const token = authHeader.replace('Bearer ', '');

    // Verificar se o usuário existe
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return new Response('Unauthorized', { status: 401 });
    }

    const body = await req.json();
    const { items, deliveryAddress, distance, notes, couponCode } = body;

    // Validar
    if (!items || !Array.isArray(items) || items.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Items inválidos' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Calcular total dos itens
    let itemsTotal = 0;
    for (const item of items) {
      const { data: product, error } = await supabase
        .from('products')
        .select('price')
        .eq('id', item.productId)
        .single();

      if (error || !product) {
        return new Response(
          JSON.stringify({ error: `Produto ${item.productId} não encontrado` }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      itemsTotal += product.price * item.quantity;
    }

    // Calcular taxa de entrega
    const deliveryFee = await calculateDeliveryFee(distance || 0);

    // Aplicar cupom se fornecido
    let discount = 0;
    if (couponCode) {
      const { data: coupon } = await supabase
        .from('coupons')
        .select('discount_percent, discount_fixed')
        .eq('code', couponCode.toUpperCase())
        .eq('active', true)
        .single();

      if (coupon) {
        if (coupon.discount_percent) {
          discount = (itemsTotal * coupon.discount_percent) / 100;
        } else if (coupon.discount_fixed) {
          discount = coupon.discount_fixed;
        }
      }
    }

    const subtotal = itemsTotal;
    const total = subtotal + deliveryFee - discount;

    // Criar pedido
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([
        {
          user_id: user.id,
          status: 'pending',
          total: total,
          delivery_fee: deliveryFee,
          delivery_address: deliveryAddress,
          notes,
          subtotal,
          discount,
        },
      ])
      .select()
      .single();

    if (orderError) {
      console.error('Error creating order:', orderError);
      return new Response(
        JSON.stringify({ error: 'Erro ao criar pedido' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        order,
        summary: {
          itemsTotal: subtotal,
          deliveryFee,
          discount,
          total,
        },
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro desconhecido' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
