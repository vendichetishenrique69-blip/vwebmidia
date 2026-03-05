import { useState, useEffect } from "react";
import { toast } from "sonner";

declare global {
  interface Window {
    MercadoPago?: any;
  }
}

interface MercadoPagoCheckoutProps {
  amount: number;
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: any[];
  onPaymentSuccess?: (paymentId: string) => void;
}

export const MercadoPagoCheckout = ({
  amount,
  orderId,
  customerName,
  customerEmail,
  customerPhone,
  items,
  onPaymentSuccess,
}: MercadoPagoCheckoutProps) => {
  const [loading, setLoading] = useState(false);
  const MP_PUBLIC_KEY = import.meta.env.VITE_MERCADO_PAGO_PUBLIC_KEY || '';

  useEffect(() => {
    // Carrega script do Mercado Pago
    if (!window.MercadoPago) {
      const script = document.createElement('script');
      script.src = 'https://sdk.mercadopago.com/js/v2';
      script.async = true;
      script.onload = () => {
        if (window.MercadoPago) {
          window.MercadoPago.setPublishableKey(MP_PUBLIC_KEY);
        }
      };
      document.head.appendChild(script);
    }
  }, [MP_PUBLIC_KEY]);

  const handlePayment = async () => {
    if (!MP_PUBLIC_KEY) {
      toast.error("Chave de API do Mercado Pago não configurada");
      return;
    }

    setLoading(true);
    try {
      // Criar preferência de pagamento
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          amount,
          customerName,
          customerEmail,
          customerPhone,
          items,
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao processar pagamento');
      }

      const { initPoint } = await response.json();

      // Redirecionar para Mercado Pago
      if (initPoint) {
        window.location.href = initPoint;
      }
    } catch (error) {
      console.error('Erro ao criar pagamento:', error);
      toast.error(error instanceof Error ? error.message : 'Erro ao processar pagamento');
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading || !amount}
      className="w-full rounded-full bg-blue-600 py-3 text-base font-semibold text-white hover:bg-blue-700 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
    >
      {loading && <div className="h-4 w-4 border-2 border-white border-r-transparent rounded-full animate-spin" />}
      {loading ? 'Processando...' : `Pagar com Mercado Pago - R$${amount.toFixed(2)}`}
    </button>
  );
};
