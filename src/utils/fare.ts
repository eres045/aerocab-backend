import { PlatformSettings } from '../types/entities';
import { VehicleType } from '../types/ride';

const EARTH_RADIUS_KM = 6371;

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(0.5, Number((EARTH_RADIUS_KM * c).toFixed(2)));
}

export function estimateFare(
  vehicleType: VehicleType,
  distanceKm: number,
  settings: PlatformSettings,
  surgeMultiplier = 1
): { fare: number; etaMin: number; commission: number } {
  const rule = settings.fares[vehicleType];
  const avgSpeedKmH = vehicleType === 'Bike' ? 28 : vehicleType === 'Auto' ? 22 : 25;
  const etaMin = Math.max(3, Math.round((distanceKm / avgSpeedKmH) * 60));
  const raw = rule.baseFare + distanceKm * rule.perKm + etaMin * rule.perMin;
  const clampedSurge = Math.min(settings.maxSurge, Math.max(1, surgeMultiplier));
  const fare = Math.round(raw * clampedSurge);
  const commission = Math.round((fare * settings.commissionPercent) / 100);
  return { fare, etaMin, commission };
}
