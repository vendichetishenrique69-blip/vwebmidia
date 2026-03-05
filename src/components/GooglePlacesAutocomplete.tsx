import { useState, useEffect, useRef } from "react";
import { MapPin, Loader } from "lucide-react";
import { toast } from "sonner";

interface AutocompleteSuggestion {
  placeId: string;
  description: string;
  mainText: string;
}

interface GooglePlacesAutocompleteProps {
  onAddressSelect: (address: string) => void;
  onDistanceCalculated?: (distance: number, fee: number, duration: number) => void;
}

export const GooglePlacesAutocomplete = ({
  onAddressSelect,
  onDistanceCalculated,
}: GooglePlacesAutocompleteProps) => {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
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
    <div className="relative w-full">
      <div className="relative">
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
