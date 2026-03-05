// Restaurant location in Garopaba, SC
const RESTAURANT_LAT = -28.0275;
const RESTAURANT_LNG = -48.6253;

export function calculateDistance(lat: number, lng: number): number {
  const R = 6371;
  const dLat = (lat - RESTAURANT_LAT) * Math.PI / 180;
  const dLng = (lng - RESTAURANT_LNG) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(RESTAURANT_LAT * Math.PI / 180) * Math.cos(lat * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getDeliveryFee(distanceKm: number): number {
  if (distanceKm <= 3) return 5;
  if (distanceKm <= 6) return 8;
  if (distanceKm <= 10) return 12;
  return -1; // out of range
}
