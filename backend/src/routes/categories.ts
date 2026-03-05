import { Router } from 'express';
import { dbPaths, readData } from '../database/init';

const router = Router();

interface Category {
  id: string;
  name: string;
  emoji: string;
}

// GET /api/categories - Listar todas as categorias
router.get('/', (req, res) => {
  try {
    const categories = readData<Category>(dbPaths.categories);
    res.json(categories);
  } catch (error) {
    console.error('Erro ao buscar categorias:', error);
    res.status(500).json({ error: 'Erro ao buscar categorias' });
  }
});

export default router;
