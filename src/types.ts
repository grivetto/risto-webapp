export interface ChoiceOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface OptionGroup {
  id: string;
  label: string;
  type: 'single' | 'multi';
  required?: boolean;
  defaultOptionId?: string;
  options: ChoiceOption[];
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  featured?: boolean;
  tags: string[];
  optionGroups?: OptionGroup[];
}

export interface MenuCategory {
  id: string;
  name: string;
  summary: string;
}

export interface RestaurantConfig {
  slug: string;
  name: string;
  subtitle: string;
  address: string;
  district: string;
  city: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  minOrder: number;
  prepWindowMinutes: [number, number];
  deliveryZones: string[];
  /** Minuti di viaggio stimati per zona di consegna. */
  deliveryZoneMinutes: Record<string, number>;
  categories: MenuCategory[];
  items: MenuItem[];
}

export interface TrayItem {
  lineId: string;
  itemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  selectedChoices: string[];
  selectedOptionIds: string[];
  kitchenNote: string;
}

/** Riga inviata dal client: i prezzi vengono ricalcolati dal server sul menù. */
export interface CartLinePayload {
  itemId: string;
  quantity: number;
  selectedOptionIds: string[];
  kitchenNote?: string;
}

export type PaymentMethod = 'carta' | 'contanti' | 'pos' | 'satispay';

export type PaymentState = 'unpaid' | 'pending' | 'paid' | 'failed';

export type OrderStage = 'confermato' | 'in_cucina' | 'pronto' | 'corriere' | 'consegnato';

export const ORDER_STAGES: OrderStage[] = ['confermato', 'in_cucina', 'pronto', 'corriere', 'consegnato'];

export interface OrderCreatePayload {
  restaurantSlug: string;
  customerName: string;
  streetAddress: string;
  doorbell: string;
  zone: string;
  phone: string;
  deliverySlot: string;
  paymentMethod: PaymentMethod;
  cashNote?: string;
  items: CartLinePayload[];
}

export interface StageEvent {
  stage: OrderStage;
  at: string;
}

export interface WhatsAppReceipt {
  kind: 'dispatch' | 'restaurant' | 'test';
  provider: string;
  status: 'sent' | 'failed' | 'skipped';
  at: string;
  to: string;
  detail?: string;
}

export interface ConfirmedOrder {
  id: string;
  /** Token privato: serve per leggere lo stato dal lato cliente. */
  trackingToken: string;
  restaurantSlug: string;
  restaurantName: string;
  originAddress: string;
  createdAt: string;
  estimatedMinutes: number;
  stage: OrderStage;
  stageIndex: number;
  stageUpdatedAt: string;
  stageHistory: StageEvent[];
  etaMinutes: number | null;
  etaAt: string | null;
  dispatchMessage: string | null;
  whatsapp: WhatsAppReceipt[];
  courier: {
    firstName: string;
    vehicle: string;
    dispatchNote: string;
  };
  customer: {
    name: string;
    streetAddress: string;
    doorbell: string;
    zone: string;
    phone: string;
    deliverySlot: string;
  };
  payment: {
    method: PaymentMethod;
    statusLabel: string;
    state: PaymentState;
    provider?: 'stripe';
    checkoutSessionId?: string;
    paidAt?: string;
  };
  items: TrayItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}
