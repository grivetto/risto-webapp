import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { DEFAULT_RESTAURANT_SLUG, RESTAURANTS } from '../src/data/restaurants';
import type { ConfirmedOrder, OrderCreatePayload, OrderStage } from '../src/types';

const STAGES: OrderStage[] = ['confermato', 'forno', 'corriere', 'consegnato'];

const COURIERS = [
  {
    firstName: 'Karim',
    vehicle: 'Scooter termico elettrico',
    dispatchNote: 'Ritiro al banco di Via Michele Lessona 41/C con borsa termica sigillata.',
  },
  {
    firstName: 'Matteo',
    vehicle: 'Cargo bike termica',
    dispatchNote: 'Partenza diretta da Via Michele Lessona 41/C verso il tuo citofono.',
  },
  {
    firstName: 'Youssef',
    vehicle: 'Scooter 125 con bauletto caldo',
    dispatchNote: 'Consegna dedicata dal forno di Via Michele Lessona 41/C senza tappe intermedie.',
  },
];

function getOrdersFilePath(): string {
  if (process.env.ORDERS_FILE) return process.env.ORDERS_FILE;
  if (process.env.K_SERVICE) return '/tmp/orders.json';
  return path.resolve(process.cwd(), 'data', 'orders.json');
}

function ensureOrdersFile(filePath: string): ConfirmedOrder[] {
  try {
    if (!fs.existsSync(filePath)) {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, '[]', 'utf8');
      return [];
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as ConfirmedOrder[];
  } catch {
    return [];
  }
}

function saveOrders(filePath: string, orders: ConfirmedOrder[]): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(orders, null, 2), 'utf8');
}

function readJsonBody<T>(req: IncomingMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > 1_000_000) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(body || '{}') as T);
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function computeAutoStage(order: ConfirmedOrder): ConfirmedOrder {
  if (order.stage === 'consegnato') return order;
  const elapsedSec = (Date.now() - new Date(order.createdAt).getTime()) / 1000;
  let computedIdx = order.stageIndex;
  if (elapsedSec > 90 && computedIdx < 2) computedIdx = 2;
  else if (elapsedSec > 30 && computedIdx < 1) computedIdx = 1;
  return {
    ...order,
    stageIndex: computedIdx,
    stage: STAGES[computedIdx] ?? order.stage,
  };
}

