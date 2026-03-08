import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

// Garantir que o .env seja carregado
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || '';

// Log para debug (remover em produção)
if (!GOOGLE_MAPS_API_KEY) {
  console.error('⚠️  GOOGLE_MAPS_API_KEY não está configurada!');
} else {
  console.log('✅ Google Maps API Key carregada');
}

export interface LocationCoords {
  lat: number;
  lng: number;
}

export interface DeliveryDistance {
  distance: number; // em km
  duration: number; // em minutos
  address: string;
}

// Restaurante fixo (substitua pelas coordenadas reais)
const RESTAURANT_LOCATION: LocationCoords = {
  lat: -27.5975, // Exemplo: Brusque, SC
  lng: -48.9399,
};

export async function getDistanceFromAddress(address: string): Promise<DeliveryDistance> {
  try {
    if (!GOOGLE_MAPS_API_KEY) {
      throw new Error('Google Maps API Key não configurada no servidor');
    }

    // Primeiro, fazer geocoding do endereço
    const geocodingResponse = await axios.get(
      'https://maps.googleapis.com/maps/api/geocode/json',
      {
        params: {
          address,
          key: GOOGLE_MAPS_API_KEY,
        },
      }
    );

    if (geocodingResponse.data.status === 'REQUEST_DENIED') {
      throw new Error(`Google Maps API: ${geocodingResponse.data.error_message}`);
    }

    if (!geocodingResponse.data.results.length) {
      throw new Error('Endereço não encontrado');
    }

    const deliveryLocation = geocodingResponse.data.results[0].geometry.location;

    // Depois, calcular distância
    const distanceResponse = await axios.get(
      'https://maps.googleapis.com/maps/api/distancematrix/json',
      {
        params: {
          origins: `${RESTAURANT_LOCATION.lat},${RESTAURANT_LOCATION.lng}`,
          destinations: `${deliveryLocation.lat},${deliveryLocation.lng}`,
          key: GOOGLE_MAPS_API_KEY,
          units: 'metric',
        },
      }
    );

    const result = distanceResponse.data.rows[0].elements[0];

    if (result.status === 'NOT_FOUND' || result.status === 'ZERO_RESULTS') {
      throw new Error('Distância não pode ser calculada');
    }

    const distanceKm = result.distance.value / 1000;
    const durationMinutes = Math.ceil(result.duration.value / 60);

    // Validar se está dentro da área de entrega (máx 25km)
    if (distanceKm > 25) {
      throw new Error('Endereço fora da área de entrega');
    }

    return {
      distance: parseFloat(distanceKm.toFixed(2)),
      duration: durationMinutes,
      address: geocodingResponse.data.results[0].formatted_address,
    };
  } catch (error) {
    console.error('❌ Erro ao calcular distância:', error);
    if (axios.isAxiosError(error)) {
      const errorMessage = error.response?.data?.error_message || error.message;
      throw new Error(errorMessage || 'Erro ao calcular distância');
    }
    throw error;
  }
}

export async function getAutocompleteAddress(input: string) {
  try {
    if (!GOOGLE_MAPS_API_KEY) {
      throw new Error('Google Maps API Key não configurada no servidor');
    }

    const response = await axios.get(
      'https://maps.googleapis.com/maps/api/place/autocomplete/json',
      {
        params: {
          input,
          key: GOOGLE_MAPS_API_KEY,
          components: 'country:br', // Limitar a Brasil
        },
      }
    );

    if (response.data.status === 'REQUEST_DENIED') {
      throw new Error(`Google Maps API: ${response.data.error_message}`);
    }

    return response.data.predictions.map((prediction: any) => ({
      placeId: prediction.place_id,
      description: prediction.description,
      mainText: prediction.main_text,
    }));
  } catch (error) {
    console.error('❌ Erro ao buscar endereços sugeridos:', error);
    if (axios.isAxiosError(error)) {
      const errorMessage = error.response?.data?.error_message || error.message;
      throw new Error(errorMessage || 'Erro ao buscar endereços');
    }
    throw error;
  }
}

export function calculateDeliveryFeeFromDistance(distanceKm: number): number {
  // Fórmula customizável (substitua pela suas regras)
  const baseFee = 5.0; // Taxa base
  const perKm = 2.0; // Taxa por km

  if (distanceKm <= 3) {
    return baseFee;
  }

  return parseFloat((baseFee + (distanceKm - 3) * perKm).toFixed(2));
}
// Reverse Geocoding - Transformar coordenadas em endereço
export async function getReverseGeocode(lat: number, lng: number) {
  try {
    if (!GOOGLE_MAPS_API_KEY) {
      throw new Error('Google Maps API Key não configurada no servidor');
    }

    console.log(`🔍 Buscando endereço para coordenadas: ${lat}, ${lng}`);

    const response = await axios.get(
      'https://maps.googleapis.com/maps/api/geocode/json',
      {
        params: {
          latlng: `${lat},${lng}`,
          key: GOOGLE_MAPS_API_KEY,
          language: 'pt-BR',
        },
      }
    );

    console.log(`📡 Resposta da API Google Maps:`, response.data.status);

    if (response.data.status === 'REQUEST_DENIED') {
      console.error('❌ Erro da API:', response.data.error_message);
      throw new Error(`Google Maps API: ${response.data.error_message}`);
    }

    if (!response.data.results.length) {
      throw new Error('Endereço não encontrado para as coordenadas fornecidas');
    }

    const result = response.data.results[0];
    const address_components = result.address_components;
    
    let street = '';
    let number = '';
    let neighborhood = '';
    let city = '';
    let state = '';
    let zipCode = '';

    // Extrair componentes do endereço
    for (const component of address_components) {
      const types = component.types;
      
      if (types.includes('route')) {
        street = component.long_name;
      }
      if (types.includes('street_number')) {
        number = component.long_name;
      }
      if (types.includes('sublocality') || types.includes('sublocality_level_1')) {
        neighborhood = component.long_name;
      }
      if (types.includes('locality') || types.includes('administrative_area_level_2')) {
        city = component.long_name;
      }
      if (types.includes('administrative_area_level_1')) {
        state = component.short_name;
      }
      if (types.includes('postal_code')) {
        zipCode = component.long_name;
      }
    }

    console.log(`✅ Endereço encontrado: ${result.formatted_address}`);

    return {
      fullAddress: result.formatted_address,
      street,
      number,
      neighborhood,
      city,
      state,
      zipCode,
      lat,
      lng,
    };
  } catch (error) {
    console.error('❌ Erro ao fazer reverse geocoding:', error);
    if (axios.isAxiosError(error)) {
      const errorMessage = error.response?.data?.error_message || error.message;
      console.error('❌ Detalhes do erro:', errorMessage);
      throw new Error(errorMessage || 'Erro ao encontrar endereço');
    }
    throw error;
  }
}