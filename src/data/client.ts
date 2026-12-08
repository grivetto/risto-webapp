import type { RestaurantConfig } from '../types';

/**
 * Locali del cliente di questo branch.
 *
 * Su `main` (scheletro) la lista è vuota e l'app usa il locale demo.
 * In ogni branch cliente questo è l'UNICO file condiviso da modificare:
 * importa la configurazione del cliente e mettila qui. Il primo della lista
 * diventa il locale predefinito.
 *
 *   import { MIO_CLIENTE } from './mio-cliente';
 *   export const CLIENT_RESTAURANTS: RestaurantConfig[] = [MIO_CLIENTE];
 */
export const CLIENT_RESTAURANTS: RestaurantConfig[] = [];
