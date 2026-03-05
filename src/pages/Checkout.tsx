import { useState } from "react";
import { ArrowLeft, MapPin, MessageCircle, CreditCard, Banknote, QrCode, Smartphone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { calculateDistance, getDeliveryFee } from "@/utils/delivery";
import { generateWhatsAppMessage, openWhatsApp } from "@/utils/whatsapp";
import { toast } from "sonner";

const paymentMethods = [
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle, available: true },
  { id: "pix", label: "PIX", icon: QrCode, available: false },
  { id: "credit", label: "Crédito", icon: CreditCard, available: false },
  { id: "debit", label: "Débito", icon: Smartphone, available: false },
  { id: "cash", label: "Dinheiro", icon: Banknote, available: false },
];

const Checkout = () => {
  const navigate = useNavigate();
  const { items, subtotal, deliveryFee, discount, couponCode, total, setDeliveryInfo, setDeliveryFee } = useCart();
  const [payment, setPayment] = useState("whatsapp");
  const [form, setForm] = useState({
    name: "", phone: "", street: "", number: "", neighborhood: "", complement: "",
  });
  const [locating, setLocating] = useState(false);

  const update = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const useLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocalização não disponível");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = calculateDistance(pos.coords.latitude, pos.coords.longitude);
        const fee = getDeliveryFee(dist);
        if (fee < 0) {
          toast.error("Fora da área de entrega (máx. 10km)");
        } else {
          setDeliveryFee(fee);
          toast.success(`Entrega: R$${fee.toFixed(2)} (${dist.toFixed(1)}km)`);
        }
        setLocating(false);
      },
      () => {
        toast.error("Não foi possível obter localização");
        setLocating(false);
      }
    );
  };

  const handleSubmit = () => {
    if (!form.name || !form.phone || !form.street || !form.number || !form.neighborhood) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }
    setDeliveryInfo(form);

    if (payment === "whatsapp") {
      const msg = generateWhatsAppMessage(items, subtotal, deliveryFee, discount, total, form, couponCode);
      openWhatsApp(msg);
      navigate("/confirmacao");
    } else {
      toast.info("Pagamento online em breve!");
    }
  };

  const discountAmount = (subtotal * discount) / 100;

  if (items.length === 0) {
    navigate("/cardapio");
    return null;
  }

  return (
    <div className="min-h-screen bg-background pb-8">
      <div className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md">
        <button onClick={() => navigate("/carrinho")} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-lg font-semibold">Checkout</h1>
      </div>

      <div className="container max-w-2xl px-4 pt-4 space-y-6">
        {/* Address */}
        <section className="space-y-3">
          <h2 className="font-display text-base font-semibold text-secondary">Endereço de entrega</h2>
          <div className="grid gap-3">
            <input placeholder="Nome *" value={form.name} onChange={e => update("name", e.target.value)}
              className="w-full rounded-lg border border-border bg-muted px-4 py-3 text-sm outline-none focus:border-primary" />
            <input placeholder="Telefone *" value={form.phone} onChange={e => update("phone", e.target.value)}
              className="w-full rounded-lg border border-border bg-muted px-4 py-3 text-sm outline-none focus:border-primary" />
            <div className="grid grid-cols-3 gap-3">
              <input placeholder="Rua *" value={form.street} onChange={e => update("street", e.target.value)}
                className="col-span-2 rounded-lg border border-border bg-muted px-4 py-3 text-sm outline-none focus:border-primary" />
              <input placeholder="Nº *" value={form.number} onChange={e => update("number", e.target.value)}
                className="rounded-lg border border-border bg-muted px-4 py-3 text-sm outline-none focus:border-primary" />
            </div>
            <input placeholder="Bairro *" value={form.neighborhood} onChange={e => update("neighborhood", e.target.value)}
              className="w-full rounded-lg border border-border bg-muted px-4 py-3 text-sm outline-none focus:border-primary" />
            <input placeholder="Complemento" value={form.complement} onChange={e => update("complement", e.target.value)}
              className="w-full rounded-lg border border-border bg-muted px-4 py-3 text-sm outline-none focus:border-primary" />
          </div>
          <button onClick={useLocation} disabled={locating}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-border py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:border-primary transition-colors">
            <MapPin className="h-4 w-4 text-primary" />
            {locating ? "Localizando..." : "Usar minha localização"}
          </button>
        </section>

        {/* Payment */}
        <section className="space-y-3">
          <h2 className="font-display text-base font-semibold text-secondary">Pagamento</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {paymentMethods.map(m => (
              <button key={m.id}
                disabled={!m.available}
                onClick={() => m.available && setPayment(m.id)}
                className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-sm transition-all ${
                  payment === m.id
                    ? "border-primary bg-primary/10 text-primary"
                    : m.available
                      ? "border-border text-muted-foreground hover:border-primary/50"
                      : "border-border/50 text-muted-foreground/40 cursor-not-allowed"
                }`}
              >
                <m.icon className="h-5 w-5" />
                <span className="font-medium">{m.label}</span>
                {!m.available && <span className="text-[10px]">Em breve</span>}
              </button>
            ))}
          </div>
        </section>

        {/* Summary */}
        <section className="rounded-lg border border-border bg-card p-4 space-y-2 text-sm">
          <h2 className="font-display text-base font-semibold text-secondary">Resumo</h2>
          {items.map(item => (
            <div key={item.id} className="flex justify-between text-muted-foreground">
              <span>{item.quantity}x {item.product.name}</span>
              <span>R${(item.unitPrice * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="border-t border-border pt-2 space-y-1">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span><span>R${subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-500">
                <span>Desconto</span><span>-R${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted-foreground">
              <span>Entrega</span><span>R${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-1 border-t border-border">
              <span>Total</span><span className="text-secondary">R${total.toFixed(2)}</span>
            </div>
          </div>
        </section>

        <button onClick={handleSubmit}
          className="w-full rounded-full bg-primary py-4 text-base font-semibold text-primary-foreground glow-cherry transition-all active:scale-[0.98]">
          {payment === "whatsapp" ? "Pedir via WhatsApp" : "Pagar agora"}
        </button>
      </div>
    </div>
  );
};

export default Checkout;
