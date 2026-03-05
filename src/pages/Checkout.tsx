import { useState } from "react";
import { ArrowLeft, MessageCircle, CreditCard, Banknote, QrCode, Smartphone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { createOrder } from "@/lib/apiClient";
import { GooglePlacesAutocomplete } from "@/components/GooglePlacesAutocomplete";
import { MercadoPagoCheckout } from "@/components/MercadoPagoCheckout";
import { toast } from "sonner";

const paymentMethods = [
  { id: "mercadopago", label: "Mercado Pago", icon: CreditCard, available: true },
  { id: "pix", label: "PIX", icon: QrCode, available: false },
  { id: "credit", label: "Crédito", icon: CreditCard, available: false },
  { id: "debit", label: "Débito", icon: Smartphone, available: false },
  { id: "cash", label: "Dinheiro", icon: Banknote, available: false },
];

const Checkout = () => {
  const navigate = useNavigate();
  const { items, subtotal, deliveryFee, discount, couponCode, total, setDeliveryInfo, setDeliveryFee } = useCart();
  const [payment, setPayment] = useState("mercadopago");
  const [form, setForm] = useState({
    name: "", phone: "", street: "", number: "", neighborhood: "", complement: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [currentDeliveryFee, setCurrentDeliveryFee] = useState(deliveryFee);

  const update = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const handleAddressSelect = (address: string) => {
    // Endereço selecionado do autocomplete
  };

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
    // Preencher os campos automaticamente
    setForm(prev => ({
      ...prev,
      street: data.street,
      number: data.number,
      neighborhood: data.neighborhood,
    }));
  };

  const onDistanceCalculated = (distance: number, fee: number, duration: number) => {
    setCurrentDeliveryFee(fee);
    setDeliveryFee(fee);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.phone || !form.street || !form.number || !form.neighborhood) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }
    
    setSubmitting(true);
    try {
      const orderData = {
        customerName: form.name,
        customerPhone: form.phone,
        street: form.street,
        number: form.number,
        neighborhood: form.neighborhood,
        complement: form.complement,
        paymentMethod: payment,
        items: items.map(item => ({
          productId: item.product.id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          proteins: item.proteins || [],
          extras: item.extras || [],
        })),
        subtotal,
        deliveryFee: currentDeliveryFee,
        discount,
        total: subtotal - (subtotal * discount / 100) + currentDeliveryFee,
        couponCode: couponCode || null,
      };

      const response = await createOrder(orderData);
      
      toast.success("Pedido criado com sucesso!");
      setDeliveryInfo(form);

      if (payment === "mercadopago") {
        // Redirecionar para pagamento Mercado Pago
        window.location.href = `/checkout?orderId=${response.orderId}`;
      } else {
        // Redirecionar para rastreamento
        navigate(`/rastreamento/${response.orderId}`);
      }
    } catch (error) {
      console.error("Erro ao criar pedido:", error);
      toast.error(error instanceof Error ? error.message : "Erro ao criar pedido");
    } finally {
      setSubmitting(false);
    }
  };GooglePlacesAutocomplete 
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
              className="w-full rounded-lg border border-border bg-muted px-4 py-3 text-sm outline-none focus:border-primary" /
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
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg p-3 border border-border/50">
              <span className="text-primary">ℹ️</span>
              <span>Taxa de entrega: <strong className="text-foreground">R$ {currentDeliveryFee.toFixed(2)}</strong></span>
            </div>
          </div>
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
              <span>Entrega</span><span>R${currentDeliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-1 border-t border-border">
              <span>Total</span><span className="text-secondary">R${(subtotal - (subtotal * discount / 100) + currentDeliveryFee).toFixed(2)}</span>
            </div>
          </div>
        </section>

        {payment === "mercadopago" ? (
          <MercadoPagoCheckout
            amount={subtotal - (subtotal * discount / 100) + currentDeliveryFee}
            orderId={`ORDER-${Date.now()}`}
            customerName={form.name}
            customerEmail={form.phone + "@hananori.local"}
            customerPhone={form.phone}
            items={items}
            onPaymentSuccess={(paymentId) => {
              handleSubmit();
            }}
          />
        ) : (
          <button onClick={handleSubmit} disabled={submitting}
            className="w-full rounded-full bg-primary py-4 text-base font-semibold text-primary-foreground glow-cherry transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed">
            {submitting ? "Processando..." : "Confirmar Pedido"}
          </button>
        )}
      </div>
    </div>
  );
};

export default Checkout;
