import { Router } from 'express';
import { dbPaths, readData } from '../database/init';

const router = Router();

interface Coupon {
  code: string;
  discount: number;
  description: string;
  active: boolean;
}

// GET /api/coupons - Listar todos os cupons ativos
router.get('/', (req, res) => {
  try {
    const coupons = readData<Coupon>(dbPaths.coupons);
    const activeCoupons = coupons.filter(c => c.active);
    res.json(activeCoupons);
  } catch (error) {
    console.error('Erro ao buscar cupons:', error);
    res.status(500).json({ error: 'Erro ao buscar cupons' });
  }
});

// POST /api/coupons/validate - Validar um cupom
router.post('/validate', (req, res) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: 'Código do cupom é obrigatório' });
    }
    
    const coupons = readData<Coupon>(dbPaths.coupons);
    const coupon = coupons.find(c => c.code === code.toUpperCase() && c.active);
    
    if (!coupon) {
      return res.status(404).json({ 
        valid: false, 
        error: 'Cupom inválido ou expirado' 
      });
    }
    
    res.json({ 
      valid: true, 
      coupon 
    });
  } catch (error) {
    console.error('Erro ao validar cupom:', error);
    res.status(500).json({ error: 'Erro ao validar cupom' });
  }
});

export default router;
