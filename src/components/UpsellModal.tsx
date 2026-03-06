import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { upsellProducts } from "@/data/menu";
import { useCart } from "@/contexts/CartContext";
import { Plus } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
}

const UpsellModal = ({ open, onClose }: Props) => {
  const { addItem } = useCart();

  const quickAdd = (product: typeof upsellProducts[0]) => {
    addItem({
      id: product.id,
      product,
      quantity: 1,
      selectedExtras: [],
      unitPrice: product.price,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="border-border bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">Complete seu pedido ✨</DialogTitle>
          <DialogDescription>
            Adicione itens extras ao seu pedido para deixar ainda melhor
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          {upsellProducts.map(p => (
            <div key={p.id} className="overflow-hidden rounded-lg border border-border bg-muted/30">
              <img src={p.image} alt={p.name} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              <div className="p-2.5">
                <p className="text-sm font-semibold truncate">{p.name}</p>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-sm font-bold text-secondary">R${p.price.toFixed(2)}</span>
                  <button onClick={() => quickAdd(p)}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground active:scale-90">
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <button onClick={onClose}
          className="w-full rounded-full border border-border py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          Não, obrigado
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default UpsellModal;
