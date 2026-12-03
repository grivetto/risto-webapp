import { createServer, type Server, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { handleApiRequest } from '../apiHandler';
import { __setStripeFetchForTests, type StripeCheckoutSession } from '../payments';

const TEST_DIR = path.resolve(process.cwd(), '.test-data-payments');
const ORDERS_FILE = path.join(TEST_DIR, 'orders.json');
const PIN = '2468';
const WEBHOOK_SECRET = 'whsec_test_risto';

let server: Server;
let baseUrl = '';
let currentSession: StripeCheckoutSession | null = null;
let lastCreateParams: URLSearchParams | null = null;

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function fakeStripeFetch(
  input: Parameters<typeof fetch>[0],
  init?: Parameters<typeof fetch>[1]
): Promise<Response> {
  const url = String(input);
  if (!url.startsWith('https://api.stripe.com/')) {
    return Promise.reject(new Error(`Fetch inatteso nei test Stripe: ${url}`));
  }
  if (url.endsWith('/v1/checkout/sessions')) {
    lastCreateParams = new URLSearchParams(String(init?.body || ''));
    const orderId = lastCreateParams.get('client_reference_id') || 'OMR-?';
    currentSession = {
      id: 'cs_test_123',
      url: 'https://checkout.stripe.com/c/pay/cs_test_123',
      status: 'open',
      payment_status: 'unpaid',
      client_reference_id: orderId,
      metadata: { orderId },
    };
    return Promise.resolve(jsonResponse(currentSession));
  }
  if (url.includes('/v1/checkout/sessions/')) {
    if (!currentSession) return Promise.resolve(jsonResponse({ error: { message: 'missing' } }, 404));
    return Promise.resolve(jsonResponse(currentSession));
  }
  return Promise.resolve(jsonResponse({ error: { message: 'unknown endpoint' } }, 404));
}

async function api<T = unknown>(pathname: string, init?: RequestInit): Promise<{ status: number; body: T; cookies: string[] }> {
  const res = await fetch(`${baseUrl}${pathname}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': '10.5.5.5',
      ...(init?.headers || {}),
    },
  });
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: res.status, body: body as T, cookies: res.headers.getSetCookie() };
}

function cardPayload() {
  return {
    restaurantSlug: 'pizza-da-omar',
    customerName: 'Anna Bianchi',
    streetAddress: 'Via Nizza 20',
    doorbell: 'Scala A',
    zone: 'Parella / Via Lessona',
    phone: '347 999 8877',
    deliverySlot: 'Subito',
    paymentMethod: 'carta',
    items: [{ itemId: 'piadina-kebab', quantity: 2, selectedOptionIds: ['yogurt-piccante'] }],
  };
}

async function createCardOrder(): Promise<{ id: string; trackingToken: string; checkoutUrl?: string }> {
  const res = await api<{ id: string; trackingToken: string; checkoutUrl?: string }>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(cardPayload()),
  });
  expect(res.status).toBe(201);
  return res.body;
}

async function login(): Promise<string> {
  const res = await api('/api/kitchen/login', {
    method: 'POST',
    body: JSON.stringify({ pin: PIN }),
    headers: { 'x-forwarded-for': '10.6.6.6' },
  });
  expect(res.status).toBe(200);
  return res.cookies[0].split(';')[0];
}

function signedWebhook(session: StripeCheckoutSession, secret = WEBHOOK_SECRET): RequestInit {
  const raw = JSON.stringify({ id: 'evt_test', type: 'checkout.session.completed', data: { object: session } });
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = crypto.createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest('hex');
  return {
    method: 'POST',
    body: raw,
    headers: {
      'stripe-signature': `t=${timestamp},v1=${signature}`,
      'Content-Type': 'application/json',
      'x-forwarded-for': '10.7.7.7',
    },
  };
}

beforeAll(async () => {
  fs.mkdirSync(TEST_DIR, { recursive: true });
  process.env.ORDERS_FILE = ORDERS_FILE;
  process.env.KITCHEN_PIN = PIN;
  process.env.SESSION_SECRET = 'test-secret-risto';
  process.env.WHATSAPP_PROVIDER = 'console';
  process.env.STRIPE_SECRET_KEY = 'sk_test_fake';
  process.env.STRIPE_WEBHOOK_SECRET = WEBHOOK_SECRET;
  delete process.env.WHATSAPP_TEST_TO;
  delete process.env.WHATSAPP_RESTAURANT_TO;

  __setStripeFetchForTests(fakeStripeFetch);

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
  __setStripeFetchForTests(null);
  await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  fs.rmSync(TEST_DIR, { recursive: true, force: true });
});

beforeEach(() => {
  fs.writeFileSync(ORDERS_FILE, '[]', 'utf8');
  currentSession = null;
  lastCreateParams = null;
});

afterEach(() => {
  process.env.STRIPE_SECRET_KEY = 'sk_test_fake';
});

describe('pagamento con carta (Stripe Checkout)', () => {
  it('crea un ordine pending e restituisce il link di pagamento', async () => {
    const order = await createCardOrder();
    expect(order.id).toBe('OMR-4101');
    expect(order.checkoutUrl).toBe('https://checkout.stripe.com/c/pay/cs_test_123');

    const view = await api<{ payment: { state: string; provider: string; checkoutSessionId: string } }>(
      `/api/orders/${order.id}?t=${encodeURIComponent(order.trackingToken)}`
    );
    expect(view.status).toBe(200);
    expect(view.body.payment.state).toBe('pending');
    expect(view.body.payment.provider).toBe('stripe');
    expect(view.body.payment.checkoutSessionId).toBe('cs_test_123');

    expect(lastCreateParams?.get('line_items[0][quantity]')).toBe('2');
    expect(lastCreateParams?.get('line_items[0][price_data][unit_amount]')).toBe('750');
    expect(lastCreateParams?.get('line_items[1][price_data][unit_amount]')).toBe('200');
    expect(lastCreateParams?.get('mode')).toBe('payment');
    expect(lastCreateParams?.get('client_reference_id')).toBe('OMR-4101');
  });

  it('blocca la cucina finché il pagamento non è completato', async () => {
    const order = await createCardOrder();
    const cookie = await login();
    const res = await api<{ error: string }>(`/api/kitchen/orders/${order.id}/stage`, {
      method: 'POST',
      headers: { cookie, 'x-forwarded-for': '10.6.6.6' },
      body: JSON.stringify({ stage: 'in_cucina' }),
    });
    expect(res.status).toBe(409);
    expect(res.body.error).toContain('Pagamento con carta');
  });

  it('conferma il pagamento via webhook firmato e sblocca la cucina', async () => {
    const order = await createCardOrder();
    currentSession = {
      ...(currentSession as StripeCheckoutSession),
      status: 'complete',
      payment_status: 'paid',
    };

    const hook = await api('/api/stripe/webhook', signedWebhook(currentSession));
    expect(hook.status).toBe(200);

    const cookie = await login();
    const stage = await api<{ stage: string; payment: { state: string } }>(
      `/api/kitchen/orders/${order.id}/stage`,
      {
        method: 'POST',
        headers: { cookie, 'x-forwarded-for': '10.6.6.6' },
        body: JSON.stringify({ stage: 'in_cucina' }),
      }
    );
    expect(stage.status).toBe(200);
    expect(stage.body.payment.state).toBe('paid');
    expect(stage.body.stage).toBe('in_cucina');
  });

  it('rifiuta un webhook con firma non valida senza cambiare stato', async () => {
    const order = await createCardOrder();
    const badSession: StripeCheckoutSession = {
      ...(currentSession as StripeCheckoutSession),
      payment_status: 'paid',
      status: 'complete',
    };
    const hook = await api('/api/stripe/webhook', signedWebhook(badSession, 'whsec_wrong'));
    expect(hook.status).toBe(400);

    const view = await api<{ payment: { state: string } }>(
      `/api/orders/${order.id}?t=${encodeURIComponent(order.trackingToken)}`
    );
    expect(view.body.payment.state).toBe('pending');
  });

  it('marca il pagamento fallito quando la sessione scade e permette di riprovare', async () => {
    const order = await createCardOrder();
    currentSession = { ...(currentSession as StripeCheckoutSession), status: 'expired', payment_status: 'unpaid' };
    const hook = await api('/api/stripe/webhook', signedWebhook(currentSession));
    expect(hook.status).toBe(200);

    let view = await api<{ payment: { state: string } }>(
      `/api/orders/${order.id}?t=${encodeURIComponent(order.trackingToken)}`
    );
    expect(view.body.payment.state).toBe('failed');

    const retry = await api<{ checkoutUrl: string }>(`/api/orders/${order.id}/checkout`, {
      method: 'POST',
      body: JSON.stringify({ token: order.trackingToken }),
    });
    expect(retry.status).toBe(200);
    expect(retry.body.checkoutUrl).toContain('checkout.stripe.com');

    view = await api<{ payment: { state: string } }>(
      `/api/orders/${order.id}?t=${encodeURIComponent(order.trackingToken)}`
    );
    expect(view.body.payment.state).toBe('pending');
  });

  it('richiede il token per riavviare il pagamento', async () => {
    const order = await createCardOrder();
    const res = await api(`/api/orders/${order.id}/checkout`, {
      method: 'POST',
      body: JSON.stringify({ token: 'token-sbagliato' }),
    });
    expect(res.status).toBe(403);
  });

  it('nasconde la carta quando Stripe non è configurato', async () => {
    process.env.STRIPE_SECRET_KEY = '';
    const config = await api<{ card: boolean; methods: string[] }>('/api/payments/config');
    expect(config.body.card).toBe(false);
    expect(config.body.methods).not.toContain('carta');

    const res = await api<{ error: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(cardPayload()),
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('non disponibile');
  });
});
