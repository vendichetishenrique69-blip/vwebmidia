import React, { createContext, useContext, useState, useCallback } from "react";
import type { Product, Extra, ProteinOption } from "@/data/menu";
import { validateCoupon } from "@/lib/apiClient";
import { toast } from "sonner";

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selectedProtein?: ProteinOption;
  selectedExtras: Extra[];
  unitPrice: number;
}

interface DeliveryInfo {
  name: string;
  phone: string;
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
}

interface CartContextType {
  items: CartItem[];
  deliveryInfo: DeliveryInfo | null;
  deliveryFee: number;
  deliveryDistance: number | null;
  orderId: string | null;
  discount: number;
  couponCode: string | null;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  setDeliveryInfo: (info: DeliveryInfo) => void;
  setDeliveryFee: (fee: number) => void;
  setDeliveryDistance: (distance: number) => void;
  setOrderId: (id: string) => void;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  subtotal: number;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType>({} as CartContextType);

export const useCart = () => useContext(CartContext);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo | null>(null);
  const [deliveryFee, setDeliveryFee] = useState(8);
  const [deliveryDistance, setDeliveryDistance] = useState<number | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [couponCode, setCouponCode] = useState<string | null>(null);

  const addItem = useCallback((item: CartItem) => {
    setItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i);
      }
      return [...prev, item];
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity <= 0) {
      setItems(prev => prev.filter(i => i.id !== id));
    } else {
      setItems(prev => prev.map(i => i.id === id ? { ...i, quantity } : i));
    }
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setDiscount(0);
    setCouponCode(null);
    setOrderId(null);
    setDeliveryDistance(null);
  }, []);

  const applyCoupon = useCallback(async (code: string) => {
    try {
      const data = await validateCoupon(code);
      if (data.valid && data.coupon) {
        setDiscount(data.coupon.discount);
        setCouponCode(data.coupon.code);
        toast.success(`Cupom aplicado! ${data.coupon.discount}% de desconto`);
        return true;
      } else {
        toast.error(data.error || 'Cupom inválido');
        return false;
      }
    } catch (error) {
      console.error('Erro ao validar cupom:', error);
      toast.error('Erro ao validar cupom');
      return false;
    }
  }, []);

  const removeCoupon = useCallback(() => {
    setDiscount(0);
    setCouponCode(null);
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discountAmount = (subtotal * discount) / 100;
  const total = subtotal - discountAmount + deliveryFee;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      items, deliveryInfo, deliveryFee, deliveryDistance, orderId, discount, couponCode,
      addItem, removeItem, updateQuantity, clearCart,
      setDeliveryInfo, setDeliveryFee, setDeliveryDistance, setOrderId,
      applyCoupon, removeCoupon,
      subtotal, total, itemCount,
    }}>
      {children}
    </CartContext.Provider>
  );
};
