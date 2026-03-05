import { useState } from "react";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";
import type { Product } from "@/data/menu";
import ProductCustomizationModal from "./ProductCustomizationModal";

interface Props {
  product: Product;
  index: number;
}

const ProductCard = ({ product, index }: Props) => {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05, duration: 0.4 }}
        className="group relative overflow-hidden rounded-lg border border-border bg-card transition-all hover:border-primary/30"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
          {product.badge && (
            <span className="absolute top-3 left-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
              {product.badge}
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-display text-lg font-semibold text-foreground">{product.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{product.description}</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-lg font-bold text-secondary">
              R${product.price.toFixed(2)}
            </span>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-all hover:glow-cherry active:scale-95"
            >
              <Plus className="h-4 w-4" />
              Adicionar
            </button>
          </div>
        </div>
      </motion.div>
      <ProductCustomizationModal
        product={product}
        open={showModal}
        onClose={() => setShowModal(false)}
      />
    </>
  );
};

export default ProductCard;
