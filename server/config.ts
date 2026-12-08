import path from 'node:path';
import { DEFAULT_RESTAURANT_SLUG, RESTAURANTS } from '../src/data/restaurants';
import type { RestaurantConfig } from '../src/types';

export const DEFAULT_KITCHEN_PIN = '2603';

export interface AppConfig {
  ordersFile: string;
  kitchenPin: string;
  sessionSecret: string;
  sessionTtlMs: number;
  publicBaseUrl: string;
  stripe: {
    secretKey: string;
    webhookSecret: string;
    currency: string;
  };
  whatsapp: {
    provider: 'meta' | 'twilio' | 'console' | 'disabled' | string;
    testTo: string;
    restaurantTo: string;
    meta: {
      token: string;
      phoneNumberId: string;
      templateName: string;
      templateLang: string;
      graphVersion: string;
    };
    twilio: {
      accountSid: string;
      authToken: string;
      from: string;
    };
  };
}

function env(name: string): string {
  return (process.env[name] || '').trim();
}

export function getConfig(): AppConfig {
  const runningOnCloudRun = Boolean(env('K_SERVICE'));
  const defaultOrdersFile = runningOnCloudRun
    ? `/tmp/orders-${getDefaultSlug()}.json`
    : path.resolve(process.cwd(), 'data', 'orders.json');

  return {
    ordersFile: env('ORDERS_FILE') || defaultOrdersFile,
    kitchenPin: env('KITCHEN_PIN') || DEFAULT_KITCHEN_PIN,
    sessionSecret: env('SESSION_SECRET'),
    sessionTtlMs: 12 * 60 * 60 * 1000,
    publicBaseUrl: env('PUBLIC_BASE_URL').replace(/\/+$/, ''),
    stripe: {
      secretKey: env('STRIPE_SECRET_KEY'),
      webhookSecret: env('STRIPE_WEBHOOK_SECRET'),
      currency: (env('STRIPE_CURRENCY') || 'eur').toLowerCase(),
    },
    whatsapp: {
      provider: (env('WHATSAPP_PROVIDER') || 'console').toLowerCase(),
      testTo: env('WHATSAPP_TEST_TO'),
      restaurantTo: env('WHATSAPP_RESTAURANT_TO'),
      meta: {
        token: env('WHATSAPP_TOKEN'),
        phoneNumberId: env('WHATSAPP_PHONE_NUMBER_ID'),
        templateName: env('WHATSAPP_TEMPLATE_NAME'),
        templateLang: env('WHATSAPP_TEMPLATE_LANG') || 'it',
        graphVersion: env('WHATSAPP_GRAPH_VERSION') || 'v21.0',
      },
      twilio: {
        accountSid: env('TWILIO_ACCOUNT_SID'),
        authToken: env('TWILIO_AUTH_TOKEN'),
        from: env('TWILIO_WHATSAPP_FROM'),
      },
    },
  };
}

/** Locale servito da questa istanza: es. RESTAURANT_SLUG=<slug> su Cloud Run (facoltativo nei branch cliente). */
export function getDefaultSlug(): string {
  const fromEnv = env('RESTAURANT_SLUG');
  return fromEnv && RESTAURANTS[fromEnv] ? fromEnv : DEFAULT_RESTAURANT_SLUG;
}

export function getRestaurant(slug?: string): RestaurantConfig {
  return RESTAURANTS[slug || getDefaultSlug()] || RESTAURANTS[getDefaultSlug()];
}
