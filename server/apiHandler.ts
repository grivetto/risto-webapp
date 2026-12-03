import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ConfirmedOrder, OrderCreatePayload, OrderStage } from '../src/types';
import {
  buildLogoutCookie,
  buildSessionCookie,
  checkKitchenPin,
  createSessionToken,
  isKitchenAuthorized,
  isSecureRequest,
  loginRateLimited,
  resetLoginAttempts,
} from './auth';
import { getConfig, getRestaurant } from './config';
import { formatRomeClock } from './eta';
import {
  createOrder,
  advanceOrder,
  isValidTrackingToken,
  OrderError,
  toPublicOrder,
} from './orders';
import { mutateOrders, readOrders } from './store';
import {
  buildDispatchMessage,
  buildRestaurantAlert,
  maskPhone,
  normalizePhone,
  sendWhatsAppText,
  whatsappConfigured,
} from './whatsapp';

const ORDER_RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_ORDERS_PER_WINDOW = 25;
const orderAttempts = new Map<string, { count: number; resetAt: number }>();

function rateLimitedOrder(req: IncomingMessage, now = Date.now()): boolean {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const key = (raw ? raw.split(',')[0] : req.socket.remoteAddress || 'unknown').trim();
  const entry = orderAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    orderAttempts.set(key, { count: 1, resetAt: now + ORDER_RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ORDERS_PER_WINDOW;
}

function readJsonBody<T>(req: IncomingMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > 1_000_000) {
        reject(new OrderError(413, 'Payload troppo grande.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(body || '{}') as T);
      } catch {
        reject(new OrderError(400, 'JSON non valido.'));
      }
    });
    req.on('error', () => reject(new OrderError(400, 'Richiesta interrotta.')));
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function requestOrigin(req: IncomingMessage): string {
  const cfg = getConfig();
  if (cfg.publicBaseUrl) return cfg.publicBaseUrl;
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto = (Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto) || 'http';
  const host = req.headers.host || 'localhost:8080';
  return `${proto}://${host}`;
}

function trackingUrl(req: IncomingMessage, order: ConfirmedOrder): string {
  return `${requestOrigin(req)}/?view=ordine&id=${encodeURIComponent(order.id)}&t=${encodeURIComponent(order.trackingToken)}`;
}

function kitchenUrl(req: IncomingMessage): string {
  return `${requestOrigin(req)}/cucina`;
}

function requireKitchen(req: IncomingMessage, res: ServerResponse): boolean {
  if (!getConfig().kitchenPin) {
    sendJson(res, 503, {
      error: 'Area cucina non configurata: imposta KITCHEN_PIN nelle variabili d’ambiente del servizio.',
    });
    return false;
  }
  if (!isKitchenAuthorized(req)) {
    sendJson(res, 401, { error: 'Accesso cucina richiesto.' });
    return false;
  }
  return true;
}

function paymentFallback(value: unknown): string {
  if (value === 'consegna' || value === 'contanti') return 'contanti';
  if (value === 'carta' || value === 'pos') return 'pos';
  if (value === 'satispay') return 'satispay';
  return '';
}

export async function handleApiRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  if (!req.url || !req.url.startsWith('/api/')) {
    return false;
  }

  const parsed = new URL(req.url, 'http://localhost');
  const secure = isSecureRequest(req);

  try {
    if (req.method === 'GET' && parsed.pathname === '/api/health') {
      sendJson(res, 200, {
        status: 'ok',
        service: 'pizza-da-omar',
        time: new Date().toISOString(),
        kitchenConfigured: Boolean(getConfig().kitchenPin),
        whatsapp: {
          provider: getConfig().whatsapp.provider,
          configured: whatsappConfigured(),
        },
      });
      return true;
    }

    if (req.method === 'GET' && parsed.pathname === '/api/restaurant') {
      const slug = parsed.searchParams.get('slug') || undefined;
      sendJson(res, 200, getRestaurant(slug));
      return true;
    }

    if (req.method === 'POST' && parsed.pathname === '/api/orders') {
      if (rateLimitedOrder(req)) {
        sendJson(res, 429, { error: 'Troppi ordini in poco tempo. Riprova tra qualche minuto.' });
        return true;
      }
      const body = await readJsonBody<OrderCreatePayload>(req);
      const restaurant = getRestaurant(body.restaurantSlug);

      const created = await mutateOrders((orders) => {
        const payload: OrderCreatePayload = {
          ...body,
          paymentMethod: paymentFallback(body.paymentMethod) as OrderCreatePayload['paymentMethod'],
        };
        if (!payload.paymentMethod) {
          throw new OrderError(400, 'Scegli un metodo di pagamento valido.');
        }
        const order = createOrder(payload, restaurant, orders);
        orders.unshift(order);
        return order;
      });

      const cfg = getConfig().whatsapp;

      // Avviso alla cucina sul canale WhatsApp del locale: non blocca la risposta al cliente.
      if (cfg.restaurantTo) {
        const restaurantPhone = normalizePhone(cfg.restaurantTo) || cfg.restaurantTo;
        const text = buildRestaurantAlert(created, restaurant, kitchenUrl(req));
        const orderId = created.id;
        void (async () => {
          try {
            const { outcome, recipient } = await sendWhatsAppText(restaurantPhone, text);
            await mutateOrders((orders) => {
              const idx = orders.findIndex((order) => order.id === orderId);
              if (idx === -1) return;
              orders[idx] = {
                ...orders[idx],
                whatsapp: [
                  ...orders[idx].whatsapp,
                  {
                    kind: 'restaurant',
                    provider: outcome.provider,
                    status: outcome.status,
                    at: new Date().toISOString(),
                    to: maskPhone(recipient),
                    detail: outcome.detail,
                  },
                ],
              };
            });
          } catch (err) {
            console.error('[whatsapp] avviso cucina non inviato:', err);
          }
        })();
      }

      sendJson(res, 201, { ...created, trackingUrl: trackingUrl(req, created) });
      return true;
    }

    if (req.method === 'POST' && parsed.pathname === '/api/kitchen/login') {
      if (!getConfig().kitchenPin) {
        sendJson(res, 503, { error: 'Area cucina non configurata sul server.' });
        return true;
      }
      if (loginRateLimited(req)) {
        sendJson(res, 429, { error: 'Troppi tentativi. Attendi qualche minuto.' });
        return true;
      }
      const body = await readJsonBody<{ pin?: string }>(req);
      if (!body.pin || !checkKitchenPin(body.pin)) {
        sendJson(res, 401, { error: 'PIN non valido.' });
        return true;
      }
      resetLoginAttempts(req);
      const token = createSessionToken();
      res.setHeader('Set-Cookie', buildSessionCookie(token, secure));
      sendJson(res, 200, { ok: true });
      return true;
    }

    if (req.method === 'POST' && parsed.pathname === '/api/kitchen/logout') {
      res.setHeader('Set-Cookie', buildLogoutCookie(secure));
      sendJson(res, 200, { ok: true });
      return true;
    }

    if (req.method === 'GET' && parsed.pathname === '/api/kitchen/session') {
      if (!getConfig().kitchenPin) {
        sendJson(res, 200, { authenticated: false, kitchenConfigured: false });
        return true;
      }
      sendJson(res, 200, {
        authenticated: isKitchenAuthorized(req),
        kitchenConfigured: true,
        whatsapp: {
          provider: getConfig().whatsapp.provider,
          configured: whatsappConfigured(),
        },
      });
      return true;
    }

    if (req.method === 'GET' && parsed.pathname === '/api/kitchen/orders') {
      if (!requireKitchen(req, res)) return true;
      const orders = readOrders().sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      sendJson(res, 200, orders.slice(0, 300));
      return true;
    }

    const stageMatch = parsed.pathname.match(/^\/api\/kitchen\/orders\/([A-Za-z0-9-]+)\/stage$/);
    if (req.method === 'POST' && stageMatch) {
      if (!requireKitchen(req, res)) return true;
      const orderId = stageMatch[1];
      const body = await readJsonBody<{ stage?: OrderStage; etaMinutes?: number }>(req);
      if (!body.stage) {
        sendJson(res, 400, { error: 'Indica lo stato di destinazione.' });
        return true;
      }

      const result = await mutateOrders((orders) => {
        const idx = orders.findIndex((order) => order.id === orderId);
        if (idx === -1) {
          throw new OrderError(404, 'Ordine non trovato.');
        }
        const restaurant = getRestaurant(orders[idx].restaurantSlug);
        const advanced = advanceOrder(orders[idx], body.stage as OrderStage, restaurant, body.etaMinutes);
        if (!advanced.changed) {
          return { order: advanced.order, enteredDispatch: false, restaurant };
        }
        orders[idx] = advanced.order;
        return { order: advanced.order, enteredDispatch: advanced.enteredDispatch, restaurant };
      });

      let finalOrder = result.order;

      if (result.enteredDispatch) {
        const restaurant = result.restaurant;
        const message = buildDispatchMessage(finalOrder, restaurant, trackingUrl(req, finalOrder));
        const clock = finalOrder.etaAt ? formatRomeClock(finalOrder.etaAt) : '';
        const { outcome, recipient } = await sendWhatsAppText(finalOrder.customer.phone, message, [
          finalOrder.customer.name.split(/\s+/)[0] || finalOrder.customer.name,
          finalOrder.id,
          String(finalOrder.etaMinutes ?? ''),
          clock,
        ]);

        finalOrder = await mutateOrders((orders) => {
          const idx = orders.findIndex((order) => order.id === orderId);
          if (idx === -1) return finalOrder;
          orders[idx] = {
            ...orders[idx],
            dispatchMessage: message,
            whatsapp: [
              ...orders[idx].whatsapp,
              {
                kind: 'dispatch',
                provider: outcome.provider,
                status: outcome.status,
                at: new Date().toISOString(),
                to: maskPhone(recipient),
                detail: outcome.detail,
              },
            ],
          };
          return orders[idx];
        });
      }

      sendJson(res, 200, finalOrder);
      return true;
    }

    const resendMatch = parsed.pathname.match(/^\/api\/kitchen\/orders\/([A-Za-z0-9-]+)\/whatsapp$/);
    if (req.method === 'POST' && resendMatch) {
      if (!requireKitchen(req, res)) return true;
      const orderId = resendMatch[1];
      const orders = readOrders();
      const order = orders.find((entry) => entry.id === orderId);
      if (!order) {
        sendJson(res, 404, { error: 'Ordine non trovato.' });
        return true;
      }
      if (order.stage !== 'corriere' && order.stage !== 'consegnato') {
        sendJson(res, 409, { error: 'L’ordine non è ancora stato affidato al corriere.' });
        return true;
      }
      if (!order.etaAt || !order.etaMinutes) {
        sendJson(res, 409, { error: 'Manca un orario di arrivo stimato per questo ordine.' });
        return true;
      }
      const restaurant = getRestaurant(order.restaurantSlug);
      const message = order.dispatchMessage || buildDispatchMessage(order, restaurant, trackingUrl(req, order));
      const { outcome, recipient } = await sendWhatsAppText(order.customer.phone, message, [
        order.customer.name.split(/\s+/)[0] || order.customer.name,
        order.id,
        String(order.etaMinutes),
        formatRomeClock(order.etaAt),
      ]);
      const updated = await mutateOrders((entries) => {
        const idx = entries.findIndex((entry) => entry.id === orderId);
        if (idx === -1) return null;
        entries[idx] = {
          ...entries[idx],
          dispatchMessage: message,
          whatsapp: [
            ...entries[idx].whatsapp,
            {
              kind: 'dispatch',
              provider: outcome.provider,
              status: outcome.status,
              at: new Date().toISOString(),
              to: maskPhone(recipient),
              detail: outcome.detail,
            },
          ],
        };
        return entries[idx];
      });
      sendJson(res, outcome.status === 'failed' ? 502 : 200, { outcome, order: updated });
      return true;
    }

    if (req.method === 'POST' && parsed.pathname === '/api/kitchen/whatsapp/test') {
      if (!requireKitchen(req, res)) return true;
      const body = await readJsonBody<{ to?: string }>(req);
      const to = normalizePhone(body.to || '');
      if (!to) {
        sendJson(res, 400, { error: 'Numero di destinazione non valido (usa +39…).' });
        return true;
      }
      const text = `Test WhatsApp da Pizza da Omar · ${formatRomeClock(new Date().toISOString())}. Canale configurato correttamente.`;
      const { outcome, recipient } = await sendWhatsAppText(to, text);
      sendJson(res, outcome.status === 'failed' ? 502 : 200, {
        outcome,
        to: maskPhone(recipient),
      });
      return true;
    }

    const deleteMatch = parsed.pathname.match(/^\/api\/kitchen\/orders\/([A-Za-z0-9-]+)$/);
    if (req.method === 'DELETE' && deleteMatch) {
      if (!requireKitchen(req, res)) return true;
      const orderId = deleteMatch[1];
      const removed = await mutateOrders((orders) => {
        const idx = orders.findIndex((order) => order.id === orderId);
        if (idx === -1) return false;
        orders.splice(idx, 1);
        return true;
      });
      if (!removed) {
        sendJson(res, 404, { error: 'Ordine non trovato.' });
        return true;
      }
      sendJson(res, 200, { ok: true });
      return true;
    }

    const singleMatch = parsed.pathname.match(/^\/api\/orders\/([A-Za-z0-9-]+)$/);
    if (req.method === 'GET' && singleMatch) {
      const orderId = singleMatch[1];
      const order = readOrders().find((entry) => entry.id === orderId);
      if (!order) {
        sendJson(res, 404, { error: 'Codice ordine non presente.' });
        return true;
      }
      if (isKitchenAuthorized(req)) {
        sendJson(res, 200, order);
        return true;
      }
      const token = parsed.searchParams.get('t') || parsed.searchParams.get('token');
      if (!isValidTrackingToken(order, token)) {
        sendJson(res, 403, { error: 'Link di tracciamento non valido.' });
        return true;
      }
      sendJson(res, 200, toPublicOrder(order));
      return true;
    }

    sendJson(res, 404, { error: 'Endpoint API non trovato.' });
    return true;
  } catch (err) {
    if (err instanceof OrderError) {
      sendJson(res, err.status, { error: err.message });
      return true;
    }
    console.error('[api] errore inatteso:', err);
    sendJson(res, 500, { error: 'Errore interno del servizio ordini.' });
    return true;
  }
}
