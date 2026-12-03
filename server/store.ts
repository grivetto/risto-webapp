import fs from 'node:fs';
import path from 'node:path';
import { ORDER_STAGES, type ConfirmedOrder, type OrderStage } from '../src/types';
import { getConfig } from './config';

const MAX_STORED_ORDERS = 1000;

let writeQueue: Promise<unknown> = Promise.resolve();

function stageIndexFor(stage: unknown): number {
  const idx = ORDER_STAGES.indexOf(stage as OrderStage);
  return idx >= 0 ? idx : 0;
}

function normalizeOrder(raw: ConfirmedOrder): ConfirmedOrder {
  const createdAt = raw.createdAt || new Date().toISOString();
  const stage = (raw.stage || 'confermato') as OrderStage;
  const stageIndex = typeof raw.stageIndex === 'number' ? raw.stageIndex : stageIndexFor(stage);
  return {
    ...raw,
    trackingToken: raw.trackingToken || '',
    stage,
    stageIndex,
    stageUpdatedAt: raw.stageUpdatedAt || createdAt,
    stageHistory: Array.isArray(raw.stageHistory) && raw.stageHistory.length > 0
      ? raw.stageHistory
      : [{ stage, at: createdAt }],
    etaMinutes: raw.etaMinutes ?? null,
    etaAt: raw.etaAt ?? null,
    dispatchMessage: raw.dispatchMessage ?? null,
    whatsapp: Array.isArray(raw.whatsapp) ? raw.whatsapp : [],
    payment: raw.payment
      ? {
          ...raw.payment,
          // Gli ordini storici "carta" erano in realtà pagamento alla consegna: non bloccare la cucina.
          method: raw.payment.method === 'carta' && !raw.payment.provider ? 'pos' : raw.payment.method,
          state: raw.payment.state || 'unpaid',
        }
      : raw.payment,
  };
}

export function getOrdersFilePath(): string {
  return getConfig().ordersFile;
}

export function readOrders(): ConfirmedOrder[] {
  const filePath = getOrdersFilePath();
  try {
    if (!fs.existsSync(filePath)) {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, '[]', 'utf8');
      return [];
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw) as ConfirmedOrder[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((order) => order && typeof order.id === 'string').map(normalizeOrder);
  } catch (err) {
    console.error(`[orders] lettura fallita su ${filePath}:`, err instanceof Error ? err.message : err);
    try {
      if (fs.existsSync(filePath)) {
        const backup = `${filePath}.corrupt-${Date.now()}`;
        fs.copyFileSync(filePath, backup);
        console.error(`[orders] file corrotto salvato in ${backup}`);
      }
    } catch {
      // best effort
    }
    return [];
  }
}

export function writeOrders(orders: ConfirmedOrder[]): void {
  const filePath = getOrdersFilePath();
  const payload = JSON.stringify(orders.slice(0, MAX_STORED_ORDERS), null, 2);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp-${process.pid}`;
  try {
    fs.writeFileSync(tmpPath, payload, 'utf8');
    fs.renameSync(tmpPath, filePath);
  } catch {
    // Alcuni filesystem montati (es. gcsfuse) possono rifiutare la rename: fallback diretto.
    try {
      fs.rmSync(tmpPath, { force: true });
    } catch {
      // ignore
    }
    fs.writeFileSync(filePath, payload, 'utf8');
  }
}

/**
 * Serializza le mutazioni read-modify-write sullo stesso processo.
 * Con Cloud Run tenuto a una sola istanza questo è sufficiente per ordini a basso volume.
 */
export function mutateOrders<T>(mutator: (orders: ConfirmedOrder[]) => T): Promise<T> {
  const run = writeQueue.then(() => {
    const orders = readOrders();
    const result = mutator(orders);
    writeOrders(orders);
    return result;
  });
  writeQueue = run.catch(() => undefined);
  return run;
}
