import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Loader2, QrCode, Download, Copy, CheckCircle2 } from "lucide-react";

declare global {
  interface Window {
    MercadoPago?: any;
    bricksBuilder?: any;
  }
}

interface MercadoPagoCheckoutProps {
  amount: number;
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: "mercadopago" | "pix" | "credit" | "debit" | "cash";
  items: any[];
  onPaymentSuccess?: (paymentId: string) => void;
}

export const MercadoPagoCheckout = ({
  amount,
  orderId,
  customerName,
  customerEmail,
  customerPhone,
  paymentMethod,
  items,
  onPaymentSuccess,
}: MercadoPagoCheckoutProps) => {
  const [loading, setLoading] = useState(false);
  const [brickLoaded, setBrickLoaded] = useState(false);
  const [pixData, setPixData] = useState<any>(null);
  const [boletoData, setBoletoData] = useState<any>(null);
  const [cashConfirmed, setCashConfirmed] = useState(false);
  const [copied, setCopied] = useState(false);

  const MP_PUBLIC_KEY = import.meta.env.VITE_MERCADO_PAGO_PUBLIC_KEY || '';
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
  const containerRef = useRef<HTMLDivElement>(null);
  const brickInstanceRef = useRef<any>(null);

  // Carrega SDK do Mercado Pago
  useEffect(() => {
    if (!window.MercadoPago && MP_PUBLIC_KEY) {
      const script = document.createElement('script');
      script.src = 'https://sdk.mercadopago.com/js/v2';
      script.async = true;
      script.onload = () => {
        if (window.MercadoPago) {
          const mp = new window.MercadoPago(MP_PUBLIC_KEY, {
            locale: 'pt-BR',
          });
          window.MercadoPago = mp;
          console.log('✅ Mercado Pago SDK carregado');
        }
      };
      script.onerror = () => {
        console.error('❌ Erro ao carregar SDK Mercado Pago');
        toast.error('Erro ao carregar Mercado Pago');
      };
      document.head.appendChild(script);
    }
  }, [MP_PUBLIC_KEY]);

  // Inicializa Payment Brick baseado no método de pagamento
  useEffect(() => {
    if (paymentMethod === "mercadopago" || paymentMethod === "credit" || paymentMethod === "debit") {
      initializePaymentBrick();
    } else if (paymentMethod === "pix") {
      initializePix();
    } else if (paymentMethod === "cash") {
      // Sem integração para dinheiro
      setBrickLoaded(true);
    }
  }, [paymentMethod, MP_PUBLIC_KEY]);

  const initializePaymentBrick = async () => {
    if (!window.MercadoPago || !containerRef.current) {
      setTimeout(initializePaymentBrick, 100);
      return;
    }

    try {
      const settings = {
        initialization: {
          amount,
          payer: {
            email: customerEmail || `${customerPhone}@hananori.local`,
            identification: {
              type: "CPF",
              number: "",
            },
          },
        },
        customization: {
          visual: {
            style: {
              theme: "dark",
            },
          },
          paymentMethods: {
            excluded: [],
            ...(paymentMethod === "credit" && { excluded: ["debit_card", "boleto", "pix"] }),
            ...(paymentMethod === "debit" && { excluded: ["credit_card", "boleto", "pix"] }),
          },
        },
        onSubmit: self.handlePaymentSubmit,
        onReady: () => {
          console.log('✅ Payment Brick pronto');
          setBrickLoaded(true);
        },
        onError: (error: any) => {
          console.error('❌ Erro no Payment Brick:', error);
          toast.error('Erro ao carregar opções de pagamento');
        },
      };

      const bricksBuilder = window.MercadoPago.bricksBuilder();
      brickInstanceRef.current = bricksBuilder;
      
      await bricksBuilder.create("payment", containerRef.current, settings);
    } catch (error) {
      console.error('❌ Erro ao criar Payment Brick:', error);
    }
  };

  const initializePix = async () => {
    setLoading(true);
    try {
      console.log('📋 Processando PIX...');

      const response = await fetch(`${API_URL}/payment/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          amount,
          paymentMethod: 'pix',
          customerName,
          customerEmail: customerEmail || `${customerPhone}@hananori.local`,
          customerPhone,
          items,
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao gerar PIX');
      }

      const data = await response.json();
      console.log('✅ PIX gerado:', data);
      setPixData(data);
      setBrickLoaded(true);
    } catch (error) {
      console.error('❌ Erro ao processar PIX:', error);
      toast.error('Erro ao gerar PIX');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSubmit = async (data: any) => {
    setLoading(true);
    try {
      console.log('💳 Processando pagamento...', data);

      const response = await fetch(`${API_URL}/payment/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          amount,
          paymentMethod: paymentMethod === "mercadopago" ? "card" : paymentMethod,
          customerName,
          customerEmail: customerEmail || `${customerPhone}@hananori.local`,
          customerPhone,
          items,
          paymentData: data,
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao processar pagamento');
      }

      const result = await response.json();
      console.log('✅ Pagamento processado:', result);

      if (result.status === "approved" || result.status === "pending") {
        toast.success(
          result.status === "approved"
            ? "Pagamento aprovado! 🎉"
            : "Pagamento em processamento..."
        );
        onPaymentSuccess?.(result.paymentId);
      } else {
        throw new Error('Pagamento recusado');
      }
    } catch (error) {
      console.error('❌ Erro:', error);
      toast.error(error instanceof Error ? error.message : "Erro ao processar pagamento");
    } finally {
      setLoading(false);
    }
  };

  const handleCashPayment = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/payment/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          amount,
          paymentMethod: 'cash',
          customerName,
          customerEmail: customerEmail || `${customerPhone}@hananori.local`,
          customerPhone,
          items,
        }),
      });

      if (!response.ok) throw new Error('Erro ao processar pagamento');

      const result = await response.json();
      console.log('✅ Pagamento em dinheiro confirmado:', result);
      toast.success('Pagamento confirmado! Pedido será entregue contra pagamento.');
      setCashConfirmed(true);
      onPaymentSuccess?.(result.paymentId);
    } catch (error) {
      console.error('❌ Erro:', error);
      toast.error('Erro ao confirmar pagamento');
    } finally {
      setLoading(false);
    }
  };

  const copyPixKey = () => {
    if (pixData?.qrCode) {
      navigator.clipboard.writeText(pixData.qrCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Código PIX copiado!');
    }
  };

  // Renderização condicional baseada no método de pagamento
  if (paymentMethod === "pix") {
    return (
      <div className="space-y-4">
        {pixData ? (
          <div className="rounded-lg border border-border bg-card p-6 space-y-4">
            <div className="text-center space-y-2">
              <QrCode className="h-8 w-8 mx-auto text-primary" />
              <h3 className="font-semibold">Escaneie o QR Code com seu app de banco</h3>
            </div>

            {pixData.qrCodeImage && (
              <div className="flex justify-center">
                <img src={pixData.qrCodeImage} alt="PIX QR Code" className="w-48 h-48" />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Código PIX (copia e cola)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={pixData.qrCode || ''}
                  readOnly
                  className="flex-1 rounded-lg border border-border bg-muted px-4 py-2 text-sm outline-none"
                />
                <button
                  onClick={copyPixKey}
                  className="rounded-lg bg-primary/20 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/30 transition-colors"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-sm text-amber-700">
              <p>Após confirmar o pagamento no seu app de banco, seu pedido será processado automaticamente.</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}
      </div>
    );
  }

  if (paymentMethod === "cash") {
    return (
      <div className="space-y-4">
        {!cashConfirmed ? (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-6 space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Pagamento em Dinheiro</h3>
              <p className="text-sm text-muted-foreground">
                O entregador levará a máquina de cartão. Você poderá pagar no dinheiro ou cartão na hora da entrega.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-background border border-border">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted-foreground">Total a pagar:</span>
                <span className="text-2xl font-bold text-secondary">R${amount.toFixed(2)}</span>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Tenha o valor exato se possível. O entregador pode não ter troco para valores muito altos.
            </p>

            <button
              onClick={handleCashPayment}
              disabled={loading}
              className="w-full rounded-full bg-primary py-4 text-base font-semibold text-primary-foreground glow-cherry transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Processando...
                </>
              ) : (
                "Confirmar Pagamento em Dinheiro"
              )}
            </button>
          </div>
        ) : (
          <div className="rounded-lg border border-green-500/30 bg-green-500/5 p-6 space-y-4 text-center">
            <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto" />
            <h3 className="font-semibold">Pagamento Confirmado!</h3>
            <p className="text-sm text-muted-foreground">
              Seu pedido foi confirmado. O entregador chegará em breve.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div ref={containerRef} id="payment-brick-container" />
      {!brickLoaded && (
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      )}
    </div>
  );
};

export default MercadoPagoCheckout;
