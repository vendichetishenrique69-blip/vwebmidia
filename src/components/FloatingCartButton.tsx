import { ShoppingCart } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const FloatingCartButton = () => {
  const { itemCount, total } = useCart();
  const navigate = useNavigate();

  if (itemCount === 0) return null;

  return (
    <AnimatePresence>
      <motion.button
        initial={{ scale: 0, y: 100 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0, y: 100 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate("/carrinho")}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-full bg-primary px-5 py-3.5 font-body font-semibold text-primary-foreground shadow-lg glow-cherry transition-all"
      >
        <ShoppingCart className="h-5 w-5" />
        <span>{itemCount} {itemCount === 1 ? "item" : "itens"}</span>
        <span className="border-l border-primary-foreground/30 pl-3">
          R${total.toFixed(2)}
        </span>
      </motion.button>
    </AnimatePresence>
  );
};

export default FloatingCartButton;
