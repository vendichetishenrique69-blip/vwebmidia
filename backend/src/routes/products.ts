import { Router } from 'express';
import { dbPaths, readData } from '../database/init';

const router = Router();

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  badge?: string;
  featured?: boolean;
}

interface ProteinOption {
  id: string;
  name: string;
  price: number;
}

interface Extra {
  id: string;
  name: string;
  price: number;
}

interface ProductProtein {
  product_id: string;
  protein_id: string;
}

interface ProductExtra {
  product_id: string;
  extra_id: string;
}

// GET /api/products - Listar todos os produtos
router.get('/', (req, res) => {
  try {
    const { category } = req.query;
    
    let products = readData<Product>(dbPaths.products);
    
    if (category) {
      products = products.filter(p => p.category === category);
    }
    
    // Para cada produto, buscar suas proteínas e extras
    const proteinOptions = readData<ProteinOption>(dbPaths.proteinOptions);
    const extras = readData<Extra>(dbPaths.extras);
    const productProteins = readData<ProductProtein>(dbPaths.productProteins);
    const productExtras = readData<ProductExtra>(dbPaths.productExtras);
    
    const productsWithDetails = products.map(product => {
      const proteinIds = productProteins
        .filter(pp => pp.product_id === product.id)
        .map(pp => pp.protein_id);
      
      const extraIds = productExtras
        .filter(pe => pe.product_id === product.id)
        .map(pe => pe.extra_id);
      
      const proteins = proteinOptions.filter(p => proteinIds.includes(p.id));
      const productExtrasData = extras.filter(e => extraIds.includes(e.id));
      
      return {
        ...product,
        proteins: proteins.length > 0 ? proteins : undefined,
        extras: productExtrasData.length > 0 ? productExtrasData : undefined
      };
    });
    
    res.json(productsWithDetails);
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    res.status(500).json({ error: 'Erro ao buscar produtos' });
  }
});

// GET /api/products/:id - Buscar produto por ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const products = readData<Product>(dbPaths.products);
    const product = products.find(p => p.id === id);
    
    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    
    const proteinOptions = readData<ProteinOption>(dbPaths.proteinOptions);
    const extras = readData<Extra>(dbPaths.extras);
    const productProteins = readData<ProductProtein>(dbPaths.productProteins);
    const productExtras = readData<ProductExtra>(dbPaths.productExtras);
    
    const proteinIds = productProteins
      .filter(pp => pp.product_id === id)
      .map(pp => pp.protein_id);
    
    const extraIds = productExtras
      .filter(pe => pe.product_id === id)
      .map(pe => pe.extra_id);
    
    const proteins = proteinOptions.filter(p => proteinIds.includes(p.id));
    const productExtrasData = extras.filter(e => extraIds.includes(e.id));
    
    const productWithDetails = {
      ...product,
      proteins: proteins.length > 0 ? proteins : undefined,
      extras: productExtrasData.length > 0 ? productExtrasData : undefined
    };
    
    res.json(productWithDetails);
  } catch (error) {
    console.error('Erro ao buscar produto:', error);
    res.status(500).json({ error: 'Erro ao buscar produto' });
  }
});

// GET /api/products/special/upsell - Buscar produtos de upsell
router.get('/special/upsell', (req, res) => {
  try {
    const upsellIds = ['guioza', 'hot-roll', 'coca', 'guarana'];
    const products = readData<Product>(dbPaths.products);
    const upsellProducts = products.filter(p => upsellIds.includes(p.id));
    
    res.json(upsellProducts);
  } catch (error) {
    console.error('Erro ao buscar produtos de upsell:', error);
    res.status(500).json({ error: 'Erro ao buscar produtos de upsell' });
  }
});

export default router;
