import { useState, useMemo } from "react";
import { X, Plus, Minus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { Product, ProteinOption, Extra } from "@/data/menu";
import { useCart } from "@/contexts/CartContext";
import UpsellModal from "./UpsellModal";

interface Props {
  product: Product;
  open: boolean;
  onClose: () => void;
}

const ProductCustomizationModal = ({ product, open, onClose }: Props) => {
  const { addItem } = useCart();
  const [selectedProtein, setSelectedProtein] = useState<ProteinOption | undefined>(
    product.proteins?.[0]
  );
  const [selectedExtras, setSelectedExtras] = useState<Extra[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [showUpsell, setShowUpsell] = useState(false);

  const unitPrice = useMemo(() => {
    let price = product.price;
    if (selectedProtein) price += selectedProtein.price;
    selectedExtras.forEach(e => price += e.price);
    return price;
  }, [product.price, selectedProtein, selectedExtras]);

  const toggleExtra = (extra: Extra) => {
    setSelectedExtras(prev =>
      prev.find(e => e.id === extra.id)
        ? prev.filter(e => e.id !== extra.id)
        : [...prev, extra]
    );
  };

  const handleAdd = () => {
    const cartItemId = `${product.id}-${selectedProtein?.id || "none"}-${selectedExtras.map(e => e.id).sort().join(",")}`;
    addItem({
      id: cartItemId,
      product,
      quantity,
      selectedProtein,
      selectedExtras,
      unitPrice,
    });
    onClose();
    setQuantity(1);
    setSelectedExtras([]);
    setSelectedProtein(product.proteins?.[0]);
    setShowUpsell(true);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">{product.name}</DialogTitle>
            <DialogDescription>
              Customize seu pedido selecionando proteína e extras
            </DialogDescription>
          </DialogHeader>

          <img src={product.image} alt={product.name} className="w-full rounded-lg aspect-video object-cover" />
          <p className="text-sm text-muted-foreground">{product.description}</p>

          {product.proteins && product.proteins.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-semibold text-sm text-secondary">Escolha a proteína</h4>
              {product.proteins.map(p => (
                <label key={p.id} className="flex items-center gap-3 rounded-lg border border-border p-3 cursor-pointer transition-colors hover:border-primary/50"
                  style={selectedProtein?.id === p.id ? { borderColor: "hsl(342 70% 41%)", background: "hsl(342 70% 41% / 0.08)" } : {}}>
                  <input type="radio" name="protein" checked={selectedProtein?.id === p.id}
                    onChange={() => setSelectedProtein(p)} className="accent-primary" />
                  <span className="flex-1 text-sm">{p.name}</span>
                  {p.price > 0 && <span className="text-xs text-secondary">+R${p.price.toFixed(2)}</span>}
                </label>
              ))}
            </div>
          )}

          {product.extras && product.extras.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-semibold text-sm text-secondary">Extras</h4>
              {product.extras.map(e => (
                <label key={e.id} className="flex items-center gap-3 rounded-lg border border-border p-3 cursor-pointer transition-colors hover:border-primary/50"
                  style={selectedExtras.find(x => x.id === e.id) ? { borderColor: "hsl(342 70% 41%)", background: "hsl(342 70% 41% / 0.08)" } : {}}>
                  <input type="checkbox" checked={!!selectedExtras.find(x => x.id === e.id)}
                    onChange={() => toggleExtra(e)} className="accent-primary" />
                  <span className="flex-1 text-sm">{e.name}</span>
                  <span className="text-xs text-secondary">+R${e.price.toFixed(2)}</span>
                </label>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-border pt-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-6 text-center font-semibold">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button onClick={handleAdd}
              className="rounded-full bg-primary px-6 py-2.5 font-semibold text-primary-foreground transition-all hover:glow-cherry active:scale-95">
              Adicionar R${(unitPrice * quantity).toFixed(2)}
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <UpsellModal open={showUpsell} onClose={() => setShowUpsell(false)} />
    </>
  );
};

export default ProductCustomizationModal;
