import { ArrowLeft, Check, AlertCircle } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getOrderTracking } from "@/lib/apiClient";

const Tracking = () => {
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!orderId) {
      navigate("/");
      return;
    }

    const loadOrder = async () => {
      try {
        setLoading(true);
        const data = await getOrderTracking(orderId);
        setOrder(data);
      } catch (err) {
        console.error("Erro ao carregar pedido:", err);
        setError(true);
        // Fallback: mostrar status "received" como padrão
        setOrder({
          id: orderId,
          status: "received",
          total: 0,
          street: "",
          number: "",
          neighborhood: "",
        });
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [orderId, navigate]);

  const statusSequence: { [key: string]: number } = {
    received: 0,
    preparing: 1,
    out_for_delivery: 2,
    delivered: 3,
  };

  const steps = [
    { label: "Pedido recebido", emoji: "📋", status: "received" },
    { label: "Preparando", emoji: "👨‍🍳", status: "preparing" },
    { label: "Saiu para entrega", emoji: "🛵", status: "out_for_delivery" },
    { label: "Entregue", emoji: "✅", status: "delivered" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background px-6 py-4 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🍣</div>
          <p className="text-muted-foreground">Carregando pedido...</p>
        </div>
      </div>
    );
  }

  const currentStatusIndex = order ? statusSequence[order.status] ?? 0 : 0;

  return (
    <div className="min-h-screen bg-background px-6 py-4">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate("/")} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="font-display text-lg font-semibold">Acompanhar pedido</h1>
          <p className="text-xs text-muted-foreground">#{orderId?.slice(0, 8)}</p>
        </div>
      </div>

      {error && (
        <div className="mx-auto max-w-sm mb-6 rounded-lg border border-secondary/30 bg-secondary/5 p-3 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-secondary flex-shrink-0" />
          <p className="text-xs text-muted-foreground">
            Acompanhamento em tempo real indisponível. Fale conosco pelo WhatsApp para atualizações.
          </p>
        </div>
      )}

      <div className="mx-auto max-w-sm space-y-0 mb-8">
        {steps.map((step, i) => {
          const isDone = currentStatusIndex >= i;
          return (
            <div key={i} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={`flex h-10 w-10 items-center justify-center rounded-full text-lg transition-all ${
                  isDone ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}>
                  {isDone ? <Check className="h-5 w-5" /> : step.emoji}
                </div>
                {i < steps.length - 1 && (
                  <div className={`w-0.5 h-12 transition-colors ${isDone ? "bg-primary" : "bg-border"}`} />
                )}
              </div>
              <div className="pt-2">
                <p className={`font-semibold text-sm transition-colors ${isDone ? "text-foreground" : "text-muted-foreground"}`}>
                  {step.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {order && order.total > 0 && (
        <div className="mx-auto max-w-sm space-y-4 text-sm">
          <div className="border border-border rounded-lg p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total:</span>
              <span className="font-semibold">R${order.total.toFixed(2)}</span>
            </div>
            {order.street && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Endereço:</span>
                <span className="font-semibold text-right">{order.street}, {order.number}<br/>{order.neighborhood}</span>
              </div>
            )}
            {order.couponCode && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cupom:</span>
                <span className="font-semibold text-green-500">{order.couponCode}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-sm mt-8">
        <a href="https://wa.me/5548991219648" target="_blank" rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-full border border-green-600/30 py-3 text-sm font-medium text-green-500 hover:bg-green-500/5">
          💬 Falar no WhatsApp
        </a>
      </div>
    </div>
  );
};

export default Tracking;
