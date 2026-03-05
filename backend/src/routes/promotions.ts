import { Router } from 'express';
import { dbPaths, readData } from '../database/init';

const router = Router();

interface Promotion {
  id: string;
  title: string;
  description: string;
  emoji: string;
  active: boolean;
}

// GET /api/promotions - Listar todas as promoções ativas
router.get('/', (req, res) => {
  try {
    const promotions = readData<Promotion>(dbPaths.promotions);
    const activePromotions = promotions.filter(p => p.active);
    res.json(activePromotions);
  } catch (error) {
    console.error('Erro ao buscar promoções:', error);
    res.status(500).json({ error: 'Erro ao buscar promoções' });
  }
});

export default router;
