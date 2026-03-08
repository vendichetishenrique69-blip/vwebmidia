import { useState } from "react";
import { ArrowLeft, CreditCard, Banknote, QrCode, Smartphone, MessageCircle, Loader } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { GooglePlacesAutocomplete } from "@/components/GooglePlacesAutocomplete";
import { generateWhatsAppMessage, openWhatsApp } from "@/utils/whatsapp";
import { createOrder } from "@/lib/apiClient";
import { toast } from "sonner";

const paymentMethods = [
  { id: "pix", label: "PIX", icon: QrCode },
  { id: "credit", label: "Crédito", icon: CreditCard },
  { id: "debit", label: "Débito", icon: Smartphone },
  { id: "cash", label: "Dinheiro", icon: Banknote },
] as const;

type PaymentMethod = typeof paymentMethods[number]["id"];

const paymentLabels: Record<PaymentMethod, string> = {
  pix: "PIX",
  credit: "Cartão de Crédito",
  debit: "Cartão de Débito",
  cash: "Dinheiro",
};

const Checkout = () => {
  const navigate = useNavigate();
  const { items, subtotal, deliveryFee, discount, couponCode, total, setDeliveryInfo, setDeliveryFee, setDeliveryDistance, setOrderId } = useCart();
  const [payment, setPayment] = useState<PaymentMethod>("pix");
  const [form, setForm] = useState({
    name: "", phone: "", street: "", number: "", neighborhood: "", complement: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [currentDeliveryFee, setCurrentDeliveryFee] = useState(deliveryFee);

  const update = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const handleAddressSelect = (_address: string) => {};

  const handleAddressComplete = (data: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
    lat: number;
    lng: number;
  }) => {
    setForm(prev => ({
      ...prev,
      street: data.street,
      number: data.number,
      neighborhood: data.neighborhood,
    }));
  };

  const onDistanceCalculated = (distance: number, fee: number, _duration: number) => {
    setCurrentDeliveryFee(fee);
    setDeliveryFee(fee);
    setDeliveryDistance(distance);
  };

  const finalTotal = subtotal - (subtotal * discount / 100) + currentDeliveryFee;
  const discountAmount = (subtotal * discount) / 100;

  const handleSubmit = async () => {
    if (!form.name || !form.phone || !form.street || !form.number || !form.neighborhood) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    const deliveryInfo = {
      name: form.name,
      phone: form.phone,
      street: form.street,
      number: form.number,
      neighborhood: form.neighborhood,
      complement: form.complement,
    };

    setDeliveryInfo(deliveryInfo);
    setSubmitting(true);

    // 1. Save order to backend
    try {
      const orderData = {
        customer_name: form.name,
        customer_phone: form.phone,
        delivery_address: `${form.street}, ${form.number} - ${form.neighborhood}${form.complement ? ` (${form.complement})` : ''}`,
        items: items.map(item => ({
          product_id: item.product.id,
          product_name: item.product.name,
          quantity: item.quantity,
          unit_price: item.unitPrice,
          protein: item.selectedProtein?.name || null,
          extras: item.selectedExtras.map(e => e.name),
        })),
        subtotal,
        delivery_fee: currentDeliveryFee,
        discount_percent: discount,
        discount_amount: discountAmount,
        total: finalTotal,
        payment_method: paymentLabels[payment],
        coupon_code: couponCode,
        status: 'pending',
      };

      const order = await createOrder(orderData);
      if (order?.id) {
        setOrderId(order.id);
      }
    } catch (err) {
      console.error('Erro ao salvar pedido no backend:', err);
      // Continue even if backend fails — WhatsApp is the primary channel
    }

    // 2. Open WhatsApp
    let message = generateWhatsAppMessage(
      items, subtotal, currentDeliveryFee, discount, finalTotal, deliveryInfo, couponCode
    );
    message += `\n\n💳 *Pagamento:* ${paymentLabels[payment]}`;

    openWhatsApp(message);
    setSubmitting(false);
    navigate("/confirmacao");
  };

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

            <GooglePlacesAutocomplete
              onAddressSelect={handleAddressSelect}
              onAddressComplete={handleAddressComplete}
              onDistanceCalculated={onDistanceCalculated}
            />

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
        </section>

        {/* Payment */}
        <section className="space-y-3">
          <h2 className="font-display text-base font-semibold text-secondary">Forma de pagamento</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {paymentMethods.map(m => (
              <button key={m.id}
                onClick={() => setPayment(m.id)}
                className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-sm transition-all ${
                  payment === m.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/50"
                }`}
              >
                <m.icon className="h-5 w-5" />
                <span className="font-medium">{m.label}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {payment === "cash"
              ? "Tenha o valor em mãos. O entregador pode não ter troco."
              : payment === "pix"
                ? "Você receberá a chave PIX pelo WhatsApp."
                : "O entregador levará a maquininha de cartão."}
          </p>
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
              <span>Entrega</span><span>R${currentDeliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-1 border-t border-border">
              <span>Total</span><span className="text-secondary">R${finalTotal.toFixed(2)}</span>
            </div>
          </div>
        </section>

        {/* WhatsApp Button */}
        <button onClick={handleSubmit}
          disabled={submitting}
          className="w-full rounded-full bg-primary py-4 text-base font-semibold text-primary-foreground glow-cherry transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-60">
          {submitting ? (
            <><Loader className="h-5 w-5 animate-spin" /> Enviando...</>
          ) : (
            <><MessageCircle className="h-5 w-5" /> Pedir via WhatsApp</>
          )}
        </button>
      </div>
    </div>
  );
};

export default Checkout;
