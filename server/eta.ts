import type { RestaurantConfig } from '../src/types';

const FALLBACK_ZONE_MINUTES = 15;

export interface EtaInfo {
  minutes: number;
  at: string;
}

export function zoneMinutes(restaurant: RestaurantConfig, zone: string): number {
  const value = restaurant.deliveryZoneMinutes?.[zone];
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return Math.round(value);
  return FALLBACK_ZONE_MINUTES;
}

export function computeEta(restaurant: RestaurantConfig, zone: string, now = new Date()): EtaInfo {
  const minutes = zoneMinutes(restaurant, zone);
  return {
    minutes,
    at: new Date(now.getTime() + minutes * 60_000).toISOString(),
  };
}

export function formatRomeClock(iso: string): string {
  return new Intl.DateTimeFormat('it-IT', {
    timeZone: 'Europe/Rome',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}
