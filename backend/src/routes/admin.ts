import { Router, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();
const PRODUCTS_FILE = path.join(__dirname, '../../data/products.json');
const COUPONS_FILE = path.join(__dirname, '../../data/coupons.json');

interface Product {
  id: string;
  name: string;
  price: number;
  categoryId: string;
  emoji: string;
  proteins?: any[];
  extras?: any[];
}

interface Coupon {
  code: string;
  discount: number;
  description: string;
}

// GET /api/admin/products (Protegido)
router.get('/products', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const products = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'));
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao carregar produtos' });
  }
});

// POST /api/admin/products (Protegido)
router.post('/products', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { name, price, categoryId, emoji, proteins, extras } = req.body;

    if (!name || !price || !categoryId || !emoji) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    const products = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'));
    const newProduct: Product = {
      id: `product-${Date.now()}`,
      name,
      price: parseFloat(price),
      categoryId,
      emoji,
      proteins: proteins || [],
      extras: extras || [],
    };

    products.push(newProduct);
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2));

    res.status(201).json({
      success: true,
      message: 'Produto criado',
      product: newProduct,
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar produto' });
  }
});

// PUT /api/admin/products/:id (Protegido)
router.put('/products/:id', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, price, categoryId, emoji, proteins, extras } = req.body;

    const products = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'));
    const productIndex = products.findIndex((p: Product) => p.id === id);

    if (productIndex === -1) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    products[productIndex] = {
      ...products[productIndex],
      name: name || products[productIndex].name,
      price: price ? parseFloat(price) : products[productIndex].price,
      categoryId: categoryId || products[productIndex].categoryId,
      emoji: emoji || products[productIndex].emoji,
      proteins: proteins !== undefined ? proteins : products[productIndex].proteins,
      extras: extras !== undefined ? extras : products[productIndex].extras,
    };

    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2));

    res.json({
      success: true,
      message: 'Produto atualizado',
      product: products[productIndex],
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar produto' });
  }
});

// DELETE /api/admin/products/:id (Protegido)
router.delete('/products/:id', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const products = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'));
    const filteredProducts = products.filter((p: Product) => p.id !== id);

    if (filteredProducts.length === products.length) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(filteredProducts, null, 2));

    res.json({
      success: true,
      message: 'Produto deletado',
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao deletar produto' });
  }
});

// GET /api/admin/coupons (Protegido)
router.get('/coupons', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const coupons = JSON.parse(fs.readFileSync(COUPONS_FILE, 'utf-8'));
    res.json(coupons);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao carregar cupons' });
  }
});

// POST /api/admin/coupons (Protegido)
router.post('/coupons', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { code, discount, description } = req.body;

    if (!code || discount === undefined || !description) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    const coupons = JSON.parse(fs.readFileSync(COUPONS_FILE, 'utf-8'));

    // Verifica se cupom já existe
    if (coupons.some((c: Coupon) => c.code.toUpperCase() === code.toUpperCase())) {
      return res.status(400).json({ error: 'Cupom já existe' });
    }

    const newCoupon: Coupon = {
      code: code.toUpperCase(),
      discount: parseFloat(discount.toString()),
      description,
    };

    coupons.push(newCoupon);
    fs.writeFileSync(COUPONS_FILE, JSON.stringify(coupons, null, 2));

    res.status(201).json({
      success: true,
      message: 'Cupom criado',
      coupon: newCoupon,
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar cupom' });
  }
});

// PUT /api/admin/coupons/:code (Protegido)
router.put('/coupons/:code', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { code } = req.params;
    const { discount, description } = req.body;

    const coupons = JSON.parse(fs.readFileSync(COUPONS_FILE, 'utf-8'));
    const couponIndex = coupons.findIndex((c: Coupon) => c.code === code.toUpperCase());

    if (couponIndex === -1) {
      return res.status(404).json({ error: 'Cupom não encontrado' });
    }

    coupons[couponIndex] = {
      ...coupons[couponIndex],
      discount: discount !== undefined ? parseFloat(discount.toString()) : coupons[couponIndex].discount,
      description: description || coupons[couponIndex].description,
    };

    fs.writeFileSync(COUPONS_FILE, JSON.stringify(coupons, null, 2));

    res.json({
      success: true,
      message: 'Cupom atualizado',
      coupon: coupons[couponIndex],
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar cupom' });
  }
});

// DELETE /api/admin/coupons/:code (Protegido)
router.delete('/coupons/:code', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { code } = req.params;

    const coupons = JSON.parse(fs.readFileSync(COUPONS_FILE, 'utf-8'));
    const filteredCoupons = coupons.filter((c: Coupon) => c.code !== code.toUpperCase());

    if (filteredCoupons.length === coupons.length) {
      return res.status(404).json({ error: 'Cupom não encontrado' });
    }

    fs.writeFileSync(COUPONS_FILE, JSON.stringify(filteredCoupons, null, 2));

    res.json({
      success: true,
      message: 'Cupom deletado',
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao deletar cupom' });
  }
});

export default router;
