import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabaseApiClient } from '@/lib/supabaseApiClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Package, MapPin, Percent } from 'lucide-react';
import { toast } from 'sonner';

interface CheckoutItem {
  productId: string;
  quantity: number;
  price: number;
}

interface CheckoutProps {
  items: CheckoutItem[];
  subtotal: number;
}

export function CheckoutSupabase({ items, subtotal }: CheckoutProps) {
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [discount, setDiscount] = useState(0);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  const navigate = useNavigate();
  const { user } = useAuth();

  if (!user) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Você precisa estar logado para fazer pedidos</AlertDescription>
      </Alert>
    );
  }

  const handleApplyCoupon = async () => {
    if (!couponCode) return;

    try {
      const coupon = await supabaseApiClient.applyCoupon(couponCode);
      const discountValue = coupon.discount_percent
        ? (subtotal * coupon.discount_percent) / 100
        : coupon.discount_fixed || 0;

      setDiscount(discountValue);
      setAppliedCoupon(couponCode);
      toast.success('Cupom aplicado com sucesso!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Cupom inválido');
    }
  };

  const calculateDeliveryFee = async () => {
    if (!deliveryAddress) {
      toast.error('Digite um endereço de entrega');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('/api/calculate-delivery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantAddress: 'Rua das Flores, 100, São Paulo, SP',
          customerAddress: deliveryAddress,
        }),
      });

      if (!response.ok) throw new Error('Erro ao calcular entrega');

      const data = await response.json();
      setDeliveryFee(data.fee);
    } catch (err) {
      toast.error('Erro ao calcular taxa de entrega');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrder = async () => {
    if (!deliveryAddress) {
      setError('Endereço de entrega é obrigatório');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const order = await supabaseApiClient.createOrder(
        user.id,
        items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        subtotal + deliveryFee - discount,
        deliveryAddress,
        notes
      );

      toast.success('Pedido criado com sucesso!');
      navigate(`/confirmation/${order.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar pedido');
    } finally {
      setLoading(false);
    }
  };

  const total = subtotal + deliveryFee - discount;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Resumo do Pedido
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal:</span>
              <span>R$ {subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span className="text-muted-foreground">Desconto:</span>
                <span>-R$ {discount.toFixed(2)}</span>
              </div>
            )}
            {deliveryFee > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Taxa de entrega:</span>
                <span>R$ {deliveryFee.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-semibold border-t pt-2">
              <span>Total:</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Endereço de Entrega
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">Endereço</label>
            <Input
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Rua, número, complemento, cidade, estado"
              disabled={loading}
            />
          </div>

          <Button
            onClick={calculateDeliveryFee}
            variant="outline"
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Calculando...' : 'Calcular Taxa'}
          </Button>

          <div className="space-y-2">
            <label className="text-sm font-medium">Observações (opcional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Alergias, preferências, etc."
              disabled={loading}
              className="w-full p-2 border rounded-md text-sm"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Percent className="w-5 h-5" />
            Código de Desconto
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Digite o código"
              disabled={loading || !!appliedCoupon}
            />
            <Button
              onClick={handleApplyCoupon}
              disabled={loading || !!appliedCoupon}
              variant={appliedCoupon ? 'secondary' : 'default'}
            >
              {appliedCoupon ? '✓ Aplicado' : 'Aplicar'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Button
        onClick={handleCreateOrder}
        disabled={loading || !deliveryAddress}
        size="lg"
        className="w-full"
      >
        {loading ? 'Processando...' : 'Ir para Pagamento'}
      </Button>
    </div>
  );
}
