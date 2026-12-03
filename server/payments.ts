import crypto from 'node:crypto';
import type { ConfirmedOrder, PaymentState, RestaurantConfig } from '../src/types';
import { getConfig } from './config';

export interface StripeCheckoutSession {
  id: string;
  url?: string;
  status?: string;
  payment_status?: string;
  client_reference_id?: string;
  metadata?: Record<string, string>;
  expires_at?: number;
}

export interface StripeEvent {
  id?: string;
  type?: string;
  data?: { object?: StripeCheckoutSession };
}

export class PaymentError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type FetchLike = typeof fetch;

let stripeFetch: FetchLike = (input, init) => globalThis.fetch(input, init);

/** Solo per i test: inietta un fetch finto senza toccare il fetch globale. */
export function __setStripeFetchForTests(impl: FetchLike | null): void {
  stripeFetch = impl ?? ((input, init) => globalThis.fetch(input, init));
}

export function isStripeConfigured(): boolean {
  return Boolean(getConfig().stripe.secretKey);
}

function cents(value: number): number {
  return Math.round(value * 100);
}

function stripeError(message: string, detail?: string): PaymentError {
  if (detail) console.error(`[stripe] ${message}:`, detail);
  return new PaymentError(502, message);
}

async function stripeRequest(pathname: string, body?: URLSearchParams): Promise<StripeCheckoutSession> {
  const { secretKey } = getConfig().stripe;
  if (!secretKey) {
    throw new PaymentError(503, 'Pagamento con carta non configurato.');
  }

  let res: Response;
  try {
    res = await stripeFetch(`https://api.stripe.com/v1/${pathname}`, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
      },
      body: body ? body.toString() : undefined,
      signal: AbortSignal.timeout(10_000),
    });
  } catch (err) {
    throw stripeError(
      'Impossibile contattare Stripe. Riprova tra poco.',
      err instanceof Error ? err.message : String(err)
    );
  }

  const text = await res.text();
  let payload: Record<string, unknown> = {};
  try {
    payload = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    // risposta non JSON
  }

  if (!res.ok) {
    const error = payload.error as { message?: string } | undefined;
    throw stripeError('Stripe ha rifiutato la richiesta di pagamento.', `${res.status} ${error?.message || text}`);
  }

  return payload as unknown as StripeCheckoutSession;
}

export async function createCheckoutSession(
  order: ConfirmedOrder,
  restaurant: RestaurantConfig,
  baseUrl: string
): Promise<StripeCheckoutSession> {
  const { currency } = getConfig().stripe;
  const params = new URLSearchParams();

  params.set('mode', 'payment');
  params.set('locale', 'it');
  params.set('client_reference_id', order.id);
  params.set('metadata[orderId]', order.id);
  params.set('payment_intent_data[metadata][orderId]', order.id);
  params.set('payment_method_types[0]', 'card');
  params.set('billing_address_collection', 'auto');
  params.set('expires_at', String(Math.floor(Date.now() / 1000) + 60 * 60));

  const query = `view=ordine&id=${encodeURIComponent(order.id)}&t=${encodeURIComponent(order.trackingToken)}`;
  params.set('success_url', `${baseUrl}/?${query}&paid=1`);
  params.set('cancel_url', `${baseUrl}/?${query}&canceled=1`);

  let index = 0;
  for (const item of order.items) {
    const prefix = `line_items[${index}]`;
    params.set(`${prefix}[quantity]`, String(item.quantity));
    params.set(`${prefix}[price_data][currency]`, currency);
    params.set(`${prefix}[price_data][unit_amount]`, String(cents(item.unitPrice)));
    params.set(`${prefix}[price_data][product_data][name]`, item.name.slice(0, 250));
    const description = [item.selectedChoices.join(' · '), item.kitchenNote ? `Nota: ${item.kitchenNote}` : '']
      .filter(Boolean)
      .join(' — ');
    if (description) params.set(`${prefix}[price_data][product_data][description]`, description.slice(0, 500));
    index += 1;
  }

  if (order.deliveryFee > 0) {
    const prefix = `line_items[${index}]`;
    params.set(`${prefix}[quantity]`, '1');
    params.set(`${prefix}[price_data][currency]`, currency);
    params.set(`${prefix}[price_data][unit_amount]`, String(cents(order.deliveryFee)));
    params.set(`${prefix}[price_data][product_data][name]`, `Consegna — ${restaurant.name}`);
    index += 1;
  }

  const expected = cents(order.total);
  const actual =
    order.items.reduce((sum, item) => sum + cents(item.unitPrice) * item.quantity, 0) + cents(order.deliveryFee);
  if (expected !== actual) {
    throw stripeError('Importo ordine incoerente con le righe di pagamento.', `${expected} != ${actual}`);
  }

  const session = await stripeRequest('checkout/sessions', params);
  if (!session.id || !session.url) {
    throw stripeError('Stripe non ha restituito un link di pagamento valido.');
  }
  return session;
}

export async function retrieveCheckoutSession(sessionId: string): Promise<StripeCheckoutSession> {
  return stripeRequest(`checkout/sessions/${encodeURIComponent(sessionId)}`);
}

export function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string | undefined,
  secret: string,
  toleranceSeconds = 300,
  now = Date.now()
): boolean {
  if (!signatureHeader || !secret) return false;

  const parts = signatureHeader.split(',').map((part) => part.trim());
  let timestamp = '';
  const signatures: string[] = [];
  for (const part of parts) {
    const [key, value] = part.split('=', 2);
    if (key === 't') timestamp = value || '';
    if (key === 'v1' && value) signatures.push(value);
  }
  if (!timestamp || signatures.length === 0) return false;

  const timestampSeconds = Number(timestamp);
  if (!Number.isFinite(timestampSeconds)) return false;
  if (Math.abs(now / 1000 - timestampSeconds) > toleranceSeconds) return false;

  const expected = crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
  const expectedBuffer = Buffer.from(expected);
  return signatures.some((signature) => {
    const candidate = Buffer.from(signature);
    return candidate.length === expectedBuffer.length && crypto.timingSafeEqual(candidate, expectedBuffer);
  });
}

export function paymentStateForSession(session: StripeCheckoutSession): PaymentState {
  if (session.payment_status === 'paid') return 'paid';
  if (session.status === 'expired') return 'failed';
  return 'pending';
}

export function paymentLabelForState(state: PaymentState): string {
  if (state === 'paid') return 'Pagato con carta';
  if (state === 'failed') return 'Pagamento con carta non completato';
  return 'In attesa di pagamento con carta';
}

export function applyStripeSession(order: ConfirmedOrder, session: StripeCheckoutSession): ConfirmedOrder {
  const state = paymentStateForSession(session);
  if (order.payment.state === 'paid' && state !== 'paid') {
    // Non regredire un ordine già pagato (arrivo fuori ordine di eventi).
    return order;
  }
  return {
    ...order,
    payment: {
      ...order.payment,
      state,
      provider: 'stripe',
      checkoutSessionId: session.id,
      statusLabel: paymentLabelForState(state),
      ...(state === 'paid' ? { paidAt: order.payment.paidAt || new Date().toISOString() } : {}),
    },
  };
}

export function orderIdForSession(session: StripeCheckoutSession): string {
  return session.client_reference_id || session.metadata?.orderId || '';
}
