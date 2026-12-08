import { describe, expect, it } from 'vitest';
import { DEFAULT_RESTAURANT_SLUG, RESTAURANTS } from '../../src/data/restaurants';
import { getRestaurant } from '../config';
import { createOrder } from '../orders';

describe('cliente: Pizza da Omar', () => {
  it('è il locale predefinito del branch', () => {
    expect(DEFAULT_RESTAURANT_SLUG).toBe('pizza-da-omar');
    expect(getRestaurant().name).toBe('Pizza da Omar');
  });

  it('ha foto, categorie e piatti coerenti', () => {
    const r = RESTAURANTS['pizza-da-omar'];
    const categoryIds = new Set(r.categories.map((c) => c.id));
    expect(r.items.length).toBeGreaterThan(10);
    for (const item of r.items) {
      expect(categoryIds.has(item.categoryId)).toBe(true);
      expect(item.image.startsWith('/images/pizza-da-omar/')).toBe(true);
    }
    for (const zone of r.deliveryZones) expect(r.deliveryZoneMinutes[zone]).toBeGreaterThan(0);
  });

  it('crea ordini con prefisso OMR e corrieri del locale', () => {
    const r = RESTAURANTS['pizza-da-omar'];
    const order = createOrder(
      {
        restaurantSlug: r.slug,
        customerName: 'Mario Rossi',
        streetAddress: 'Corso Monte Grappa 84',
        doorbell: '',
        zone: r.deliveryZones[0],
        phone: '347 812 9045',
        deliverySlot: 'Subito',
        paymentMethod: 'contanti',
        items: [
          { itemId: 'piadina-kebab', quantity: 1, selectedOptionIds: ['yogurt-piccante'] },
          { itemId: 'piatto-kebab', quantity: 1, selectedOptionIds: ['yogurt-piccante'] },
        ],
      },
      r,
      []
    );
    expect(order.id).toBe('OMR-4101');
    expect(order.subtotal).toBe(17.5);
    expect(r.branding.couriers.map((c) => c.firstName)).toContain(order.courier.firstName);
  });
});
