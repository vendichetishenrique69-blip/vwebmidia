import { useState } from "react";
import { ArrowLeft, Plus, Minus, Trash2, Tag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";

const Cart = () => {
  const navigate = useNavigate();
  const { items, subtotal, deliveryFee, discount, couponCode, total, updateQuantity, removeItem, applyCoupon, removeCoupon } = useCart();
  const [couponInput, setCouponInput] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const discountAmount = (subtotal * discount) / 100;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    try {
      const success = await applyCoupon(couponInput);
      if (success) {
        setCouponInput("");
      }
    } finally {
      setApplyingCoupon(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
        <p className="text-6xl mb-4">🍣</p>
        <h2 className="font-display text-2xl font-semibold">Seu carrinho está vazio</h2>
        <p className="mt-2 text-muted-foreground">Adicione itens do nosso cardápio</p>
        <button onClick={() => navigate("/cardapio")}
          className="mt-6 rounded-full bg-primary px-8 py-3 font-semibold text-primary-foreground">
          Ver Cardápio
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-40">
      <div className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md">
        <button onClick={() => navigate("/cardapio")} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-lg font-semibold">Carrinho</h1>
      </div>

      <div className="container max-w-2xl px-4 pt-4 space-y-3">
        <AnimatePresence>
          {items.map(item => (
            <motion.div
              key={item.id}
              layout
              exit={{ opacity: 0, x: -100 }}
              className="rounded-lg border border-border bg-card p-4"
            >
              <div className="flex gap-3">
                <img src={item.product.image} alt={item.product.name}
                  className="h-16 w-16 rounded-lg object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm truncate">{item.product.name}</h3>
                  {item.selectedProtein && (
                    <p className="text-xs text-muted-foreground">{item.selectedProtein.name}</p>
                  )}
                  {item.selectedExtras.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      + {item.selectedExtras.map(e => e.name).join(", ")}
                    </p>
                  )}
                  <p className="mt-1 text-sm font-bold text-secondary">
                    R${(item.unitPrice * item.quantity).toFixed(2)}
                  </p>
                </div>
                <button onClick={() => removeItem(item.id)} className="text-muted-foreground hover:text-destructive self-start">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 flex items-center gap-3 justify-end">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary">
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="text-sm font-semibold w-5 text-center">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary">
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Coupon */}
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-secondary" />
            <span className="text-sm font-medium">Cupom de desconto</span>
          </div>
          {couponCode ? (
            <div className="mt-2 flex items-center justify-between rounded-lg bg-secondary/10 p-2">
              <span className="text-sm font-semibold text-secondary">{couponCode} (-{discount}%)</span>
              <button onClick={removeCoupon} className="text-xs text-muted-foreground hover:text-destructive">Remover</button>
            </div>
          ) : (
            <div className="mt-2 flex gap-2">
              <input value={couponInput} onChange={e => setCouponInput(e.target.value)}
                placeholder="Digite o código"
                onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                className="flex-1 rounded-lg border border-border bg-muted px-3 py-2 text-sm outline-none focus:border-primary" />
              <button onClick={handleApplyCoupon} disabled={applyingCoupon}
                className="rounded-lg bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground disabled:opacity-50">
                {applyingCoupon ? "..." : "Aplicar"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card/95 backdrop-blur-md p-4">
        <div className="container max-w-2xl space-y-1 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span><span>R${subtotal.toFixed(2)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-green-500">
              <span>Desconto ({discount}%)</span><span>-R${discountAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-muted-foreground">
            <span>Entrega</span><span>R${deliveryFee.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
            <span>Total</span><span className="text-secondary">R${total.toFixed(2)}</span>
          </div>
          <div className="flex gap-3 pt-3">
            <button onClick={() => navigate("/cardapio")}
              className="flex-1 rounded-full border border-border py-3 text-sm font-medium text-muted-foreground hover:text-foreground">
              Continuar comprando
            </button>
            <button onClick={() => navigate("/checkout")}
              className="flex-1 rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground glow-cherry">
              Finalizar pedido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
