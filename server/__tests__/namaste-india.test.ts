import { describe, expect, it } from 'vitest';
import { DEFAULT_RESTAURANT_SLUG, RESTAURANTS } from '../../src/data/restaurants';
import { getRestaurant } from '../config';
import { createOrder } from '../orders';

describe('cliente: Namaste India', () => {
  it('è il locale predefinito del branch', () => {
    expect(DEFAULT_RESTAURANT_SLUG).toBe('namaste-india');
    expect(getRestaurant().name).toBe('Namaste');
  });

  it('ha foto, categorie e piatti coerenti', () => {
    const r = RESTAURANTS['namaste-india'];
    const categoryIds = new Set(r.categories.map((c) => c.id));
    expect(r.items.length).toBeGreaterThan(50);
    for (const item of r.items) {
      expect(categoryIds.has(item.categoryId)).toBe(true);
      expect(item.image.startsWith('/images/namaste-india/')).toBe(true);
    }
    for (const zone of r.deliveryZones) expect(r.deliveryZoneMinutes[zone]).toBeGreaterThan(0);
  });

  it('crea ordini NMS con i prezzi del menù e i corrieri del locale', () => {
    const r = RESTAURANTS['namaste-india'];
    const order = createOrder(
      {
        restaurantSlug: r.slug,
        customerName: 'Mario Rossi',
        streetAddress: 'Corso Monte Cucco 40',
        doorbell: '',
        zone: 'Pozzo Strada',
        phone: '347 812 9045',
        deliverySlot: 'Subito',
        paymentMethod: 'contanti',
        items: [
          { itemId: 'butter-chicken', quantity: 1, selectedOptionIds: ['medio', 'garlic-nan'] },
          { itemId: 'chicken-tikka-biryani', quantity: 1, selectedOptionIds: [] },
        ],
      },
      r,
      []
    );
    expect(order.id).toBe('NMS-4101');
    expect(order.subtotal).toBe(17.5); // 8,00 + 2,50 garlic naan + 7,00
    expect(['Arjun', 'Luca', 'Ravi']).toContain(order.courier.firstName);
  });
});
