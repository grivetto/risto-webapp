import type { RestaurantConfig } from '../types';
import { CLIENT_RESTAURANTS } from './client';
import { DEMO_RESTAURANT } from './demo';

/**
 * Registro dei locali. Parte dello scheletro: non modificarlo nei branch cliente,
 * modifica invece src/data/client.ts.
 */
export const RESTAURANTS: Record<string, RestaurantConfig> = Object.fromEntries(
  [DEMO_RESTAURANT, ...CLIENT_RESTAURANTS].map((r) => [r.slug, r])
);

/** Primo locale del cliente, oppure il demo sullo scheletro. */
export const DEFAULT_RESTAURANT_SLUG = CLIENT_RESTAURANTS[0]?.slug ?? DEMO_RESTAURANT.slug;
