import { useState, useEffect, useRef } from "react";
import { MapPin, Loader, Navigation } from "lucide-react";
import { toast } from "sonner";

interface AutocompleteSuggestion {
  placeId: string;
  description: string;
  mainText: string;
}

interface GooglePlacesAutocompleteProps {
  onAddressSelect: (address: string) => void;
  onAddressComplete?: (data: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
    lat: number;
    lng: number;
  }) => void;
  onDistanceCalculated?: (distance: number, fee: number, duration: number) => void;
}

export const GooglePlacesAutocomplete = ({
  onAddressSelect,
  onAddressComplete,
  onDistanceCalculated,
}: GooglePlacesAutocompleteProps) => {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceTimer = useRef<NodeJS.Timeout>();

  // Detectar localização do usuário via GPS
  const handleUseMyLocation = async () => {
    if (!navigator.geolocation) {
      toast.error("Geolocalização não suportada no seu navegador");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Chamar reverse geocoding
          const response = await fetch(
            `http://localhost:3001/api/delivery/reverse-geocode?lat=${latitude}&lng=${longitude}`
          );
          
          if (!response.ok) {
            // Fallback: Taxa fixa de entrega sem API do Google
            toast.info("📍 Localização obtida! Preencha o endereço manualmente.\nTaxa de entrega: R$5,00 (fixa)");
            if (onDistanceCalculated) {
              onDistanceCalculated(0, 5.0, 30); // Taxa fixa de R$5
            }
            setLocating(false);
            return;
          }
          
          const data = await response.json();
          
          // Preencher os campos automaticamente
          setInput(data.fullAddress);
          
          // Callback com endereço completo
          if (onAddressComplete) {
            onAddressComplete({
              street: data.street || "",
              number: data.number || "",
              neighborhood: data.neighborhood || "",
              city: data.city || "",
              state: data.state || "",
              zipCode: data.zipCode || "",
              lat: latitude,
              lng: longitude,
            });
          }
          
          // Callback com endereço simples
          onAddressSelect(data.fullAddress);
          
          // Calcular distância
          if (onDistanceCalculated) {
            try {
              const distResponse = await fetch(
                `http://localhost:3001/api/delivery/distance?address=${encodeURIComponent(data.fullAddress)}`
              );
              if (distResponse.ok) {
                const distData = await distResponse.json();
                onDistanceCalculated(distData.distance, distData.deliveryFee, distData.duration);
                toast.success(`📍 Localização usada!\nEntrega: R$${distData.deliveryFee.toFixed(2)} (${distData.distance}km)`);
              } else {
                // Fallback para taxa fixa
                onDistanceCalculated(0, 5.0, 30);
                toast.success(`📍 Endereço preenchido!\nEntrega: R$5,00 (taxa fixa)`);
              }
            } catch (error) {
              console.error("Erro ao calcular distância:", error);
              // Fallback para taxa fixa
              onDistanceCalculated(0, 5.0, 30);
            }
          }
          
          setShowSuggestions(false);
        } catch (error) {
          console.error("Erro ao fazer reverse geocoding:", error);
          toast.info("Preencha o endereço manualmente. Taxa de entrega: R$5,00");
          if (onDistanceCalculated) {
            onDistanceCalculated(0, 5.0, 30);
          }
        } finally {
          setLocating(false);
        }
      },
      (error) => {
        setLocating(false);
        console.error("Erro de geolocalização:", error);
        
        if (error.code === error.PERMISSION_DENIED) {
          toast.error("Permita acesso à sua localização nas configurações do navegador");
        } else {
          toast.error("Erro ao obter sua localização. Digite o endereço manualmente.");
        }
      }
    );
  };

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (!input || input.length < 3) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    debounceTimer.current = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/delivery/autocomplete?input=${encodeURIComponent(input)}`
        );
        if (!response.ok) throw new Error("Erro ao buscar sugestões");

        const data = await response.json();
        setSuggestions(data.suggestions || []);
        setShowSuggestions(true);
      } catch (error) {
        console.error("Erro ao buscar autocomplete:", error);
        toast.error("Erro ao buscar endereços");
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [input]);

  const handleSelectAddress = async (address: string) => {
    setInput(address);
    setShowSuggestions(false);
    onAddressSelect(address);

    // Calcular distância
    if (onDistanceCalculated) {
      try {
        setLoading(true);
        const response = await fetch(
          `/api/delivery/distance?address=${encodeURIComponent(address)}`
        );
        if (!response.ok) throw new Error("Erro ao calcular distância");

        const data = await response.json();
        onDistanceCalculated(data.distance, data.deliveryFee, data.duration);
        toast.success(`Entrega: R$${data.deliveryFee.toFixed(2)} (${data.distance}km)`);
      } catch (error) {
        console.error("Erro ao calcular distância:", error);
        toast.error(error instanceof Error ? error.message : "Erro ao calcular distância");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="relative w-full space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => input.length >= 3 && setShowSuggestions(true)}
            placeholder="Digite seu endereço..."
            className="w-full rounded-lg border border-border bg-muted px-4 py-3 pl-10 text-sm outline-none focus:border-primary"
          />
          {loading && (
            <Loader className="absolute right-3 top-3.5 h-4 w-4 animate-spin text-primary" />
          )}
        </div>
        
        <button
          onClick={handleUseMyLocation}
          disabled={locating}
          className="px-4 py-3 rounded-lg border border-border bg-muted hover:bg-primary/10 hover:border-primary transition-colors disabled:opacity-50 flex items-center gap-2 text-sm font-medium"
          title="Usar sua localização atual"
        >
          <Navigation className={`h-4 w-4 ${locating ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">Localização</span>
        </button>
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-lg border border-border bg-card shadow-lg z-50">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.placeId}
              onClick={() => handleSelectAddress(suggestion.description)}
              className="w-full text-left px-4 py-3 hover:bg-muted transition-colors border-b border-border/50 last:border-b-0"
            >
              <div className="font-medium text-sm">{suggestion.mainText}</div>
              <div className="text-xs text-muted-foreground">{suggestion.description}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