export async function handleApiRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  if (!req.url || !req.url.startsWith('/api/')) {
    return false;
  }

  const dataFile = getOrdersFilePath();
  const parsed = new URL(req.url, 'http://localhost');

  if (req.method === 'GET' && parsed.pathname === '/api/health') {
    sendJson(res, 200, { status: 'ok', service: 'pizza-da-omar' });
    return true;
  }

  if (req.method === 'GET' && parsed.pathname === '/api/restaurant') {
    const slug = parsed.searchParams.get('slug') || DEFAULT_RESTAURANT_SLUG;
    const restaurant = RESTAURANTS[slug] || RESTAURANTS[DEFAULT_RESTAURANT_SLUG];
    sendJson(res, 200, restaurant);
    return true;
  }

  if (req.method === 'GET' && parsed.pathname === '/api/orders') {
    const orders = ensureOrdersFile(dataFile).map(computeAutoStage);
    sendJson(res, 200, orders.slice(0, 10));
    return true;
  }

  const advanceMatch = parsed.pathname.match(/^\/api\/orders\/([A-Za-z0-9-]+)\/advance$/);
  if (req.method === 'POST' && advanceMatch) {
    const orderId = advanceMatch[1];
    const orders = ensureOrdersFile(dataFile);
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) {
      sendJson(res, 404, { error: 'Ordine non trovato in archivio.' });
      return true;
    }
    const current = computeAutoStage(orders[idx]);
    const nextIdx = Math.min(STAGES.length - 1, current.stageIndex + 1);
    const updated: ConfirmedOrder = {
      ...current,
      stageIndex: nextIdx,
      stage: STAGES[nextIdx],
    };
    orders[idx] = updated;
    saveOrders(dataFile, orders);
    sendJson(res, 200, updated);
    return true;
  }

  const singleMatch = parsed.pathname.match(/^\/api\/orders\/([A-Za-z0-9-]+)$/);
  if (req.method === 'GET' && singleMatch) {
    const orderId = singleMatch[1];
    const orders = ensureOrdersFile(dataFile);
    const found = orders.find((o) => o.id === orderId);
    if (!found) {
      sendJson(res, 404, { error: 'Codice ordine non presente.' });
      return true;
    }
    sendJson(res, 200, computeAutoStage(found));
    return true;
  }

  if (req.method === 'POST' && parsed.pathname === '/api/orders') {
    try {
      const body = await readJsonBody<OrderCreatePayload>(req);
      const restaurant = RESTAURANTS[body.restaurantSlug] || RESTAURANTS[DEFAULT_RESTAURANT_SLUG];

      if (!Array.isArray(body.items) || body.items.length === 0) {
        sendJson(res, 400, { error: 'Il vassoio è vuoto: aggiungi almeno un piatto prima di pagare.' });
        return true;
      }
      if (!body.customerName?.trim() || !body.streetAddress?.trim() || !body.phone?.trim()) {
        sendJson(res, 400, { error: 'Inserisci nome, indirizzo di consegna e recapito telefonico.' });
        return true;
      }

      const subtotal = Number(
        body.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)
      );
      if (subtotal < restaurant.minOrder) {
        sendJson(res, 400, {
          error: `L’ordine minimo per la consegna è di €${restaurant.minOrder.toFixed(2).replace('.', ',')}.`,
        });
        return true;
      }

      const deliveryFee = subtotal >= restaurant.freeDeliveryThreshold ? 0 : restaurant.deliveryFee;
      const total = Number((subtotal + deliveryFee).toFixed(2));

      const existing = ensureOrdersFile(dataFile);
      const seq = 4101 + existing.length;
      const id = `OMR-${seq}`;
      const courier = COURIERS[existing.length % COURIERS.length];

      let statusLabel = 'Pagamento da saldare alla consegna';
      if (body.paymentMethod === 'carta') {
        const tail = body.cardLast4 && /^\d{4}$/.test(body.cardLast4) ? body.cardLast4 : '4242';
        statusLabel = `Pagato con carta che termina in ${tail}`;
      } else if (body.paymentMethod === 'satispay') {
        statusLabel = 'Autorizzato tramite Satispay';
      } else if (body.cashNote?.trim()) {
        statusLabel = `Alla consegna (${body.cashNote.trim()})`;
      }

      const createdOrder: ConfirmedOrder = {
        id,
        restaurantSlug: restaurant.slug,
        restaurantName: restaurant.name,
        originAddress: `${restaurant.address}, ${restaurant.city}`,
        createdAt: new Date().toISOString(),
        estimatedMinutes: 30,
        stage: 'confermato',
        stageIndex: 0,
        courier,
        customer: {
          name: body.customerName.trim(),
          streetAddress: body.streetAddress.trim(),
          doorbell: body.doorbell?.trim() || 'Citofono principale',
          zone: body.zone || restaurant.deliveryZones[0],
          phone: body.phone.trim(),
          deliverySlot: body.deliverySlot || 'Subito (25/35 min)',
        },
        payment: {
          method: body.paymentMethod,
          statusLabel,
        },
        items: body.items,
        subtotal,
        deliveryFee,
        total,
      };

      const nextOrders = [createdOrder, ...existing];
      saveOrders(dataFile, nextOrders);
      sendJson(res, 201, createdOrder);
    } catch {
      sendJson(res, 400, { error: 'Dati dell’ordine non validi. Controlla i campi e riprova.' });
    }
    return true;
  }

  sendJson(res, 404, { error: 'Endpoint API non trovato.' });
  return true;
}

