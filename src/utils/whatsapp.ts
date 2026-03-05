import type { CartItem } from "@/contexts/CartContext";

const WHATSAPP_NUMBER = "5548991219648";

export function generateWhatsAppMessage(
  items: CartItem[],
  subtotal: number,
  deliveryFee: number,
  discount: number,
  total: number,
  deliveryInfo?: { name: string; phone: string; street: string; number: string; neighborhood: string; complement: string } | null,
  couponCode?: string | null
): string {
  let msg = "Olá, gostaria de fazer este pedido no *Hana Nori*:\n\n";
  msg += "🍣 *Pedido:*\n";
  
  items.forEach(item => {
    msg += `${item.quantity}x ${item.product.name}`;
    if (item.selectedProtein) msg += ` (${item.selectedProtein.name})`;
    if (item.selectedExtras.length > 0) {
      msg += ` + ${item.selectedExtras.map(e => e.name).join(", ")}`;
    }
    msg += ` — R$${(item.unitPrice * item.quantity).toFixed(2)}\n`;
  });

  msg += `\n💰 *Subtotal:* R$${subtotal.toFixed(2)}`;
  if (discount > 0) {
    const discountAmount = (subtotal * discount) / 100;
    msg += `\n🏷️ *Desconto (${couponCode}):* -R$${discountAmount.toFixed(2)}`;
  }
  msg += `\n🛵 *Entrega:* R$${deliveryFee.toFixed(2)}`;
  msg += `\n\n✅ *Total: R$${total.toFixed(2)}*`;

  if (deliveryInfo) {
    msg += `\n\n📍 *Endereço:*\n${deliveryInfo.street}, ${deliveryInfo.number}`;
    if (deliveryInfo.complement) msg += ` - ${deliveryInfo.complement}`;
    msg += `\n${deliveryInfo.neighborhood}`;
    msg += `\n📞 ${deliveryInfo.phone}`;
    msg += `\n👤 ${deliveryInfo.name}`;
  }

  return msg;
}

export function openWhatsApp(message: string) {
  const encoded = encodeURIComponent(message);
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`, "_blank");
}
