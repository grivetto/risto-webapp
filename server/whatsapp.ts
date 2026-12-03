import type { ConfirmedOrder, RestaurantConfig } from '../src/types';
import { getConfig } from './config';
import { formatRomeClock } from './eta';

export interface SendOutcome {
  provider: string;
  status: 'sent' | 'failed' | 'skipped';
  detail?: string;
}

export function normalizePhone(raw: string): string | null {
  const cleaned = (raw || '').replace(/[\s().-]/g, '');
  if (!cleaned) return null;

  let e164 = '';
  if (cleaned.startsWith('00')) e164 = `+${cleaned.slice(2)}`;
  else if (cleaned.startsWith('+')) e164 = cleaned;
  else if (/^39\d{8,11}$/.test(cleaned)) e164 = `+${cleaned}`;
  else if (/^3\d{8,10}$/.test(cleaned)) e164 = `+39${cleaned}`;
  else if (/^0\d{6,11}$/.test(cleaned)) e164 = `+39${cleaned}`;

  return /^\+[1-9]\d{7,14}$/.test(e164) ? e164 : null;
}

export function maskPhone(phone: string): string {
  if (phone.length <= 6) return '***';
  return `${phone.slice(0, 4)}****${phone.slice(-3)}`;
}

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName.trim();
}

export function buildDispatchMessage(
  order: ConfirmedOrder,
  restaurant: RestaurantConfig,
  trackingUrl?: string
): string {
  const eta = order.etaMinutes ?? 0;
  const clock = order.etaAt ? formatRomeClock(order.etaAt) : '';
  const lines = [
    `Ciao ${firstName(order.customer.name)}, il tuo ordine ${order.id} è appena partito con ${order.courier.firstName}.`,
    clock
      ? `Arrivo stimato: ${eta} minuti (entro le ${clock}).`
      : `Arrivo stimato: ${eta} minuti.`,
  ];
  if (trackingUrl) lines.push(`Segui la consegna: ${trackingUrl}`);
  lines.push(`${restaurant.name} · ${restaurant.address}, ${restaurant.city}`);
  return lines.join('\n');
}

export function buildRestaurantAlert(order: ConfirmedOrder, restaurant: RestaurantConfig, kitchenUrl?: string): string {
  const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const lines = [
    `NUOVO ORDINE ${order.id} — €${order.total.toFixed(2).replace('.', ',')}`,
    `${order.customer.name} · ${order.customer.zone} · ${order.customer.streetAddress}`,
    `${pieces} pezzi · ${order.customer.deliverySlot} · ${order.payment.statusLabel}`,
  ];
  if (kitchenUrl) lines.push(`Cucina: ${kitchenUrl}`);
  lines.push(restaurant.name);
  return lines.join('\n');
}

function truncate(value: string, max = 300): string {
  return value.length > max ? `${value.slice(0, max)}…` : value;
}

async function postMeta(
  to: string,
  text: string,
  templateParams?: string[]
): Promise<SendOutcome> {
  const cfg = getConfig().whatsapp;
  const { token, phoneNumberId, templateName, templateLang, graphVersion } = cfg.meta;
  const provider = 'meta';
  if (!token || !phoneNumberId) {
    return { provider, status: 'skipped', detail: 'WHATSAPP_TOKEN / WHATSAPP_PHONE_NUMBER_ID mancanti' };
  }

  const useTemplate = Boolean(templateName && templateParams && templateParams.length > 0);
  const body = useTemplate
    ? {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: templateName,
          language: { code: templateLang },
          components: [
            {
              type: 'body',
              parameters: (templateParams || []).map((value) => ({ type: 'text', text: value })),
            },
          ],
        },
      }
    : {
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { preview_url: false, body: text },
      };

  try {
    const res = await fetch(`https://graph.facebook.com/${graphVersion}/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    const payloadText = await res.text();
    if (!res.ok) {
      return { provider, status: 'failed', detail: truncate(`${res.status} ${payloadText}`) };
    }
    return { provider, status: 'sent' };
  } catch (err) {
    return { provider, status: 'failed', detail: truncate(err instanceof Error ? err.message : String(err)) };
  }
}

async function postTwilio(to: string, text: string): Promise<SendOutcome> {
  const cfg = getConfig().whatsapp;
  const { accountSid, authToken, from } = cfg.twilio;
  const provider = 'twilio';
  if (!accountSid || !authToken || !from) {
    return { provider, status: 'skipped', detail: 'TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_WHATSAPP_FROM mancanti' };
  }

  const form = new URLSearchParams({
    From: from.startsWith('whatsapp:') ? from : `whatsapp:${from}`,
    To: `whatsapp:${to}`,
    Body: text,
  });

  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
      signal: AbortSignal.timeout(10_000),
    });
    const payloadText = await res.text();
    if (!res.ok) {
      return { provider, status: 'failed', detail: truncate(`${res.status} ${payloadText}`) };
    }
    return { provider, status: 'sent' };
  } catch (err) {
    return { provider, status: 'failed', detail: truncate(err instanceof Error ? err.message : String(err)) };
  }
}

export async function sendWhatsAppText(
  to: string,
  text: string,
  templateParams?: string[]
): Promise<{ outcome: SendOutcome; recipient: string }> {
  const cfg = getConfig().whatsapp;
  let recipient = to;
  if (cfg.testTo) {
    const normalizedTest = normalizePhone(cfg.testTo);
    if (!normalizedTest) {
      return {
        outcome: { provider: cfg.provider, status: 'skipped', detail: 'WHATSAPP_TEST_TO non valido' },
        recipient: to,
      };
    }
    recipient = normalizedTest;
  }

  if (cfg.provider === 'console') {
    console.log(`[whatsapp:console] to=${maskPhone(recipient)} text=${JSON.stringify(text)}`);
    return { outcome: { provider: 'console', status: 'sent', detail: 'console-log' }, recipient };
  }
  if (cfg.provider === 'meta') {
    return { outcome: await postMeta(recipient, text, templateParams), recipient };
  }
  if (cfg.provider === 'twilio') {
    return { outcome: await postTwilio(recipient, text), recipient };
  }
  if (cfg.provider === 'disabled') {
    return { outcome: { provider: 'disabled', status: 'skipped', detail: 'invio disattivato' }, recipient };
  }
  return { outcome: { provider: cfg.provider, status: 'skipped', detail: 'provider WhatsApp sconosciuto' }, recipient };
}

export function whatsappConfigured(): boolean {
  const cfg = getConfig().whatsapp;
  if (cfg.provider === 'console') return true;
  if (cfg.provider === 'meta') return Boolean(cfg.meta.token && cfg.meta.phoneNumberId);
  if (cfg.provider === 'twilio') return Boolean(cfg.twilio.accountSid && cfg.twilio.authToken && cfg.twilio.from);
  return false;
}
