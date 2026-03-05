import { useState } from "react";
import { products, categories, coupons } from "@/data/menu";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const tabs = ["Produtos", "Pedidos", "Cupons", "Entrega"];

const Admin = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(tabs[0]);

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/")} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="font-display text-lg font-semibold text-gradient-gold">Admin</h1>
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
        {activeTab === "Produtos" && (
          <div className="space-y-3">
            {categories.map(cat => (
              <div key={cat.id}>
                <h3 className="text-sm font-semibold text-secondary mb-2">{cat.emoji} {cat.name}</h3>
                <div className="space-y-2">
                  {products.filter(p => p.category === cat.id).map(p => (
                    <div key={p.id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                      <img src={p.image} alt={p.name} className="h-12 w-12 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{p.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{p.description}</p>
                      </div>
                      <span className="text-sm font-bold text-secondary flex-shrink-0">R${p.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "Pedidos" && (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-sm">Nenhum pedido ainda. Conecte o backend para ver pedidos em tempo real.</p>
          </div>
        )}

        {activeTab === "Cupons" && (
          <div className="space-y-3">
            {coupons.map(c => (
              <div key={c.code} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
                <div>
                  <p className="font-mono text-sm font-bold text-secondary">{c.code}</p>
                  <p className="text-xs text-muted-foreground">{c.description}</p>
                </div>
                <span className="text-sm font-bold text-foreground">{c.discount}%</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "Entrega" && (
          <div className="space-y-3">
            {[
              { range: "0–3 km", fee: "R$5,00" },
              { range: "3–6 km", fee: "R$8,00" },
              { range: "6–10 km", fee: "R$12,00" },
            ].map(d => (
              <div key={d.range} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
                <span className="text-sm text-muted-foreground">{d.range}</span>
                <span className="text-sm font-bold text-secondary">{d.fee}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
