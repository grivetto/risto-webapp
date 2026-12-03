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
  kitchenNote: string;
}

export type PaymentMethod = 'carta' | 'satispay' | 'consegna';

export type OrderStage = 'confermato' | 'forno' | 'corriere' | 'consegnato';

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
  cardLast4?: string;
  items: TrayItem[];
}

export interface ConfirmedOrder {
  id: string;
  restaurantSlug: string;
  restaurantName: string;
  originAddress: string;
  createdAt: string;
  estimatedMinutes: number;
  stage: OrderStage;
  stageIndex: number;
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
  };
  items: TrayItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}

