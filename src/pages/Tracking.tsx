import { ArrowLeft, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";

const steps = [
  { label: "Pedido recebido", emoji: "📋", done: true },
  { label: "Preparando", emoji: "👨‍🍳", done: true },
  { label: "Saiu para entrega", emoji: "🛵", done: false },
  { label: "Entregue", emoji: "✅", done: false },
];

const Tracking = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background px-6 py-4">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate("/")} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-lg font-semibold">Acompanhar pedido</h1>
      </div>

      <div className="mx-auto max-w-sm space-y-0">
        {steps.map((step, i) => (
          <div key={i} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${
                step.done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}>
                {step.done ? <Check className="h-5 w-5" /> : step.emoji}
              </div>
              {i < steps.length - 1 && (
                <div className={`w-0.5 h-12 ${step.done ? "bg-primary" : "bg-border"}`} />
              )}
            </div>
            <div className="pt-2">
              <p className={`font-semibold text-sm ${step.done ? "text-foreground" : "text-muted-foreground"}`}>
                {step.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Tracking;
