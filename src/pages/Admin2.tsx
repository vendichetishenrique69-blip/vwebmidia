import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  adminGetProducts,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminGetCoupons,
  adminCreateCoupon,
  adminUpdateCoupon,
  adminDeleteCoupon,
} from "@/lib/apiClient";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, Edit, Plus, LogOut, Lock } from "lucide-react";
import { toast } from "sonner";

interface Product {
  id: string;
  name: string;
  price: number;
  categoryId: string;
  emoji: string;
}

interface Coupon {
  code: string;
  discount: number;
  description: string;
}

export default function Admin() {
  const navigate = useNavigate();
  const { admin, token, logout, isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  // Product form
  const [productForm, setProductForm] = useState({
    name: "",
    price: "",
    categoryId: "sushi",
    emoji: "🍣",
  });
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Coupon form
  const [couponForm, setCouponForm] = useState({
    code: "",
    discount: "",
    description: "",
  });
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  // Segurança
  const [showSecurityModal, setShowSecurityModal] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/admin-login");
      return;
    }
    loadData();
  }, [isAuthenticated, token]);

  const loadData = async () => {
    if (!token) return;

    try {
      setLoading(true);
      const [productsRes, couponsRes] = await Promise.all([
        adminGetProducts(token),
        adminGetCoupons(token),
      ]);

      setProducts(productsRes);
      setCoupons(couponsRes);
    } catch (error) {
      toast.error("Erro ao carregar dados");
    } finally {
      setLoading(false);
    }
  };

  // PRODUTOS
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      if (editingProduct) {
        await adminUpdateProduct(token, editingProduct.id, productForm);
        toast.success("Produto atualizado");
      } else {
        await adminCreateProduct(token, productForm);
        toast.success("Produto criado");
      }

      setProductForm({ name: "", price: "", categoryId: "sushi", emoji: "🍣" });
      setEditingProduct(null);
      await loadData();
    } catch (error) {
      toast.error("Erro ao salvar produto");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!token || !confirm("Tem certeza?")) return;

    try {
      await adminDeleteProduct(token, id);
      toast.success("Produto deletado");
      await loadData();
    } catch (error) {
      toast.error("Erro ao deletar produto");
    }
  };

  const startEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      price: product.price.toString(),
      categoryId: product.categoryId,
      emoji: product.emoji,
    });
  };

  // CUPONS
  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      if (editingCoupon) {
        await adminUpdateCoupon(token, editingCoupon.code, {
          discount: couponForm.discount,
          description: couponForm.description,
        });
        toast.success("Cupom atualizado");
      } else {
        await adminCreateCoupon(token, couponForm);
        toast.success("Cupom criado");
      }

      setCouponForm({ code: "", discount: "", description: "" });
      setEditingCoupon(null);
      await loadData();
    } catch (error: any) {
      toast.error(error?.message || "Erro ao salvar cupom");
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    if (!token || !confirm("Tem certeza?")) return;

    try {
      await adminDeleteCoupon(token, code);
      toast.success("Cupom deletado");
      await loadData();
    } catch (error) {
      toast.error("Erro ao deletar cupom");
    }
  };

  const startEditCoupon = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setCouponForm({
      code: coupon.code,
      discount: coupon.discount.toString(),
      description: coupon.description,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🍣</div>
          <p className="text-muted-foreground">Carregando painel...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="container max-w-6xl px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="font-display text-2xl font-bold">🍣 Painel Admin</h1>
            <p className="text-sm text-muted-foreground">Bem-vindo, {admin?.username}</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowSecurityModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted transition-colors"
            >
              <Lock className="h-4 w-4" />
              Segurança
            </button>
            <button
              onClick={() => {
                logout();
                navigate("/");
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </div>
        </div>
      </div>

      <div className="container max-w-6xl px-4 pt-6">
        <Tabs defaultValue="products" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="products">Produtos</TabsTrigger>
            <TabsTrigger value="coupons">Cupons</TabsTrigger>
          </TabsList>

          {/* PRODUTOS */}
          <TabsContent value="products" className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="font-display text-lg font-semibold mb-4">
                {editingProduct ? "Editar Produto" : "Criar Novo Produto"}
              </h2>

              <form onSubmit={handleAddProduct} className="grid gap-4">
                <div className="grid grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Nome"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="col-span-2 px-4 py-2 border border-border rounded-lg bg-muted focus:border-primary outline-none"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Emoji 🍣"
                    maxLength={2}
                    value={productForm.emoji}
                    onChange={(e) => setProductForm({ ...productForm, emoji: e.target.value })}
                    className="px-4 py-2 border border-border rounded-lg bg-muted focus:border-primary outline-none text-center"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Preço"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="px-4 py-2 border border-border rounded-lg bg-muted focus:border-primary outline-none"
                    required
                  />
                  <select
                    value={productForm.categoryId}
                    onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                    className="px-4 py-2 border border-border rounded-lg bg-muted focus:border-primary outline-none"
                  >
                    <option value="sushi">Sushi</option>
                    <option value="temaki">Temaki</option>
                    <option value="hot-roll">Hot Roll</option>
                    <option value="uramaki">Uramaki</option>
                    <option value="bebidas">Bebidas</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors"
                  >
                    {editingProduct ? "Atualizar" : "Criar"} Produto
                  </button>
                  {editingProduct && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(null);
                        setProductForm({ name: "", price: "", categoryId: "sushi", emoji: "🍣" });
                      }}
                      className="px-4 rounded-lg border border-border hover:bg-muted transition-colors"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Lista de Produtos */}
            <div className="grid gap-4">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-card border border-border rounded-lg p-4 flex justify-between items-center"
                >
                  <div>
                    <p className="font-semibold">
                      {product.emoji} {product.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      R${product.price.toFixed(2)} • {product.categoryId}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => startEditProduct(product)}
                      className="p-2 hover:bg-muted rounded transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="p-2 hover:bg-red-500/10 text-red-500 rounded transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* CUPONS */}
          <TabsContent value="coupons" className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="font-display text-lg font-semibold mb-4">
                {editingCoupon ? "Editar Cupom" : "Criar Novo Cupom"}
              </h2>

              <form onSubmit={handleAddCoupon} className="grid gap-4">
                <div className="grid grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Código (ex: PROMO10)"
                    value={couponForm.code}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
                    }
                    className="px-4 py-2 border border-border rounded-lg bg-muted focus:border-primary outline-none"
                    disabled={!!editingCoupon}
                    required
                  />
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Desconto (%)"
                    value={couponForm.discount}
                    onChange={(e) => setCouponForm({ ...couponForm, discount: e.target.value })}
                    className="px-4 py-2 border border-border rounded-lg bg-muted focus:border-primary outline-none"
                    required
                  />
                </div>

                <input
                  type="text"
                  placeholder="Descrição (ex: 10% para primeiros clientes)"
                  value={couponForm.description}
                  onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                  className="px-4 py-2 border border-border rounded-lg bg-muted focus:border-primary outline-none"
                  required
                />

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors"
                  >
                    {editingCoupon ? "Atualizar" : "Criar"} Cupom
                  </button>
                  {editingCoupon && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCoupon(null);
                        setCouponForm({ code: "", discount: "", description: "" });
                      }}
                      className="px-4 rounded-lg border border-border hover:bg-muted transition-colors"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Lista de Cupons */}
            <div className="grid gap-4">
              {coupons.map((coupon) => (
                <div
                  key={coupon.code}
                  className="bg-card border border-border rounded-lg p-4 flex justify-between items-center"
                >
                  <div>
                    <p className="font-semibold text-green-500">{coupon.code}</p>
                    <p className="text-sm text-muted-foreground">
                      {coupon.discount}% de desconto • {coupon.description}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => startEditCoupon(coupon)}
                      className="p-2 hover:bg-muted rounded transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCoupon(coupon.code)}
                      className="p-2 hover:bg-red-500/10 text-red-500 rounded transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Security Modal */}
      {showSecurityModal && (
        <SecurityModal
          onClose={() => setShowSecurityModal(false)}
          token={token || ""}
        />
      )}
    </div>
  );
}

