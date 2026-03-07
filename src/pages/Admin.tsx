import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Plus, Trash2, Edit, Save, X, RotateCcw, Image, Tag, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getProducts, saveProducts, getCategories, saveCategories, getCoupons, saveCoupons, resetToDefaults } from "@/data/menuStore";
import type { Product, Category, Coupon, Extra, ProteinOption } from "@/data/menu";
import { AdminOrders } from "@/components/AdminOrders";
import { useAuth } from "@/contexts/AuthContext";
import { supabaseApiClient } from "@/lib/supabaseApiClient";

const tabs = ["Pedidos", "Produtos", "Categorias", "Cupons"];

interface ProductFormData {
  id: string;
  name: string;
  description: string;
  price: string;
  image: string;
  category: string;
  badge: string;
  featured: boolean;
  proteins: ProteinOption[];
  extras: Extra[];
}

const emptyProductForm: ProductFormData = {
  id: "", name: "", description: "", price: "", image: "", category: "", badge: "", featured: false, proteins: [], extras: [],
};

const Admin = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  // Product editing
  const [editingProduct, setEditingProduct] = useState<ProductFormData | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  // Category editing
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isNewCategory, setIsNewCategory] = useState(false);

  // Coupon editing
  const [editingCoupon, setEditingCoupon] = useState<{ code: string; discount: string; description: string } | null>(null);
  const [isNewCoupon, setIsNewCoupon] = useState(false);

  // Extras/Proteins inline editing
  const [newExtra, setNewExtra] = useState({ name: "", price: "" });
  const [newProtein, setNewProtein] = useState({ name: "", price: "" });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/admin/login");
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      setProducts(getProducts());
      setCategories(getCategories());
      setCoupons(getCoupons());
    }
  }, [isAuthenticated]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Verificando autenticação...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }
  

  // === PRODUCTS ===
  const openProductForm = (product?: Product) => {
    if (product) {
      setEditingProduct({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price.toString(),
        image: product.image,
        category: product.category,
        badge: product.badge || "",
        featured: product.featured || false,
        proteins: product.proteins || [],
        extras: product.extras || [],
      });
      setIsNewProduct(false);
    } else {
      setEditingProduct({ ...emptyProductForm, id: `product-${Date.now()}`, category: categories[0]?.id || "" });
      setIsNewProduct(true);
    }
  };

  const handleImageUpload = async (file: File) => {
    if (!editingProduct) return;

    try {
      setIsUploadingImage(true);

      const productId = editingProduct.id || `product-${Date.now()}`;
      const imageUrl = await supabaseApiClient.uploadProductImage(file, productId);

      setEditingProduct({ ...editingProduct, id: productId, image: imageUrl });
      toast.success("Imagem enviada com sucesso!");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Falha ao enviar a imagem";
      toast.error(message);
    } finally {
      setIsUploadingImage(false);
      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
    }
  };

  const saveProduct = () => {
    if (!editingProduct) return;
    const { name, price, category, description } = editingProduct;
    if (!name || !price || !category) {
      toast.error("Preencha nome, preço e categoria");
      return;
    }

    const productData: Product = {
      id: editingProduct.id || `product-${Date.now()}`,
      name,
      description,
      price: parseFloat(price),
      image: editingProduct.image || "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop",
      category,
      badge: editingProduct.badge || undefined,
      featured: editingProduct.featured,
      proteins: editingProduct.proteins.length > 0 ? editingProduct.proteins : undefined,
      extras: editingProduct.extras.length > 0 ? editingProduct.extras : undefined,
    };

    let updated: Product[];
    if (isNewProduct) {
      updated = [...products, productData];
    } else {
      updated = products.map(p => p.id === productData.id ? productData : p);
    }
    setProducts(updated);
    saveProducts(updated);
    setEditingProduct(null);
    toast.success(isNewProduct ? "Produto criado!" : "Produto atualizado!");
  };

  const deleteProduct = (id: string) => {
    if (!confirm("Deletar este produto?")) return;
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    saveProducts(updated);
    toast.success("Produto deletado");
  };

  const addExtra = () => {
    if (!editingProduct || !newExtra.name) return;
    const extra: Extra = { id: `extra-${Date.now()}`, name: newExtra.name, price: parseFloat(newExtra.price) || 0 };
    setEditingProduct({ ...editingProduct, extras: [...editingProduct.extras, extra] });
    setNewExtra({ name: "", price: "" });
  };

  const removeExtra = (id: string) => {
    if (!editingProduct) return;
    setEditingProduct({ ...editingProduct, extras: editingProduct.extras.filter(e => e.id !== id) });
  };

  const addProtein = () => {
    if (!editingProduct || !newProtein.name) return;
    const protein: ProteinOption = { id: `protein-${Date.now()}`, name: newProtein.name, price: parseFloat(newProtein.price) || 0 };
    setEditingProduct({ ...editingProduct, proteins: [...editingProduct.proteins, protein] });
    setNewProtein({ name: "", price: "" });
  };

  const removeProtein = (id: string) => {
    if (!editingProduct) return;
    setEditingProduct({ ...editingProduct, proteins: editingProduct.proteins.filter(p => p.id !== id) });
  };

  // === CATEGORIES ===
  const openCategoryForm = (cat?: Category) => {
    if (cat) {
      setEditingCategory({ ...cat });
      setIsNewCategory(false);
    } else {
      setEditingCategory({ id: "", name: "", emoji: "🍣" });
      setIsNewCategory(true);
    }
  };

  const saveCategory = () => {
    if (!editingCategory || !editingCategory.name) {
      toast.error("Preencha o nome da categoria");
      return;
    }
    let updated: Category[];
    if (isNewCategory) {
      const newCat = { ...editingCategory, id: editingCategory.name.toLowerCase().replace(/\s+/g, "-") };
      updated = [...categories, newCat];
    } else {
      updated = categories.map(c => c.id === editingCategory.id ? editingCategory : c);
    }
    setCategories(updated);
    saveCategories(updated);
    setEditingCategory(null);
    toast.success(isNewCategory ? "Categoria criada!" : "Categoria atualizada!");
  };

  const deleteCategory = (id: string) => {
    const hasProducts = products.some(p => p.category === id);
    if (hasProducts) {
      toast.error("Remova os produtos desta categoria antes de deletá-la");
      return;
    }
    if (!confirm("Deletar esta categoria?")) return;
    const updated = categories.filter(c => c.id !== id);
    setCategories(updated);
    saveCategories(updated);
    toast.success("Categoria deletada");
  };

  // === COUPONS ===
  const openCouponForm = (coupon?: Coupon) => {
    if (coupon) {
      setEditingCoupon({ code: coupon.code, discount: coupon.discount.toString(), description: coupon.description });
      setIsNewCoupon(false);
    } else {
      setEditingCoupon({ code: "", discount: "", description: "" });
      setIsNewCoupon(true);
    }
  };

  const saveCoupon = () => {
    if (!editingCoupon || !editingCoupon.code || !editingCoupon.discount) {
      toast.error("Preencha código e desconto");
      return;
    }
    const couponData: Coupon = {
      code: editingCoupon.code.toUpperCase(),
      discount: parseFloat(editingCoupon.discount),
      description: editingCoupon.description,
    };
    let updated: Coupon[];
    if (isNewCoupon) {
      if (coupons.some(c => c.code === couponData.code)) {
        toast.error("Cupom já existe");
        return;
      }
      updated = [...coupons, couponData];
    } else {
      updated = coupons.map(c => c.code === couponData.code ? couponData : c);
    }
    setCoupons(updated);
    saveCoupons(updated);
    setEditingCoupon(null);
    toast.success(isNewCoupon ? "Cupom criado!" : "Cupom atualizado!");
  };

  const deleteCoupon = (code: string) => {
    if (!confirm("Deletar este cupom?")) return;
    const updated = coupons.filter(c => c.code !== code);
    setCoupons(updated);
    saveCoupons(updated);
    toast.success("Cupom deletado");
  };

  const handleReset = () => {
    if (!confirm("Restaurar cardápio original? Todas as edições serão perdidas.")) return;
    resetToDefaults();
    setProducts(getProducts());
    setCategories(getCategories());
    setCoupons(getCoupons());
    toast.success("Cardápio restaurado ao original");
  };

  const inputClass = "w-full rounded-lg border border-border bg-muted px-3 py-2.5 text-sm outline-none focus:border-primary";

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="font-display text-lg font-semibold text-gradient-gold">🍣 Editor do Cardápio</h1>
          </div>
          <button onClick={handleReset} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
            <RotateCcw className="h-3.5 w-3.5" /> Restaurar
          </button>
        </div>
        <div className="flex gap-1 mt-3 overflow-x-auto scrollbar-hide">
          {tabs.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                activeTab === tab ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="container max-w-4xl px-4 py-4">
        {/* === PEDIDOS === */}
        {activeTab === "Pedidos" && (
          <AdminOrders />
        )}

        {/* === PRODUTOS === */}
        {activeTab === "Produtos" && (
          <div className="space-y-4">
            <button onClick={() => openProductForm()} className="w-full flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 p-4 text-sm font-medium text-primary hover:bg-primary/10 transition-colors">
              <Plus className="h-4 w-4" /> Adicionar Produto
            </button>

            {/* Product Form Modal */}
            {editingProduct && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                <div className="bg-card border border-border rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold">{isNewProduct ? "Novo Produto" : "Editar Produto"}</h2>
                    <button onClick={() => setEditingProduct(null)} className="text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button>
                  </div>

                  <input placeholder="Nome do produto *" value={editingProduct.name} onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })} className={inputClass} />
                  <textarea placeholder="Descrição" value={editingProduct.description} onChange={e => setEditingProduct({ ...editingProduct, description: e.target.value })} className={`${inputClass} min-h-[80px] resize-none`} />

                  <div className="grid grid-cols-2 gap-3">
                    <input type="number" step="0.01" placeholder="Preço *" value={editingProduct.price} onChange={e => setEditingProduct({ ...editingProduct, price: e.target.value })} className={inputClass} />
                    <select value={editingProduct.category} onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })} className={inputClass}>
                      <option value="">Categoria *</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground flex items-center gap-1"><Image className="h-3 w-3" /> URL da imagem</label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        disabled={isUploadingImage}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-muted px-3 py-2.5 text-sm transition-colors hover:bg-muted/80 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Upload className="h-4 w-4" />
                        {isUploadingImage ? "Enviando imagem..." : "Enviar do celular/PC"}
                      </button>
                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void handleImageUpload(file);
                          }
                        }}
                      />
                    </div>
                    <input placeholder="https://..." value={editingProduct.image} onChange={e => setEditingProduct({ ...editingProduct, image: e.target.value })} className={inputClass} />
                    {editingProduct.image && (
                      <img src={editingProduct.image} alt="Preview" className="mt-2 h-24 w-full rounded-lg object-cover border border-border" />
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Badge (ex: Mais pedido 🔥)" value={editingProduct.badge} onChange={e => setEditingProduct({ ...editingProduct, badge: e.target.value })} className={inputClass} />
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="checkbox" checked={editingProduct.featured} onChange={e => setEditingProduct({ ...editingProduct, featured: e.target.checked })} className="accent-primary" />
                      Destaque
                    </label>
                  </div>

                  {/* Proteins */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Proteínas</label>
                    {editingProduct.proteins.map(p => (
                      <div key={p.id} className="flex items-center gap-2 text-sm bg-muted rounded-lg px-3 py-1.5">
                        <span className="flex-1">{p.name}</span>
                        <span className="text-muted-foreground">+R${p.price.toFixed(2)}</span>
                        <button onClick={() => removeProtein(p.id)} className="text-red-500 hover:text-red-400"><X className="h-3.5 w-3.5" /></button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <input placeholder="Nome" value={newProtein.name} onChange={e => setNewProtein({ ...newProtein, name: e.target.value })} className={`${inputClass} flex-1`} />
                      <input type="number" step="0.01" placeholder="Preço" value={newProtein.price} onChange={e => setNewProtein({ ...newProtein, price: e.target.value })} className={`${inputClass} w-20`} />
                      <button onClick={addProtein} className="px-3 rounded-lg bg-primary/10 text-primary text-sm hover:bg-primary/20"><Plus className="h-4 w-4" /></button>
                    </div>
                  </div>

                  {/* Extras */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Extras</label>
                    {editingProduct.extras.map(e => (
                      <div key={e.id} className="flex items-center gap-2 text-sm bg-muted rounded-lg px-3 py-1.5">
                        <span className="flex-1">{e.name}</span>
                        <span className="text-muted-foreground">+R${e.price.toFixed(2)}</span>
                        <button onClick={() => removeExtra(e.id)} className="text-red-500 hover:text-red-400"><X className="h-3.5 w-3.5" /></button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <input placeholder="Nome" value={newExtra.name} onChange={e => setNewExtra({ ...newExtra, name: e.target.value })} className={`${inputClass} flex-1`} />
                      <input type="number" step="0.01" placeholder="Preço" value={newExtra.price} onChange={e => setNewExtra({ ...newExtra, price: e.target.value })} className={`${inputClass} w-20`} />
                      <button onClick={addExtra} className="px-3 rounded-lg bg-primary/10 text-primary text-sm hover:bg-primary/20"><Plus className="h-4 w-4" /></button>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button onClick={saveProduct} className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 rounded-lg font-medium text-sm hover:bg-primary/90 transition-colors">
                      <Save className="h-4 w-4" /> {isNewProduct ? "Criar" : "Salvar"}
                    </button>
                    <button onClick={() => setEditingProduct(null)} className="px-4 border border-border rounded-lg text-sm hover:bg-muted transition-colors">
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Product List by Category */}
            {categories.map(cat => {
              const catProducts = products.filter(p => p.category === cat.id);
              if (catProducts.length === 0) return null;
              return (
                <div key={cat.id}>
                  <h3 className="text-sm font-semibold text-secondary mb-2">{cat.emoji} {cat.name} ({catProducts.length})</h3>
                  <div className="space-y-2">
                    {catProducts.map(p => (
                      <div key={p.id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                        <img src={p.image} alt={p.name} className="h-14 w-14 rounded-lg object-cover flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{p.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{p.description}</p>
                          {p.badge && <span className="text-[10px] text-primary">{p.badge}</span>}
                        </div>
                        <span className="text-sm font-bold text-secondary flex-shrink-0">R${p.price.toFixed(2)}</span>
                        <div className="flex gap-1 flex-shrink-0">
                          <button onClick={() => openProductForm(p)} className="p-2 hover:bg-muted rounded-lg transition-colors"><Edit className="h-4 w-4" /></button>
                          <button onClick={() => deleteProduct(p.id)} className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg transition-colors"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* === CATEGORIAS === */}
        {activeTab === "Categorias" && (
          <div className="space-y-4">
            <button onClick={() => openCategoryForm()} className="w-full flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 p-4 text-sm font-medium text-primary hover:bg-primary/10 transition-colors">
              <Plus className="h-4 w-4" /> Adicionar Categoria
            </button>

            {editingCategory && (
              <div className="bg-card border border-border rounded-lg p-4 space-y-3">
                <h3 className="text-sm font-semibold">{isNewCategory ? "Nova Categoria" : "Editar Categoria"}</h3>
                <div className="grid grid-cols-4 gap-3">
                  <input placeholder="Emoji" value={editingCategory.emoji} onChange={e => setEditingCategory({ ...editingCategory, emoji: e.target.value })}
                    className={`${inputClass} text-center text-xl`} maxLength={4} />
                  <input placeholder="Nome da categoria *" value={editingCategory.name} onChange={e => setEditingCategory({ ...editingCategory, name: e.target.value })}
                    className={`${inputClass} col-span-3`} />
                </div>
                <div className="flex gap-2">
                  <button onClick={saveCategory} className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg text-sm font-medium hover:bg-primary/90">
                    {isNewCategory ? "Criar" : "Salvar"}
                  </button>
                  <button onClick={() => setEditingCategory(null)} className="px-4 border border-border rounded-lg text-sm hover:bg-muted">Cancelar</button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {categories.map(cat => (
                <div key={cat.id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
                  <span className="text-2xl">{cat.emoji}</span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{cat.name}</p>
                    <p className="text-xs text-muted-foreground">{products.filter(p => p.category === cat.id).length} produtos</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openCategoryForm(cat)} className="p-2 hover:bg-muted rounded-lg"><Edit className="h-4 w-4" /></button>
                    <button onClick={() => deleteCategory(cat.id)} className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === CUPONS === */}
        {activeTab === "Cupons" && (
          <div className="space-y-4">
            <button onClick={() => openCouponForm()} className="w-full flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 p-4 text-sm font-medium text-primary hover:bg-primary/10 transition-colors">
              <Plus className="h-4 w-4" /> Adicionar Cupom
            </button>

            {editingCoupon && (
              <div className="bg-card border border-border rounded-lg p-4 space-y-3">
                <h3 className="text-sm font-semibold">{isNewCoupon ? "Novo Cupom" : "Editar Cupom"}</h3>
                <div className="grid grid-cols-3 gap-3">
                  <input placeholder="Código *" value={editingCoupon.code} onChange={e => setEditingCoupon({ ...editingCoupon, code: e.target.value.toUpperCase() })}
                    className={`${inputClass} font-mono`} disabled={!isNewCoupon} />
                  <input type="number" step="0.1" placeholder="Desconto % *" value={editingCoupon.discount}
                    onChange={e => setEditingCoupon({ ...editingCoupon, discount: e.target.value })} className={inputClass} />
                  <input placeholder="Descrição" value={editingCoupon.description} onChange={e => setEditingCoupon({ ...editingCoupon, description: e.target.value })}
                    className={inputClass} />
                </div>
                <div className="flex gap-2">
                  <button onClick={saveCoupon} className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg text-sm font-medium hover:bg-primary/90">
                    {isNewCoupon ? "Criar" : "Salvar"}
                  </button>
                  <button onClick={() => setEditingCoupon(null)} className="px-4 border border-border rounded-lg text-sm hover:bg-muted">Cancelar</button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {coupons.map(c => (
                <div key={c.code} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
                  <div>
                    <p className="font-mono text-sm font-bold text-secondary">{c.code}</p>
                    <p className="text-xs text-muted-foreground">{c.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground">{c.discount}%</span>
                    <button onClick={() => openCouponForm(c)} className="p-2 hover:bg-muted rounded-lg"><Edit className="h-4 w-4" /></button>
                    <button onClick={() => deleteCoupon(c.code)} className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
