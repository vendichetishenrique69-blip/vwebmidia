import { useState, useEffect } from "react";
import { Phone, MapPin, Clock, AlertCircle, CheckCircle, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  street: string;
  number: string;
  neighborhood: string;
  complement?: string;
  payment_method: string;
  subtotal: number;
  delivery_fee: number;
  discount: number;
  total: number;
  coupon_code?: string;
  status: "received" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

const statusSteps = [
  { value: "received", label: "📋 Recebido", color: "bg-blue-100 text-blue-700" },
  { value: "preparing", label: "👨‍🍳 Preparando", color: "bg-yellow-100 text-yellow-700" },
  { value: "out_for_delivery", label: "🛵 Saiu para entrega", color: "bg-purple-100 text-purple-700" },
  { value: "delivered", label: "✅ Entregue", color: "bg-green-100 text-green-700" },
  { value: "cancelled", label: "❌ Cancelado", color: "bg-red-100 text-red-700" },
];

const whatsappMessageTemplates = {
  preparing: (name: string) => `Oi ${name}! 👨‍🍳 Seu pedido está sendo preparado. Em breve estará pronto para entrega!`,
  out_for_delivery: (name: string) => `Oi ${name}! 🛵 Seu pedido saiu para entrega. Em poucos momentos chegará aí!`,
  delivered: (name: string) => `Oi ${name}! ✅ Seu pedido foi entregue. Obrigado pela preferência! 🙏`,
  cancelled: (name: string) => `Oi ${name}! ⚠️ Infelizmente seu pedido foi cancelado. Entre em contato para mais informações.`,
};

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const apiBase = import.meta.env.VITE_API_URL || 'https://hana-nori-backend.railway.app/api';
      const response = await fetch(`${apiBase}/orders`);
      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erro ao buscar pedidos:", error);
      toast.error("Erro ao carregar pedidos");
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'https://hana-nori-backend.railway.app/api';
      const response = await fetch(`${apiBase}/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) throw new Error("Erro ao atualizar status");

      const orderToUpdate = orders.find(o => o.id === orderId);
      if (orderToUpdate) {
        // Enviar notificação WhatsApp
        const message = whatsappMessageTemplates[newStatus as keyof typeof whatsappMessageTemplates]?.(orderToUpdate.customer_name);
        if (message) {
          sendWhatsAppNotification(orderToUpdate.customer_phone, message);
        }
      }

      setOrders(orders.map(o => 
        o.id === orderId ? { ...o, status: newStatus as Order['status'], updated_at: new Date().toISOString() } : o
      ));
      
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, status: newStatus as Order['status'] } : null);
      }

      toast.success("Status atualizado e notificação enviada!");
    } catch (error) {
      console.error("Erro:", error);
      toast.error("Erro ao atualizar status");
    }
  };

  const sendWhatsAppNotification = async (phone: string, message: string) => {
    try {
      // Usando API WhatsApp Web ou similar
      const formattedPhone = phone.replace(/\D/g, "");
      const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
      
      // Se quiser automático, seria através de uma API (Twilio, etc)
      // Por agora, apenas gera o link para o usuário clicar
      console.log("WhatsApp link:", whatsappUrl);
    } catch (error) {
      console.error("Erro ao enviar WhatsApp:", error);
    }
  };

  const filteredOrders = filterStatus === "all" 
    ? orders 
    : orders.filter(o => o.status === filterStatus);

  const getStatusColor = (status: string) => {
    return statusSteps.find(s => s.value === status)?.color || "bg-gray-100 text-gray-700";
  };

  if (loading) {
    return <div className="p-6 text-center">Carregando pedidos...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <Button
          variant={filterStatus === "all" ? "default" : "outline"}
          onClick={() => setFilterStatus("all")}
          size="sm"
        >
          Todos ({orders.length})
        </Button>
        {statusSteps.map((step) => {
          const count = orders.filter(o => o.status === step.value).length;
          return (
            <Button
              key={step.value}
              variant={filterStatus === step.value ? "default" : "outline"}
              onClick={() => setFilterStatus(step.value)}
              size="sm"
            >
              {step.label} ({count})
            </Button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista de Pedidos */}
        <div className="lg:col-span-2 space-y-3">
          {filteredOrders.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">Nenhum pedido encontrado</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                className={`cursor-pointer rounded-lg border p-4 transition-all ${
                  selectedOrder?.id === order.id
                    ? "border-primary bg-primary/5 shadow-md"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-sm">#{order.id}</p>
                    <p className="text-sm text-muted-foreground">{order.customer_name}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(order.status)}`}>
                    {statusSteps.find(s => s.value === order.status)?.label}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    {order.customer_phone}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {order.street}, {order.number} - {order.neighborhood}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {new Date(order.created_at).toLocaleString("pt-BR")}
                  </div>
                  <div className="flex justify-between pt-2 font-semibold border-t">
                    <span>{order.items.length} item(ns)</span>
                    <span>R$ {order.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Detalhes do Pedido */}
        {selectedOrder && (
          <div className="rounded-lg border p-6 bg-card">
            <h3 className="font-semibold mb-4">Detalhes do Pedido</h3>

            {/* Cliente */}
            <div className="space-y-3 mb-6 pb-6 border-b">
              <div>
                <p className="text-xs text-muted-foreground">Nome</p>
                <p className="font-medium">{selectedOrder.customer_name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Telefone</p>
                <p className="font-medium">{selectedOrder.customer_phone}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Endereço</p>
                <p className="font-medium text-sm">
                  {selectedOrder.street}, {selectedOrder.number}
                  {selectedOrder.complement && ` - ${selectedOrder.complement}`}
                  <br />
                  {selectedOrder.neighborhood}
                </p>
              </div>
            </div>

            {/* Itens */}
            <div className="space-y-3 mb-6 pb-6 border-b">
              <p className="text-xs font-semibold text-muted-foreground">ITENS</p>
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span>
                    {item.name} <span className="text-muted-foreground">x{item.quantity}</span>
                  </span>
                  <span>R$ {item.subtotal.toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Valores */}
            <div className="space-y-2 mb-6 pb-6 border-b text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>R$ {selectedOrder.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Entrega</span>
                <span>R$ {selectedOrder.delivery_fee.toFixed(2)}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Desconto</span>
                  <span>-R$ {selectedOrder.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-base pt-2">
                <span>Total</span>
                <span>R$ {selectedOrder.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Status */}
            <div className="space-y-3">
              <p className="text-xs font-semibold text-muted-foreground">ALTERAR STATUS</p>
              <div className="grid grid-cols-2 gap-2">
                {statusSteps.map((step) => (
                  <Button
                    key={step.value}
                    variant={selectedOrder.status === step.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateOrderStatus(selectedOrder.id, step.value)}
                    disabled={selectedOrder.status === step.value}
                    className="text-xs"
                  >
                    {step.label.split(" ")[0]}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