function SecurityModal({ onClose, token }: { onClose: () => void; token: string }) {
  const [activeTab, setActiveTab] = useState<"password" | "2fa">("password");
  
  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // 2FA state
  const [twoFAStep, setTwoFAStep] = useState<"menu" | "setup" | "verify" | "disable">("menu");
  const [qrCode, setQrCode] = useState<string>("");
  const [secret, setSecret] = useState<string>("");
  const [verify2FACode, setVerify2FACode] = useState("");
  const [disable2FAPassword, setDisable2FAPassword] = useState("");
  const [twoFALoading, setTwoFALoading] = useState(false);
  const [twoFAMessage, setTwoFAMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [has2FA, setHas2FA] = useState(false);

  // Handle password change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordMessage(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://railway-link-production-f71c.up.railway.app/api'}/auth/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setPasswordMessage({ type: "success", text: "✅ Senha alterada com sucesso!" });
        setCurrentPassword("");
        setNewPassword("");
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setPasswordMessage({ type: "error", text: data.error || "Erro ao alterar senha" });
      }
    } catch (error) {
      setPasswordMessage({ type: "error", text: "Erro ao conectar com o servidor" });
    } finally {
      setPasswordLoading(false);
    }
  };

  // Handle 2FA setup
  const handleSetup2FA = async () => {
    setTwoFALoading(true);
    setTwoFAMessage(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://railway-link-production-f71c.up.railway.app/api'}/auth/setup-2fa`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setQrCode(data.qrCode);
        setSecret(data.secret);
        setTwoFAStep("verify");
      } else {
        setTwoFAMessage({ type: "error", text: data.error || "Erro ao configurar 2FA" });
      }
    } catch (error) {
      setTwoFAMessage({ type: "error", text: "Erro ao conectar com o servidor" });
    } finally {
      setTwoFALoading(false);
    }
  };

  // Handle verify 2FA
  const handleVerify2FA = async () => {
    setTwoFALoading(true);
    setTwoFAMessage(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://railway-link-production-f71c.up.railway.app/api'}/auth/enable-2fa`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          secret,
          code: verify2FACode,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setTwoFAMessage({ type: "success", text: "✅ 2FA ativado com sucesso!" });
        setTwoFAStep("menu");
        setVerify2FACode("");
        setQrCode("");
        setSecret("");
        setHas2FA(true);
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setTwoFAMessage({ type: "error", text: data.error || "Código inválido" });
      }
    } catch (error) {
      setTwoFAMessage({ type: "error", text: "Erro ao conectar com o servidor" });
    } finally {
      setTwoFALoading(false);
    }
  };

  // Handle disable 2FA
  const handleDisable2FA = async () => {
    setTwoFALoading(true);
    setTwoFAMessage(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://railway-link-production-f71c.up.railway.app/api'}/auth/disable-2fa`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          password: disable2FAPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setTwoFAMessage({ type: "success", text: "✅ 2FA desativado com sucesso!" });
        setDisable2FAPassword("");
        setHas2FA(false);
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setTwoFAMessage({ type: "error", text: data.error || "Erro ao desativar 2FA" });
      }
    } catch (error) {
      setTwoFAMessage({ type: "error", text: "Erro ao conectar com o servidor" });
    } finally {
      setTwoFALoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-card border border-border rounded-lg max-w-md w-full p-6 max-h-96 overflow-y-auto">
        <h2 className="font-display text-lg font-semibold mb-4">🔒 Segurança</h2>

        <div className="space-y-4">
          <button
            onClick={() => setActiveTab("password")}
            className={`w-full p-3 rounded-lg border text-left ${
              activeTab === "password"
                ? "border-primary bg-primary/10"
                : "border-border hover:bg-muted"
            }`}
          >
            <p className="font-semibold text-sm">Alterar Senha</p>
            <p className="text-xs text-muted-foreground">Atualize sua senha de acesso</p>
          </button>

          <button
            onClick={() => setActiveTab("2fa")}
            className={`w-full p-3 rounded-lg border text-left ${
              activeTab === "2fa"
                ? "border-primary bg-primary/10"
                : "border-border hover:bg-muted"
            }`}
          >
            <p className="font-semibold text-sm">Autenticação 2FA</p>
            <p className="text-xs text-muted-foreground">Configure verificação em 2 passos</p>
          </button>
        </div>

        {activeTab === "password" && (
          <form onSubmit={handleChangePassword} className="mt-6 space-y-4">
            {passwordMessage && (
              <div
                className={`p-3 rounded-lg text-sm ${
                  passwordMessage.type === "success"
                    ? "bg-green-500/10 text-green-700 border border-green-200"
                    : "bg-red-500/10 text-red-700 border border-red-200"
                }`}
              >
                {passwordMessage.text}
              </div>
            )}
            <input
              type="password"
              placeholder="Senha atual"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg bg-muted focus:border-primary outline-none text-sm"
              required
            />
            <input
              type="password"
              placeholder="Nova senha"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg bg-muted focus:border-primary outline-none text-sm"
              required
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={passwordLoading}
                className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg font-medium text-sm hover:bg-primary/90 disabled:opacity-50"
              >
                {passwordLoading ? "Atualizando..." : "Atualizar Senha"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 border border-border rounded-lg text-sm hover:bg-muted"
              >
                Fechar
              </button>
            </div>
          </form>
        )}

        {activeTab === "2fa" && (
          <div className="mt-6 space-y-4">
            {twoFAMessage && (
              <div
                className={`p-3 rounded-lg text-sm ${
                  twoFAMessage.type === "success"
                    ? "bg-green-500/10 text-green-700 border border-green-200"
                    : "bg-red-500/10 text-red-700 border border-red-200"
                }`}
              >
                {twoFAMessage.text}
              </div>
            )}

            {twoFAStep === "menu" && (
              <>
                <p className="text-sm text-muted-foreground">
                  Autenticação de dois fatores agrega segurança extra à sua conta.
                </p>
                <button
                  onClick={handleSetup2FA}
                  disabled={twoFALoading}
                  className="w-full bg-primary text-primary-foreground py-2 rounded-lg font-medium text-sm hover:bg-primary/90 disabled:opacity-50"
                >
                  {twoFALoading ? "Carregando..." : has2FA ? "Reconfigurar 2FA" : "Configurar 2FA"}
                </button>
                {has2FA && (
                  <button
                    onClick={() => setTwoFAStep("disable")}
                    className="w-full border border-red-500 text-red-500 py-2 rounded-lg font-medium text-sm hover:bg-red-500/10"
                  >
                    Desativar 2FA
                  </button>
                )}
              </>
            )}

            {twoFAStep === "verify" && (
              <>
                <p className="text-sm text-muted-foreground">
                  Escaneie este código QR com seu app autenticador (Google Authenticator, Authy, etc)
                </p>
                {qrCode && (
                  <div className="flex justify-center">
                    <img src={qrCode} alt="QR Code 2FA" className="w-40 h-40" />
                  </div>
                )}
                <div className="bg-muted p-3 rounded text-xs font-mono break-all">
                  Chave secreta: {secret}
                </div>
                <input
                  type="text"
                  placeholder="Digite o código de 6 dígitos"
                  value={verify2FACode}
                  onChange={(e) => setVerify2FACode(e.target.value.slice(0, 6))}
                  maxLength={6}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-muted focus:border-primary outline-none text-sm text-center text-2xl tracking-widest"
                  required
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleVerify2FA}
                    disabled={twoFALoading || verify2FACode.length !== 6}
                    className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg font-medium text-sm hover:bg-primary/90 disabled:opacity-50"
                  >
                    {twoFALoading ? "Verificando..." : "Verificar"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTwoFAStep("menu");
                      setVerify2FACode("");
                      setQrCode("");
                      setSecret("");
                    }}
                    className="px-4 border border-border rounded-lg text-sm hover:bg-muted"
                  >
                    Cancelar
                  </button>
                </div>
              </>
            )}

            {twoFAStep === "disable" && (
              <>
                <p className="text-sm text-red-500 font-semibold">
                  ⚠️ Você está prestes a desativar o 2FA. Digite sua senha para confirmar.
                </p>
                <input
                  type="password"
                  placeholder="Sua senha"
                  value={disable2FAPassword}
                  onChange={(e) => setDisable2FAPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-muted focus:border-primary outline-none text-sm"
                  required
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleDisable2FA}
                    disabled={twoFALoading}
                    className="flex-1 bg-red-500 text-white py-2 rounded-lg font-medium text-sm hover:bg-red-600 disabled:opacity-50"
                  >
                    {twoFALoading ? "Desativando..." : "Desativar 2FA"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTwoFAStep("menu");
                      setDisable2FAPassword("");
                    }}
                    className="px-4 border border-border rounded-lg text-sm hover:bg-muted"
                  >
                    Cancelar
                  </button>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full border border-border rounded-lg py-2 text-sm hover:bg-muted"
            >
              Fechar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
