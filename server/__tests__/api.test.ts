import { createServer, type Server, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { handleApiRequest } from '../apiHandler';
import { normalizePhone } from '../whatsapp';

const TEST_DIR = path.resolve(process.cwd(), '.test-data');
const ORDERS_FILE = path.join(TEST_DIR, 'orders.json');
const PIN = '2468';

let server: Server;
let baseUrl = '';

interface ApiResult<T> {
  status: number;
  body: T;
  cookies: string[];
}

async function api<T = unknown>(pathname: string, init?: RequestInit): Promise<ApiResult<T>> {
  const res = await fetch(`${baseUrl}${pathname}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': '10.1.1.1',
      ...(init?.headers || {}),
    },
  });
  const cookies = res.headers.getSetCookie();
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: res.status, body: body as T, cookies };
}

function validPayload(overrides: Record<string, unknown> = {}) {
  return {
    restaurantSlug: 'pizza-da-omar',
    customerName: 'Mario Rossi',
    streetAddress: 'Corso Monte Grappa 84',
    doorbell: 'Scala A, int. 6',
    zone: 'Parella / Via Lessona',
    phone: '347 812 9045',
    deliverySlot: 'Subito (25/35 min)',
    paymentMethod: 'contanti',
    cashNote: 'Banconota da 20',
    items: [
      { itemId: 'piadina-kebab', quantity: 1, selectedOptionIds: ['yogurt-piccante'], kitchenNote: '' },
      { itemId: 'piatto-kebab', quantity: 1, selectedOptionIds: ['yogurt-piccante'], kitchenNote: '' },
    ],
    ...overrides,
  };
}

async function login(): Promise<string> {
  const res = await api('/api/kitchen/login', {
    method: 'POST',
    body: JSON.stringify({ pin: PIN }),
    headers: { 'x-forwarded-for': '10.9.9.9' },
  });
  expect(res.status).toBe(200);
  const cookie = res.cookies[0]?.split(';')[0];
  expect(cookie).toContain('risto_kitchen=');
  return cookie;
}

function kitchenHeaders(cookie: string): Record<string, string> {
  return { cookie, 'x-forwarded-for': '10.9.9.9' };
}

beforeAll(async () => {
  fs.mkdirSync(TEST_DIR, { recursive: true });
  process.env.ORDERS_FILE = ORDERS_FILE;
  process.env.KITCHEN_PIN = PIN;
  process.env.SESSION_SECRET = 'test-secret-risto';
  process.env.WHATSAPP_PROVIDER = 'console';
  delete process.env.WHATSAPP_TEST_TO;
  delete process.env.WHATSAPP_RESTAURANT_TO;

  server = createServer((req: IncomingMessage, res: ServerResponse) => {
    void handleApiRequest(req, res).then((handled) => {
      if (!handled) {
        res.statusCode = 404;
        res.end('Not found');
      }
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((err) => (err ? reject(err) : resolve()))
  );
  fs.rmSync(TEST_DIR, { recursive: true, force: true });
});

beforeEach(() => {
  fs.writeFileSync(ORDERS_FILE, '[]', 'utf8');
});

describe('normalizePhone', () => {
  it('normalizza cellulari italiani in E.164', () => {
    expect(normalizePhone('347 812 9045')).toBe('+393478129045');
    expect(normalizePhone('+39 347 812 9045')).toBe('+393478129045');
    expect(normalizePhone('0039 3478129045')).toBe('+393478129045');
    expect(normalizePhone('347-812-9045')).toBe('+393478129045');
  });

  it('rifiuta numeri non validi', () => {
    expect(normalizePhone('123')).toBeNull();
    expect(normalizePhone('')).toBeNull();
    expect(normalizePhone('abc')).toBeNull();
  });
});

describe('POST /api/orders', () => {
  it('crea un ordine con prezzi calcolati dal server e token di tracciamento', async () => {
    const res = await api<Record<string, unknown>>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(validPayload()),
    });
    expect(res.status).toBe(201);
    const order = res.body as {
      id: string;
      trackingToken: string;
      stage: string;
      subtotal: number;
      deliveryFee: number;
      total: number;
      customer: { phone: string };
      items: Array<{ unitPrice: number; name: string }>;
    };
    expect(order.id).toBe('OMR-4101');
    expect(order.stage).toBe('confermato');
    expect(order.subtotal).toBe(17.5);
    expect(order.deliveryFee).toBe(2);
    expect(order.total).toBe(19.5);
    expect(order.customer.phone).toBe('+393478129045');
    expect(order.trackingToken.length).toBeGreaterThan(20);
    expect(order.items.map((item) => item.unitPrice)).toEqual([7.5, 10]);
  });

  it('ignora i prezzi inviati dal client', async () => {
    const payload = validPayload({
      items: [
        {
          itemId: 'piadina-kebab',
          quantity: 2,
          selectedOptionIds: ['yogurt-piccante'],
          unitPrice: 0.01,
        },
      ],
    });
    const res = await api<{ subtotal: number; total: number }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(201);
    expect(res.body.subtotal).toBe(15);
  });

  it('rifiuta una scelta obbligatoria mancante', async () => {
    const payload = validPayload({
      items: [{ itemId: 'piadina-kebab', quantity: 1, selectedOptionIds: [] }],
    });
    const res = await api<{ error: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('obbligatoria');
  });

  it('rifiuta opzioni sconosciute e importi sotto il minimo', async () => {
    const unknown = await api<{ error: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(
        validPayload({
          items: [{ itemId: 'piadina-kebab', quantity: 1, selectedOptionIds: ['salsa-inventata'] }],
        })
      ),
    });
    expect(unknown.status).toBe(400);

    const belowMin = await api<{ error: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(
        validPayload({
          items: [{ itemId: 'acqua-50', quantity: 1, selectedOptionIds: [] }],
        })
      ),
    });
    expect(belowMin.status).toBe(400);
    expect(belowMin.body.error).toContain('minimo');
  });
});

describe('tracciamento pubblico', () => {
  it('richiede il token e non espone la lista ordini', async () => {
    const created = await api<{ id: string; trackingToken: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(validPayload()),
    });
    const { id, trackingToken } = created.body;

    const list = await api('/api/orders');
    expect(list.status).toBe(404);

    const withoutToken = await api('/api/orders/' + id);
    expect(withoutToken.status).toBe(403);

    const wrongToken = await api('/api/orders/' + id + '?t=wrong');
    expect(wrongToken.status).toBe(403);

    const withToken = await api<{ id: string; stage: string }>(
      `/api/orders/${id}?t=${encodeURIComponent(trackingToken)}`
    );
    expect(withToken.status).toBe(200);
    expect(withToken.body.id).toBe(id);
    expect(withToken.body.stage).toBe('confermato');
  });

  it('non permette al cliente di avanzare lo stato', async () => {
    const created = await api<{ id: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(validPayload()),
    });
    const res = await api(`/api/orders/${created.body.id}/advance`, { method: 'POST' });
    expect(res.status).toBe(404);
  });
});

describe('area cucina', () => {
  it('rifiuta PIN errato e accetta quello corretto', async () => {
    const wrong = await api('/api/kitchen/login', {
      method: 'POST',
      body: JSON.stringify({ pin: '0000' }),
      headers: { 'x-forwarded-for': '10.2.2.2' },
    });
    expect(wrong.status).toBe(401);

    const cookie = await login();
    const session = await api<{ authenticated: boolean }>('/api/kitchen/session', {
      headers: kitchenHeaders(cookie),
    });
    expect(session.body.authenticated).toBe(true);
  });

  it('richiede autenticazione per le comande', async () => {
    const res = await api('/api/kitchen/orders');
    expect(res.status).toBe(401);
  });

  it('porta l’ordine da confermato a consegnato e invia WhatsApp alla consegna al corriere', async () => {
    const created = await api<{ id: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(validPayload()),
    });
    const orderId = created.body.id;
    const cookie = await login();

    for (const stage of ['in_cucina', 'pronto']) {
      const res = await api<{ stage: string }>(`/api/kitchen/orders/${orderId}/stage`, {
        method: 'POST',
        headers: kitchenHeaders(cookie),
        body: JSON.stringify({ stage }),
      });
      expect(res.status).toBe(200);
      expect(res.body.stage).toBe(stage);
    }

    const dispatch = await api<{
      stage: string;
      etaMinutes: number;
      etaAt: string;
      dispatchMessage: string;
      whatsapp: Array<{ kind: string; source?: string; status: string; provider: string }>;
    }>(`/api/kitchen/orders/${orderId}/stage`, {
      method: 'POST',
      headers: kitchenHeaders(cookie),
      body: JSON.stringify({ stage: 'corriere' }),
    });

    expect(dispatch.status).toBe(200);
    expect(dispatch.body.stage).toBe('corriere');
    expect(dispatch.body.etaMinutes).toBe(8);
    expect(new Date(dispatch.body.etaAt).getTime()).toBeGreaterThan(Date.now());
    expect(dispatch.body.dispatchMessage).toContain(orderId);
    expect(dispatch.body.dispatchMessage).toContain('8 minuti');

    const receipt = dispatch.body.whatsapp.find((entry) => entry.kind === 'dispatch');
    expect(receipt).toBeDefined();
    expect(receipt?.status).toBe('sent');
    expect(receipt?.provider).toBe('console');

    const delivered = await api<{ stage: string }>(`/api/kitchen/orders/${orderId}/stage`, {
      method: 'POST',
      headers: kitchenHeaders(cookie),
      body: JSON.stringify({ stage: 'consegnato' }),
    });
    expect(delivered.body.stage).toBe('consegnato');
  });

  it('non invia un secondo WhatsApp se lo stato non cambia', async () => {
    const created = await api<{ id: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(validPayload()),
    });
    const orderId = created.body.id;
    const cookie = await login();

    const first = await api<{ whatsapp: unknown[] }>(`/api/kitchen/orders/${orderId}/stage`, {
      method: 'POST',
      headers: kitchenHeaders(cookie),
      body: JSON.stringify({ stage: 'corriere' }),
    });
    const receiptsAfterFirst = first.body.whatsapp.length;

    const second = await api<{ whatsapp: unknown[]; stage: string }>(`/api/kitchen/orders/${orderId}/stage`, {
      method: 'POST',
      headers: kitchenHeaders(cookie),
      body: JSON.stringify({ stage: 'corriere' }),
    });
    expect(second.body.stage).toBe('corriere');
    expect(second.body.whatsapp.length).toBe(receiptsAfterFirst);
  });

  it('consente il reinvio manuale del messaggio di consegna', async () => {
    const created = await api<{ id: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(validPayload()),
    });
    const orderId = created.body.id;
    const cookie = await login();

    await api(`/api/kitchen/orders/${orderId}/stage`, {
      method: 'POST',
      headers: kitchenHeaders(cookie),
      body: JSON.stringify({ stage: 'corriere' }),
    });

    const resend = await api<{ outcome: { status: string }; order: { whatsapp: unknown[] } }>(
      `/api/kitchen/orders/${orderId}/whatsapp`,
      { method: 'POST', headers: kitchenHeaders(cookie) }
    );
    expect(resend.status).toBe(200);
    expect(resend.body.outcome.status).toBe('sent');
  });
});

describe('multi-locale', () => {
  it('crea ordini Namaste con prefisso NMS, prezzi del suo menù e i suoi corrieri', async () => {
    const res = await api<Record<string, unknown>>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(
        validPayload({
          restaurantSlug: 'namaste-india',
          zone: 'Pozzo Strada',
          items: [
            { itemId: 'butter-chicken', quantity: 1, selectedOptionIds: ['medio', 'garlic-nan'] },
            { itemId: 'chicken-tikka-biryani', quantity: 1, selectedOptionIds: [] },
          ],
        })
      ),
    });
    expect(res.status).toBe(201);
    const order = res.body as { id: string; restaurantName: string; subtotal: number; courier: { firstName: string } };
    expect(order.id).toBe('NMS-4101');
    expect(order.restaurantName).toBe('Namaste');
    expect(order.subtotal).toBe(17.5); // 8,00 + 2,50 naan + 7,00
    expect(['Arjun', 'Luca', 'Ravi']).toContain(order.courier.firstName);
  });

  it('usa RESTAURANT_SLUG come locale predefinito di /api/restaurant', async () => {
    process.env.RESTAURANT_SLUG = 'namaste-india';
    try {
      const res = await api<{ slug: string; branding: { couriers: unknown[] } }>('/api/restaurant');
      expect(res.body.slug).toBe('namaste-india');
      expect(res.body.branding.couriers.length).toBeGreaterThan(0);
    } finally {
      delete process.env.RESTAURANT_SLUG;
    }
    const omar = await api<{ slug: string }>('/api/restaurant');
    expect(omar.body.slug).toBe('pizza-da-omar');
  });
});
