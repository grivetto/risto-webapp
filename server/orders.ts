import crypto from 'node:crypto';
import type {
  CartLinePayload,
  ConfirmedOrder,
  OrderCreatePayload,
  OrderStage,
  PaymentMethod,
  RestaurantConfig,
  TrayItem,
} from '../src/types';
import { ORDER_STAGES } from '../src/types';
import { computeEta } from './eta';
import { normalizePhone } from './whatsapp';

const COURIERS_FALLBACK = [
  {
    firstName: 'Karim',
    vehicle: 'Scooter termico elettrico',
    dispatchNote: 'Ritiro al banco con borsa termica sigillata.',
  },
  {
    firstName: 'Matteo',
    vehicle: 'Cargo bike termica',
    dispatchNote: 'Partenza diretta dal forno verso il citofono.',
  },
  {
    firstName: 'Youssef',
    vehicle: 'Scooter 125 con bauletto caldo',
    dispatchNote: 'Consegna dedicata senza tappe intermedie.',
  },
];

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  carta: 'In attesa di pagamento con carta',
  contanti: 'Pagamento in contanti alla consegna',
  pos: 'Pagamento con POS alla consegna',
  satispay: 'Satispay alla consegna (QR sul posto)',
};

const MAX_LINES = 30;
const MAX_UNITS = 60;
const MAX_NOTE = 180;

export class OrderError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function round2(value: number): number {
  return Number(value.toFixed(2));
}

export function priceCart(lines: CartLinePayload[], restaurant: RestaurantConfig): TrayItem[] {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new OrderError(400, 'Il vassoio è vuoto: aggiungi almeno un piatto prima di pagare.');
  }
  if (lines.length > MAX_LINES) {
    throw new OrderError(400, 'Troppe righe nell’ordine: contatta il locale.');
  }

  let totalUnits = 0;
  const priced: TrayItem[] = [];

  for (const line of lines) {
    const menuItem = restaurant.items.find((item) => item.id === line.itemId);
    if (!menuItem) {
      throw new OrderError(400, `Piatto non disponibile nel menù: ${line.itemId}.`);
    }

    const quantity = Number(line.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      throw new OrderError(400, `Quantità non valida per «${menuItem.name}».`);
    }
    totalUnits += quantity;

    const optionIds = Array.isArray(line.selectedOptionIds) ? line.selectedOptionIds : [];
    const knownOptionIds = new Set(
      (menuItem.optionGroups || []).flatMap((group) => group.options.map((option) => option.id))
    );
    for (const optionId of optionIds) {
      if (typeof optionId !== 'string' || !knownOptionIds.has(optionId)) {
        throw new OrderError(400, `Scelta non valida per «${menuItem.name}».`);
      }
    }
    const selected = new Set(optionIds);

    let extraPrice = 0;
    const labels: string[] = [];
    for (const group of menuItem.optionGroups || []) {
      const chosen = group.options.filter((option) => selected.has(option.id));
      if (group.type === 'single') {
        if (chosen.length > 1) {
          throw new OrderError(400, `Scegli una sola opzione per «${group.label}».`);
        }
        if (chosen.length === 0 && group.required) {
          throw new OrderError(400, `Manca la scelta obbligatoria «${group.label}».`);
        }
      }
      for (const option of chosen) {
        labels.push(option.label);
        extraPrice += option.priceDelta;
      }
    }

    const unitPrice = round2(menuItem.price + extraPrice);
    const note = typeof line.kitchenNote === 'string' ? line.kitchenNote.trim().slice(0, MAX_NOTE) : '';

    priced.push({
      lineId: crypto.randomUUID(),
      itemId: menuItem.id,
      name: menuItem.name,
      unitPrice,
      quantity,
      selectedChoices: labels,
      selectedOptionIds: optionIds,
      kitchenNote: note,
    });
  }

  if (totalUnits > MAX_UNITS) {
    throw new OrderError(400, 'Ordine troppo grande per la consegna: contatta il locale.');
  }

  return priced;
}

function validateText(value: unknown, min: number, max: number, message: string): string {
  const text = typeof value === 'string' ? value.trim() : '';
  if (text.length < min || text.length > max) {
    throw new OrderError(400, message);
  }
  return text;
}

