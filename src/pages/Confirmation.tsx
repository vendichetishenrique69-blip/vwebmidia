import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, MessageCircle } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useMemo } from "react";
import { getEstimatedTime } from "@/utils/delivery";

const Confirmation = () => {
  const navigate = useNavigate();
  const { items, total, deliveryInfo, deliveryDistance, orderId, clearCart } = useCart();
  const orderNumber = useMemo(() => Math.floor(1000 + Math.random() * 9000), []);
  const trackingId = orderId || crypto.randomUUID();

  const estimatedTime = useMemo(() => {
    if (deliveryDistance && deliveryDistance > 0) {
      return getEstimatedTime(deliveryDistance);
    }
    return "30–45 minutos";
  }, [deliveryDistance]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200 }}
        className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/20"
      >
        <Check className="h-10 w-10 text-green-500" />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h1 className="font-display text-3xl font-bold">Pedido confirmado 🎉</h1>
        <p className="mt-2 text-muted-foreground">Pedido #{orderNumber}</p>

        <div className="mt-6 rounded-lg border border-border bg-card p-4 text-left text-sm max-w-sm mx-auto">
          {items.map(item => (
            <div key={item.id} className="flex justify-between py-1 text-muted-foreground">
              <span>{item.quantity}x {item.product.name}</span>
              <span>R${(item.unitPrice * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="mt-2 border-t border-border pt-2 font-bold flex justify-between">
            <span>Total</span><span className="text-secondary">R${total.toFixed(2)}</span>
          </div>
          {deliveryInfo && (
            <p className="mt-3 text-xs text-muted-foreground">
              📍 {deliveryInfo.street}, {deliveryInfo.number} — {deliveryInfo.neighborhood}
            </p>
          )}
        </div>

        <div className="mt-4 rounded-lg border border-secondary/30 bg-secondary/5 p-3">
          <p className="text-sm font-semibold text-secondary">⏱ Tempo estimado: {estimatedTime}</p>
          {deliveryDistance && (
            <p className="text-xs text-muted-foreground mt-1">Distância: {deliveryDistance.toFixed(1)}km</p>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3 w-full max-w-sm mx-auto">
          <button onClick={() => navigate(`/rastreamento/${trackingId}`)}
            className="w-full rounded-full bg-primary py-3 font-semibold text-primary-foreground">
            Acompanhar pedido
          </button>
          <button onClick={() => { clearCart(); navigate("/cardapio"); }}
            className="w-full rounded-full border border-border py-3 text-sm font-medium text-muted-foreground hover:text-foreground">
            Voltar ao cardápio
          </button>
          <a href="https://wa.me/5548991219648" target="_blank" rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full border border-green-600/30 py-3 text-sm font-medium text-green-500 hover:bg-green-500/5">
            <MessageCircle className="h-4 w-4" />
            Falar no WhatsApp
          </a>
        </div>
      </motion.div>
    </div>
  );
};

export default Confirmation;
