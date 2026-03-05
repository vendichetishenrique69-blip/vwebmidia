import { useState, useRef, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getCategories, getProducts, getPromotions } from "@/lib/apiClient";
import { toast } from "sonner";
import ProductCard from "@/components/ProductCard";
import FloatingCartButton from "@/components/FloatingCartButton";

interface Category {
  id: string;
  name: string;
  emoji: string;
}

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

interface Promotion {
  id: string;
  title: string;
  description: string;
  emoji: string;
}

const Menu = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [categoriesData, productsData, promotionsData] = await Promise.all([
          getCategories(),
          getProducts(),
          getPromotions()
        ]);
        
        setCategories(categoriesData);
        setProducts(productsData);
        setPromotions(promotionsData);
        
        if (categoriesData.length > 0) {
          setActiveCategory(categoriesData[0].id);
        }
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
        toast.error('Erro ao carregar cardápio');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  const filtered = products.filter(p => p.category === activeCategory);
  const featured = products.find(p => p.featured && p.category === "sushi-burguer");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">🍣</div>
          <p className="text-muted-foreground">Carregando cardápio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => navigate("/")} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-display text-lg font-semibold text-gradient-gold">Hana Nori</h1>
            <p className="text-xs text-muted-foreground">Cardápio</p>
          </div>
        </div>

        {/* Category tabs */}
        <div ref={tabsRef} className="flex gap-1 overflow-x-auto px-4 pb-3 scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex-shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                activeCategory === cat.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat.emoji} {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="container max-w-2xl px-4">
        {/* Promo banner */}
        {activeCategory === categories[0]?.id && promotions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 space-y-2"
          >
            {promotions.map(promo => (
              <div key={promo.id} className="rounded-lg border border-secondary/30 bg-secondary/5 p-3">
                <p className="text-sm font-semibold text-secondary">{promo.title}</p>
                <p className="text-xs text-muted-foreground">{promo.description}</p>
              </div>
            ))}
          </motion.div>
        )}

        {/* Featured product */}
        {featured && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4 overflow-hidden rounded-xl border-2 border-secondary/40 glow-gold"
          >
            <div className="relative aspect-video overflow-hidden">
              <img src={featured.image} alt={featured.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
              {featured.badge && (
                <span className="absolute top-3 left-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                  {featured.badge}
                </span>
              )}
            </div>
            <div className="p-4">
              <h2 className="font-display text-2xl font-bold text-gradient-gold">{featured.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{featured.description}</p>
              <p className="mt-2 text-xl font-bold text-secondary">R${featured.price.toFixed(2)}</p>
            </div>
          </motion.div>
        )}

        {/* Product grid */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filtered.length > 0 ? (
            filtered.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))
          ) : (
            <div className="col-span-full text-center py-8 text-muted-foreground">
              Nenhum produto nesta categoria
            </div>
          )}
        </div>
      </div>

      <FloatingCartButton />
    </div>
  );
};

export default Menu;