export function createOrder(
  payload: OrderCreatePayload,
  restaurant: RestaurantConfig,
  existing: ConfirmedOrder[],
  now = new Date()
): ConfirmedOrder {
  const customerName = validateText(payload.customerName, 2, 80, 'Inserisci nome e cognome sul citofono.');
  const streetAddress = validateText(payload.streetAddress, 5, 160, 'Indica via e numero civico completi.');
  const doorbell = typeof payload.doorbell === 'string' ? payload.doorbell.trim().slice(0, 80) : '';
  const deliverySlot =
    typeof payload.deliverySlot === 'string' && payload.deliverySlot.trim()
      ? payload.deliverySlot.trim().slice(0, 60)
      : 'Subito';

  const phone = normalizePhone(typeof payload.phone === 'string' ? payload.phone : '');
  if (!phone) {
    throw new OrderError(400, 'Inserisci un numero di cellulare valido (es. 347 812 9045).');
  }

  const zone = restaurant.deliveryZones.includes(payload.zone)
    ? payload.zone
    : restaurant.deliveryZones[0];

  const rawPayment = String(payload.paymentMethod || '');
  const paymentMethod: PaymentMethod =
    rawPayment === 'carta' || rawPayment === 'carta-di-credito'
      ? 'carta'
      : rawPayment === 'satispay'
        ? 'satispay'
        : rawPayment === 'pos'
          ? 'pos'
          : 'contanti';
  if (!PAYMENT_LABELS[paymentMethod]) {
    throw new OrderError(400, 'Metodo di pagamento non valido.');
  }

  const items = priceCart(payload.items, restaurant);
  const subtotal = round2(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
  if (subtotal < restaurant.minOrder) {
    throw new OrderError(
      400,
      `L’ordine minimo per la consegna è di €${restaurant.minOrder.toFixed(2).replace('.', ',')}.`
    );
  }

  const deliveryFee = subtotal >= restaurant.freeDeliveryThreshold ? 0 : restaurant.deliveryFee;
  const total = round2(subtotal + deliveryFee);

  const prefix = restaurant.orderPrefix || 'ORD';
  const prefixRe = new RegExp(`^${prefix}-(\\d+)$`);
  const maxSeq = existing.reduce((max, order) => {
    const match = prefixRe.exec(order.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 4100);

  const createdAt = now.toISOString();
  const cashNote =
    paymentMethod === 'contanti' && typeof payload.cashNote === 'string'
      ? payload.cashNote.trim().slice(0, 80)
      : '';
  const statusLabel = cashNote ? `${PAYMENT_LABELS[paymentMethod]} (${cashNote})` : PAYMENT_LABELS[paymentMethod];
  return {
    id: `${prefix}-${maxSeq + 1}`,
    trackingToken: crypto.randomBytes(18).toString('base64url'),
    restaurantSlug: restaurant.slug,
    restaurantName: restaurant.name,
    originAddress: `${restaurant.address}, ${restaurant.city}`,
    createdAt,
    estimatedMinutes: restaurant.prepWindowMinutes[1],
    stage: 'confermato',
    stageIndex: 0,
    stageUpdatedAt: createdAt,
    stageHistory: [{ stage: 'confermato', at: createdAt }],
    etaMinutes: null,
    etaAt: null,
    dispatchMessage: null,
    whatsapp: [],
    courier: (restaurant.branding?.couriers?.length ? restaurant.branding.couriers : COURIERS_FALLBACK)[
      existing.length % (restaurant.branding?.couriers?.length || COURIERS_FALLBACK.length)
    ],
    customer: {
      name: customerName,
      streetAddress,
      doorbell: doorbell || 'Citofono principale',
      zone,
      phone,
      deliverySlot,
    },
    payment: {
      method: paymentMethod,
      statusLabel,
      state: paymentMethod === 'carta' ? 'pending' : 'unpaid',
      ...(paymentMethod === 'carta' ? { provider: 'stripe' as const } : {}),
    },
    items,
    subtotal,
    deliveryFee,
    total,
  };
}

export interface AdvanceResult {
  order: ConfirmedOrder;
  changed: boolean;
  enteredDispatch: boolean;
}

export function advanceOrder(
  order: ConfirmedOrder,
  targetStage: OrderStage,
  restaurant: RestaurantConfig,
  etaOverrideMinutes?: number,
  now = new Date()
): AdvanceResult {
  const targetIndex = ORDER_STAGES.indexOf(targetStage);
  if (targetIndex === -1) {
    throw new OrderError(400, 'Stato ordine non riconosciuto.');
  }

  const currentIndex = ORDER_STAGES.indexOf(order.stage);
  if (targetIndex <= currentIndex) {
    return { order, changed: false, enteredDispatch: false };
  }

  if (order.payment.method === 'carta' && order.payment.state !== 'paid') {
    throw new OrderError(409, 'Pagamento con carta non ancora completato: la cucina non può avviare l’ordine.');
  }

  const at = now.toISOString();
  const next: ConfirmedOrder = {
    ...order,
    stage: targetStage,
    stageIndex: targetIndex,
    stageUpdatedAt: at,
    stageHistory: [...order.stageHistory, { stage: targetStage, at }],
  };

  const enteredDispatch = targetStage === 'corriere';
  if (enteredDispatch) {
    const override =
      typeof etaOverrideMinutes === 'number' && Number.isFinite(etaOverrideMinutes)
        ? Math.round(etaOverrideMinutes)
        : null;
    if (override && override >= 1 && override <= 180) {
      next.etaMinutes = override;
      next.etaAt = new Date(now.getTime() + override * 60_000).toISOString();
    } else {
      const eta = computeEta(restaurant, order.customer.zone, now);
      next.etaMinutes = eta.minutes;
      next.etaAt = eta.at;
    }
  }

  return { order: next, changed: true, enteredDispatch };
}

export function toPublicOrder(order: ConfirmedOrder): Omit<ConfirmedOrder, 'trackingToken'> {
  const { trackingToken: _trackingToken, ...rest } = order;
  return rest;
}

export function isValidTrackingToken(order: ConfirmedOrder, token: string | null): boolean {
  if (!token || !order.trackingToken) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(order.trackingToken);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
