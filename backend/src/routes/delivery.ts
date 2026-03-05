import { Router, Request, Response } from 'express';
import {
  getDistanceFromAddress,
  getAutocompleteAddress,
  calculateDeliveryFeeFromDistance,
  getReverseGeocode,
} from '../services/googlemaps';

const router = Router();

// GET /api/delivery/distance?address=...
router.get('/distance', async (req: Request, res: Response) => {
  try {
    const { address } = req.query;

    if (!address || typeof address !== 'string') {
      return res.status(400).json({ error: 'Endereço é obrigatório' });
    }

    const distance = await getDistanceFromAddress(address);
    const fee = calculateDeliveryFeeFromDistance(distance.distance);

    res.json({
      ...distance,
      deliveryFee: fee,
      estimatedTime: `${distance.duration} - ${distance.duration + 20} min`,
    });
  } catch (error) {
    console.error('Erro ao calcular distância:', error);
    res.status(400).json({ 
      error: error instanceof Error ? error.message : 'Erro ao calcular distância' 
    });
  }
});

// GET /api/delivery/autocomplete?input=...
router.get('/autocomplete', async (req: Request, res: Response) => {
  try {
    const { input } = req.query;

    if (!input || typeof input !== 'string' || input.length < 3) {
      return res.status(400).json({ error: 'Digite pelo menos 3 caracteres' });
    }

    const suggestions = await getAutocompleteAddress(input);
    res.json({ suggestions });
  } catch (error) {
    console.error('Erro ao buscar autocomplete:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Erro ao buscar sugestões' 
    });
  }
});

// GET /api/delivery/reverse-geocode?lat=...&lng=...
router.get('/reverse-geocode', async (req: Request, res: Response) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng || typeof lat !== 'string' || typeof lng !== 'string') {
      return res.status(400).json({ error: 'Latitude e longitude são obrigatórias' });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ error: 'Latitude e longitude devem ser números válidos' });
    }

    const address = await getReverseGeocode(latitude, longitude);
    res.json(address);
  } catch (error) {
    console.error('Erro ao fazer reverse geocode:', error);
    res.status(400).json({ 
      error: error instanceof Error ? error.message : 'Erro ao encontrar endereço' 
    });
  }
});

export default router;
