import { useState, useEffect, useRef } from "react";
import { MapPin, Loader, Navigation } from "lucide-react";
import { toast } from "sonner";

interface AutocompleteSuggestion {
  placeId: string;
  description: string;
  mainText: string;
  lat?: number;
  lon?: number;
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

// Localização do restaurante (substitua pelas coordenadas reais)
const RESTAURANT_LOCATION = {
  lat: -28.0336, // Garopaba, SC
  lng: -48.6162,
};

// Calcular distância entre dois pontos (fórmula de Haversine)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Raio da Terra em km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Calcular taxa de entrega baseada na distância
function calculateDeliveryFee(distanceKm: number): number {
  if (distanceKm <= 5) return 8;
  if (distanceKm <= 10) return 12;
  if (distanceKm <= 15) return 18;
  if (distanceKm <= 25) return 25;
  return -1; // fora da área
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

  // Detectar localização do usuário via GPS + OpenStreetMap (GRATUITO)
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
          // Usar OpenStreetMap Nominatim (gratuito) para reverse geocoding
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`,
            {
              headers: {
                'User-Agent': 'HanaNoriDelivery/1.0' // Obrigatório para OSM
              }
            }
          );
          
          if (!response.ok) throw new Error("Erro ao encontrar endereço");
          
          const data = await response.json();
          const address = data.address || {};
          
          // Extrair componentes do endereço
          const street = address.road || address.street || "";
          const number = address.house_number || "";
          const neighborhood = address.suburb || address.neighbourhood || address.quarter || "";
          const city = address.city || address.town || address.village || "";
          const state = address.state || "";
          const zipCode = address.postcode || "";
          
          const fullAddress = data.display_name || "";
          setInput(fullAddress);
          
          // Callback com endereço completo
          if (onAddressComplete) {
            onAddressComplete({
              street,
              number,
              neighborhood,
              city,
              state,
              zipCode,
              lat: latitude,
              lng: longitude,
            });
          }
          
          onAddressSelect(fullAddress);
          
          // Calcular distância usando fórmula de Haversine (sem API)
          if (onDistanceCalculated) {
            const distance = calculateDistance(
              RESTAURANT_LOCATION.lat,
              RESTAURANT_LOCATION.lng,
              latitude,
              longitude
            );
            
            if (distance > 25) {
              toast.error("Endereço fora da área de entrega (max 25km)");
              setLocating(false);
              return;
            }
            
            const fee = calculateDeliveryFee(distance);
            const duration = Math.ceil(distance * 4); // ~4 min por km
            
            onDistanceCalculated(parseFloat(distance.toFixed(2)), fee, duration);
            toast.success(`📍 Localização usada!\nEntrega: R$${fee.toFixed(2)} (${distance.toFixed(1)}km)`);
          }
          
          setShowSuggestions(false);
        } catch (error) {
          console.error("Erro ao fazer reverse geocoding:", error);
          toast.error("Erro ao identificar seu endereço. Tente novamente.");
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
          toast.error("Erro ao obter sua localização. Tente novamente.");
        }
      }
    );
  };

  // Autocomplete usando OpenStreetMap Nominatim (GRATUITO)
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (!input || input.length < 3) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    debounceTimer.current = setTimeout(async () => {
      try {
        // Buscar endereços próximos ao restaurante com viewbox (Garopaba, SC ~15km)
        const vb = `${RESTAURANT_LOCATION.lng - 0.2},${RESTAURANT_LOCATION.lat + 0.2},${RESTAURANT_LOCATION.lng + 0.2},${RESTAURANT_LOCATION.lat - 0.2}`;
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(input)}&countrycodes=br&addressdetails=1&limit=10&viewbox=${vb}&bounded=1`,
          {
            headers: {
              'User-Agent': 'HanaNoriDelivery/1.0'
            }
          }
        );
        
        if (!response.ok) throw new Error("Erro ao buscar sugestões");

        const data = await response.json();
        
        // Calcular distância de cada resultado em relação ao restaurante
        // e filtrar apenas aqueles dentro da área de entrega (15km)
        const results = data
          .map((item: any) => {
            const distance = calculateDistance(
              RESTAURANT_LOCATION.lat,
              RESTAURANT_LOCATION.lng,
              parseFloat(item.lat),
              parseFloat(item.lon)
            );
            
            return {
              placeId: item.place_id.toString(),
              description: item.display_name,
              mainText: item.address?.road || item.address?.city || item.name || item.display_name.split(',')[0],
              lat: parseFloat(item.lat),
              lon: parseFloat(item.lon),
              distance: distance,
            };
          })
          .sort((a: any, b: any) => (a.distance || 0) - (b.distance || 0))
          .slice(0, 5); // Limitar aos 5 mais próximos
        
        setSuggestions(results);
        setShowSuggestions(true);
      } catch (error) {
        console.error("Erro ao buscar autocomplete:", error);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 500); // 500ms de debounce

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [input]);

  const handleSelectAddress = async (suggestion: AutocompleteSuggestion) => {
    setInput(suggestion.description);
    setShowSuggestions(false);
    onAddressSelect(suggestion.description);

    // Calcular distância usando as coordenadas do resultado
    if (onDistanceCalculated && suggestion.lat && suggestion.lon) {
      try {
        const distance = calculateDistance(
          RESTAURANT_LOCATION.lat,
          RESTAURANT_LOCATION.lng,
          suggestion.lat,
          suggestion.lon
        );
        
        if (distance > 25) {
          toast.error("Endereço fora da área de entrega (max 25km)");
          return;
        }
        
        const fee = calculateDeliveryFee(distance);
        const duration = Math.ceil(distance * 4); // ~4 min por km
        
        onDistanceCalculated(parseFloat(distance.toFixed(2)), fee, duration);
        toast.success(`Entrega: R$${fee.toFixed(2)} (${distance.toFixed(1)}km)`);
      } catch (error) {
        console.error("Erro ao calcular distância:", error);
        toast.error("Erro ao calcular distância");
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
              onClick={() => handleSelectAddress(suggestion)}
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
