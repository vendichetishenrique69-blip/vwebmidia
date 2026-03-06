interface CalculateDeliveryRequest {
  restaurantAddress: string;
  customerAddress: string;
}

interface DeliveryInfo {
  distance: number;
  duration: string;
  fee: number;
  estimatedTime: string;
}

const calculateDeliveryFee = (distanceKm: number): number => {
  const BASE_FEE = 5.0; // Taxa base
  const PER_KM = 1.5;
  const MAX_FEE = 15.0;

  const fee = Math.min(BASE_FEE + distanceKm * PER_KM, MAX_FEE);
  return Math.round(fee * 100) / 100;
};

const calculateEstimatedTime = (durationMinutes: number): string => {
  // Adicionar tempo de preparo (30 min) + tempo de entrega
  const PREP_TIME = 30;
  const totalMinutes = PREP_TIME + durationMinutes;

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}min`;
  }
  return `${minutes}min`;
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
    const data: CalculateDeliveryRequest = await req.json();
    const googleMapsApiKey = Deno.env.get('GOOGLE_MAPS_API_KEY');

    if (!googleMapsApiKey) {
      throw new Error('Google Maps API key not configured');
    }

    // Chamar Google Maps Distance Matrix API
    const url = new URL('https://maps.googleapis.com/maps/api/distancematrix/json');
    url.searchParams.append('origins', data.restaurantAddress);
    url.searchParams.append('destinations', data.customerAddress);
    url.searchParams.append('key', googleMapsApiKey);
    url.searchParams.append('mode', 'driving');
    url.searchParams.append('language', 'pt-BR');

    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(`Google Maps API error: ${response.statusText}`);
    }

    const mapsData = await response.json();

    if (mapsData.status !== 'OK' || !mapsData.rows[0].elements[0]) {
      throw new Error('Invalid address or delivery not available');
    }

    const element = mapsData.rows[0].elements[0];

    if (element.status !== 'OK') {
      throw new Error('Delivery not available for this address');
    }

    const distanceMeters = element.distance.value;
    const durationSeconds = element.duration.value;

    const distanceKm = distanceMeters / 1000;
    const durationMinutes = Math.ceil(durationSeconds / 60);

    const deliveryFee = calculateDeliveryFee(distanceKm);
    const estimatedTime = calculateEstimatedTime(durationMinutes);

    const result: DeliveryInfo = {
      distance: Math.round(distanceKm * 10) / 10, // 1 casa decimal
      duration: element.duration.text,
      fee: deliveryFee,
      estimatedTime,
    };

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Delivery calculation error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro ao calcular entrega' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
});
