import axios from 'axios';

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || '';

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

    // Validar se está dentro da área de entrega (máx 15km)
    if (distanceKm > 15) {
      throw new Error('Endereço fora da área de entrega');
    }

    return {
      distance: parseFloat(distanceKm.toFixed(2)),
      duration: durationMinutes,
      address: geocodingResponse.data.results[0].formatted_address,
    };
  } catch (error) {
    console.error('Erro ao calcular distância:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error_message || 'Erro ao calcular distância');
    }
    throw error;
  }
}

export async function getAutocompleteAddress(input: string) {
  try {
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

    return response.data.predictions.map((prediction: any) => ({
      placeId: prediction.place_id,
      description: prediction.description,
      mainText: prediction.main_text,
    }));
  } catch (error) {
    console.error('Erro ao buscar endereços sugeridos:', error);
    throw new Error('Erro ao buscar endereços');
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
    console.error('Erro ao fazer reverse geocoding:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error_message || 'Erro ao encontrar endereço');
    }
    throw error;
  }
}