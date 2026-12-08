import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_RESTAURANT_SLUG, RESTAURANTS } from '../../src/data/restaurants';
import { getRestaurant } from '../config';
import { createOrder } from '../orders';

describe('cliente: Pizza Kebab Campanella', () => {
  it('è il locale predefinito del branch', () => {
    expect(DEFAULT_RESTAURANT_SLUG).toBe('campanella-pizza-kebab');
    expect(getRestaurant().name).toBe('Pizza Kebab Campanella');
  });

  it('ha 98 piatti, categorie coerenti e foto presenti su disco', () => {
    const r = RESTAURANTS['campanella-pizza-kebab'];
    const categoryIds = new Set(r.categories.map((c) => c.id));
    expect(r.items.length).toBe(98);
    for (const item of r.items) {
      expect(categoryIds.has(item.categoryId)).toBe(true);
      expect(item.image.startsWith('/images/campanella-pizza-kebab/')).toBe(true);
      const diskPath = path.join(process.cwd(), 'public', item.image.replace(/^\//, ''));
      expect(fs.existsSync(diskPath)).toBe(true);
    }
    for (const zone of r.deliveryZones) {
      expect(r.deliveryZoneMinutes[zone]).toBeGreaterThan(0);
    }
  });

  it('crea ordini CMP ricalcolando formati pizza e menù combo dal listino', () => {
    const r = RESTAURANTS['campanella-pizza-kebab'];
    const order = createOrder(
      {
        restaurantSlug: r.slug,
        customerName: 'Giulia Bianchi',
        streetAddress: 'Corso Telesio 18',
        doorbell: '',
        zone: 'Parella / Piazza Campanella',
        phone: '347 812 9045',
        deliverySlot: 'Subito',
        paymentMethod: 'contanti',
        items: [
          { itemId: 'pizza-campanella', quantity: 1, selectedOptionIds: ['maxi'] },
          { itemId: 'panino-kebab', quantity: 1, selectedOptionIds: ['combo', 'yogurt-piccante'] },
        ],
      },
      r,
      []
    );
    expect(order.id).toBe('CMP-4101');
    expect(order.subtotal).toBe(31.0); // 22,00 (Campanella Maxi) + 9,00 (Panino Kebab Combo)
    expect(order.deliveryFee).toBe(0); // gratis sopra € 25
    expect(['Omar', 'Davide', 'Samir']).toContain(order.courier.firstName);
  });
});
