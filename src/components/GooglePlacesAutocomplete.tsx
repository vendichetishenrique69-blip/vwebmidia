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
  onDistanceCalculated?: (distance: number, fee: number, duration: number) => void;
  onAddressDetails?: (details: {
    street: string;
    number: string;
    neighborhood: string;
    complement: string;
  }) => void;
}

export const GooglePlacesAutocomplete = ({
  onAddressSelect,
  onDistanceCalculated,
  onAddressDetails,
}: GooglePlacesAutocompleteProps) => {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceTimer = useRef<NodeJS.Timeout>();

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
          `http://localhost:3001/api/delivery/autocomplete?input=${encodeURIComponent(input)}`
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

    // Calcular distância e detalhes do endereço
    if (onDistanceCalculated) {
      try {
        setLoading(true);
        const response = await fetch(
          `http://localhost:3001/api/delivery/distance?address=${encodeURIComponent(address)}`
        );
        if (!response.ok) throw new Error("Erro ao calcular distância");

        const data = await response.json();
        onDistanceCalculated(data.distance, data.deliveryFee, data.duration);
        
        // Preencher detalhes do endereço automaticamente
        if (onAddressDetails && data.addressDetails) {
          onAddressDetails(data.addressDetails);
        }
        
        toast.success(`Entrega: R$${data.deliveryFee.toFixed(2)} (${data.distance}km)`);
      } catch (error) {
        console.error("Erro ao calcular distância:", error);
        toast.error(error instanceof Error ? error.message : "Erro ao calcular distância");
      } finally {
        setLoading(false);
      }
    }
  };

  // Handle "Usar Minha Localização"
  const handleUseMyLocation = async () => {
    if (!navigator.geolocation) {
      toast.error("Geolocalização não suportada neste navegador");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Enviar coordenadas para o backend fazer reverse geocoding
          const response = await fetch(
            `http://localhost:3001/api/delivery/reverse-geocode?lat=${latitude}&lng=${longitude}`
          );

          if (!response.ok) throw new Error("Erro ao encontrar endereço");

          const data = await response.json();
          const fullAddress = data.address;

          setInput(fullAddress);
          setShowSuggestions(false);
          onAddressSelect(fullAddress);

          // Preencher detalhes do endereço
          if (onAddressDetails && data.addressDetails) {
            onAddressDetails(data.addressDetails);
          }

          // Calcular distância
          if (onDistanceCalculated) {
            onDistanceCalculated(
              data.distance,
              data.deliveryFee,
              data.duration
            );
          }

          toast.success(`📍 Localização obtida! Entrega: R$${data.deliveryFee.toFixed(2)}`);
        } catch (error) {
          console.error("Erro ao processar localização:", error);
          toast.error("Erro ao processar sua localização");
        } finally {
          setLocating(false);
        }
      },
      (error) => {
        console.error("Erro ao obter geolocalização:", error);
        toast.error("Ative a localização para usar esta funcionalidade");
        setLocating(false);
      }
    );
  };

  return (
    <div className="w-full space-y-2">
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
          type="button"
          onClick={handleUseMyLocation}
          disabled={locating}
          className="flex items-center gap-2 px-4 py-3 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
        >
          {locating ? (
            <Loader className="h-4 w-4 animate-spin" />
          ) : (
            <Navigation className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">Minha Localização</span>
          <span className="sm:hidden">📍</span>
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
