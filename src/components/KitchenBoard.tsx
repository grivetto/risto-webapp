import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Bell,
  Bike,
  Check,
  ChefHat,
  Clock,
  CreditCard,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Send,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import type { ConfirmedOrder, OrderStage } from '../types';
import { formatEuro } from '../utils/format';
import { applyBranding, fetchRestaurant } from '../branding';

interface SessionInfo {
  authenticated: boolean;
  kitchenConfigured: boolean;
  whatsapp?: { provider: string; configured: boolean };
}

interface ActionDef {
  label: string;
  target: OrderStage;
  tone: 'primary' | 'soft' | 'outline';
}

const NEXT_ACTION: Partial<Record<OrderStage, ActionDef>> = {
  confermato: { label: 'Accetta in cucina', target: 'in_cucina', tone: 'primary' },
  in_cucina: { label: 'Segna pronto', target: 'pronto', tone: 'primary' },
  pronto: { label: 'Consegnato al corriere', target: 'corriere', tone: 'primary' },
  corriere: { label: 'Consegnato al cliente', target: 'consegnato', tone: 'soft' },
};

const COLUMNS: Array<{ stage: OrderStage; title: string; hint: string }> = [
  { stage: 'confermato', title: 'Nuovi ordini', hint: 'Da accettare' },
  { stage: 'in_cucina', title: 'In preparazione', hint: 'In cottura' },
  { stage: 'pronto', title: 'Pronti', hint: 'Attesa corriere' },
  { stage: 'corriere', title: 'In consegna', hint: 'WhatsApp inviato' },
];

const POLL_MS = 5000;

function formatClock(iso: string): string {
  return new Intl.DateTimeFormat('it-IT', {
    timeZone: 'Europe/Rome',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

function minutesSince(iso: string, now: number): number {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
}

function sameDay(iso: string, now: number): boolean {
  const a = new Date(iso);
  const b = new Date(now);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

let audioCtx: AudioContext | null = null;

function unlockAudio(): void {
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!audioCtx) audioCtx = new Ctor();
    void audioCtx.resume();
  } catch {
    // audio non disponibile
  }
}

function beep(): void {
  try {
    unlockAudio();
    if (!audioCtx) return;
    const ctx = audioCtx;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.type = 'sine';
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.65);
  } catch {
    // audio non disponibile: resta il lampeggio del titolo
  }
}

function orderTitle(order: ConfirmedOrder): string {
  return `${order.id} · ${order.customer.name}`;
}

export function KitchenBoard() {
  const [restaurantName, setRestaurantName] = useState('');
  useEffect(() => {
    fetchRestaurant()
      .then((r) => {
        applyBranding(r, `Cucina · ${r.name}`);
        setRestaurantName(r.name);
      })
      .catch(() => {
        // il nome del locale resta vuoto, la cucina funziona comunque
      });
  }, []);
  const kitchenTitle = restaurantName ? `Cucina · ${restaurantName}` : 'Cucina';
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [orders, setOrders] = useState<ConfirmedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pin, setPin] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [toast, setToast] = useState<{ tone: 'ok' | 'warn' | 'error'; text: string } | null>(null);
  const [now, setNow] = useState(Date.now());
  const knownIds = useRef<Set<string>>(new Set());
  const firstLoad = useRef(true);

  const showToast = useCallback((tone: 'ok' | 'warn' | 'error', text: string) => {
    setToast({ tone, text });
    window.setTimeout(() => setToast(null), 7000);
  }, []);

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch('/api/kitchen/session', { cache: 'no-store' });
      const data = (await res.json()) as SessionInfo;
      setSession(data);
    } catch {
      setSession({ authenticated: false, kitchenConfigured: false });
      setError('Impossibile contattare il server.');
    }
  }, []);

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/kitchen/orders', { cache: 'no-store' });
      if (res.status === 401) {
        setSession((prev) => (prev ? { ...prev, authenticated: false } : prev));
        return;
      }
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Errore di lettura ordini');
      }
      const data = (await res.json()) as ConfirmedOrder[];
      setOrders(data);
      setError('');

      const incoming = data.filter((order) => order.stage === 'confermato' && !knownIds.current.has(order.id));
      if (!firstLoad.current && incoming.length > 0) {
        beep();
        showToast('ok', `Nuovo ordine ${incoming.map((order) => order.id).join(', ')}`);
      }
      for (const order of data) knownIds.current.add(order.id);
      firstLoad.current = false;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore di lettura ordini');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (!session?.authenticated) return;
    void loadOrders();
    const poll = window.setInterval(() => void loadOrders(), POLL_MS);
    return () => window.clearInterval(poll);
  }, [session?.authenticated, loadOrders]);

  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, []);

  useEffect(() => {
    const open = orders.filter((order) => order.stage !== 'consegnato').length;
    document.title = open > 0 ? `(${open}) ${kitchenTitle}` : kitchenTitle;
    return () => {
      document.title = kitchenTitle;
    };
  }, [orders, kitchenTitle]);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    unlockAudio();
    setLoggingIn(true);
    setLoginError('');
    try {
      const res = await fetch('/api/kitchen/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setLoginError(data.error || 'PIN non valido.');
        return;
      }
      setPin('');
      await loadSession();
      await loadOrders();
    } catch {
      setLoginError('Connessione assente. Riprova.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/kitchen/logout', { method: 'POST' });
    setSession((prev) => (prev ? { ...prev, authenticated: false } : prev));
    setOrders([]);
    knownIds.current = new Set();
    firstLoad.current = true;
  };

  const advance = async (order: ConfirmedOrder, action: ActionDef) => {
    if (action.target === 'corriere') {
      const ok = window.confirm(
        `Confermi che ${orderTitle(order)} è stato consegnato al corriere?\n\n` +
          'Partirà subito il WhatsApp al cliente con l’orario di arrivo stimato.'
      );
      if (!ok) return;
    }
    if (action.target === 'consegnato') {
      const ok = window.confirm(`Confermi la consegna di ${orderTitle(order)} al cliente?`);
      if (!ok) return;
    }

    setBusyId(order.id);
    try {
      const res = await fetch(`/api/kitchen/orders/${encodeURIComponent(order.id)}/stage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: action.target }),
      });
      const data = (await res.json().catch(() => ({}))) as ConfirmedOrder & { error?: string };
      if (!res.ok) {
        showToast('error', data.error || 'Aggiornamento non riuscito.');
        return;
      }
      setOrders((prev) => prev.map((entry) => (entry.id === data.id ? data : entry)));
      if (action.target === 'corriere') {
        const receipt = data.whatsapp.filter((entry) => entry.kind === 'dispatch').at(-1);
        if (receipt?.status === 'sent' && receipt.provider === 'console') {
          showToast(
            'warn',
            `Ordine ${data.id} al corriere. Messaggio pronto (console): usa “WhatsApp manuale” per inviarlo davvero.`
          );
        } else if (receipt?.status === 'sent') {
          showToast('ok', `Ordine ${data.id} al corriere · WhatsApp inviato (ETA ${data.etaMinutes} min).`);
        } else {
          showToast(
            'warn',
            `Ordine ${data.id} al corriere, ma WhatsApp ${receipt?.status || 'non inviato'}. Usa “WhatsApp manuale”.`
          );
        }
      } else {
        showToast('ok', `${data.id} aggiornato a «${data.stage}».`);
      }
    } catch {
      showToast('error', 'Connessione assente: aggiornamento non salvato.');
    } finally {
      setBusyId('');
    }
  };

  const resendWhatsapp = async (order: ConfirmedOrder) => {
    setBusyId(order.id);
    try {
      const res = await fetch(`/api/kitchen/orders/${encodeURIComponent(order.id)}/whatsapp`, {
        method: 'POST',
      });
      const data = (await res.json().catch(() => ({}))) as {
        outcome?: { status: string; detail?: string };
        order?: ConfirmedOrder;
        error?: string;
      };
      if (!res.ok) {
        showToast('error', data.error || data.outcome?.detail || 'Invio WhatsApp non riuscito.');
        return;
      }
      if (data.order) {
        setOrders((prev) => prev.map((entry) => (entry.id === data.order?.id ? data.order : entry)));
      }
      showToast(data.outcome?.status === 'sent' ? 'ok' : 'warn', `WhatsApp ${data.outcome?.status || 'inviato'}.`);
    } catch {
      showToast('error', 'Connessione assente.');
    } finally {
      setBusyId('');
    }
  };

  const syncPayment = async (order: ConfirmedOrder) => {
    setBusyId(order.id);
    try {
      const res = await fetch(`/api/kitchen/orders/${encodeURIComponent(order.id)}/sync-payment`, {
        method: 'POST',
      });
      const data = (await res.json().catch(() => ({}))) as ConfirmedOrder & { error?: string };
      if (!res.ok) {
        showToast('error', data.error || 'Verifica pagamento non riuscita.');
        return;
      }
      setOrders((prev) => prev.map((entry) => (entry.id === data.id ? data : entry)));
      showToast(
        data.payment.state === 'paid' ? 'ok' : 'warn',
        data.payment.state === 'paid'
          ? `${data.id} pagato: la cucina può partire.`
          : `Pagamento ancora ${data.payment.state}.`
      );
    } catch {
      showToast('error', 'Connessione assente.');
    } finally {
      setBusyId('');
    }
  };

  const deleteOrder = async (order: ConfirmedOrder) => {
    if (!window.confirm(`Eliminare definitivamente ${orderTitle(order)}? Operazione da usare solo per ordini di test.`)) {
      return;
    }
    setBusyId(order.id);
    try {
      const res = await fetch(`/api/kitchen/orders/${encodeURIComponent(order.id)}`, { method: 'DELETE' });
      if (!res.ok) {
        showToast('error', 'Eliminazione non riuscita.');
        return;
      }
      setOrders((prev) => prev.filter((entry) => entry.id !== order.id));
      knownIds.current.delete(order.id);
      showToast('ok', `${order.id} eliminato.`);
    } finally {
      setBusyId('');
    }
  };

  const grouped = useMemo(() => {
    const map: Record<string, ConfirmedOrder[]> = {
      confermato: [],
      in_cucina: [],
      pronto: [],
      corriere: [],
      consegnato: [],
    };
    for (const order of orders) {
      (map[order.stage] ||= []).push(order);
    }
    for (const list of Object.values(map)) {
      list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }
    return map;
  }, [orders]);

  const deliveredToday = grouped.consegnato.filter((order) => sameDay(order.stageUpdatedAt || order.createdAt, now));
  const openCount = orders.filter((order) => order.stage !== 'consegnato').length;

  if (!session) {
    return (
      <div className="kitchen-shell">
        <div className="kitchen-login-card">
          <ChefHat width={30} height={30} aria-hidden="true" />
          <h1>{kitchenTitle}</h1>
          <p>Caricamento area cucina…</p>
        </div>
      </div>
    );
  }

  if (!session.kitchenConfigured) {
    return (
      <div className="kitchen-shell">
        <div className="kitchen-login-card">
          <AlertTriangle width={30} height={30} aria-hidden="true" />
          <h1>Area cucina non configurata</h1>
          <p>
            Imposta la variabile d’ambiente <code>KITCHEN_PIN</code> sul servizio Cloud Run e riavvia la revisione.
          </p>
        </div>
      </div>
    );
  }

  if (!session.authenticated) {
    return (
      <div className="kitchen-shell">
        <form className="kitchen-login-card" onSubmit={handleLogin}>
          <ChefHat width={34} height={34} aria-hidden="true" />
          <h1>{kitchenTitle}</h1>
          <p>Inserisci il PIN della cucina per vedere le comande.</p>
          <input
            className="input kitchen-pin-input"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            value={pin}
            onChange={(event) => setPin(event.target.value)}
            placeholder="PIN cucina"
            aria-label="PIN cucina"
            autoFocus
          />
          {loginError && <p className="field-help field-help--error">{loginError}</p>}
          <button type="submit" className="btn btn--primary" disabled={loggingIn || pin.length < 4}>
            <ChefHat width={17} height={17} aria-hidden="true" />
            <span>{loggingIn ? 'Verifica…' : 'Entra in cucina'}</span>
          </button>
        </form>
      </div>
    );
  }

  const whatsappOk = session.whatsapp?.configured === true && session.whatsapp.provider !== 'console';

  return (
    <div className="kitchen-shell">
      <header className="kitchen-topbar">
        <div className="kitchen-brand">
          <span className="kitchen-brand__icon">
            <ChefHat width={20} height={20} aria-hidden="true" />
          </span>
          <div>
            <strong>{kitchenTitle}</strong>
            <span>
              {openCount} comande aperte · {formatClock(new Date(now).toISOString())}
            </span>
          </div>
        </div>

        <div className="kitchen-topbar__actions">
          <span className={`kitchen-wa-badge ${whatsappOk ? 'is-ok' : 'is-warn'}`}>
            <MessageCircle width={14} height={14} aria-hidden="true" />
            WhatsApp: {session.whatsapp?.provider || 'n/d'}
            {session.whatsapp?.configured ? '' : ' · non configurato'}
          </span>
          <button type="button" className="btn btn--outline kitchen-icon-btn" onClick={() => void loadOrders()}>
            <RefreshCw width={16} height={16} aria-hidden="true" />
            <span>Aggiorna</span>
          </button>
          <button type="button" className="btn btn--outline kitchen-icon-btn" onClick={handleLogout}>
            <LogOut width={16} height={16} aria-hidden="true" />
            <span>Esci</span>
          </button>
        </div>
      </header>

      {toast && <div className={`kitchen-toast kitchen-toast--${toast.tone}`}>{toast.text}</div>}

      {error && (
        <div className="kitchen-banner kitchen-banner--error">
          <AlertTriangle width={16} height={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {!whatsappOk && (
        <div className="kitchen-banner kitchen-banner--warn">
          <Bell width={16} height={16} aria-hidden="true" />
          <span>
            Invio WhatsApp reale non configurato ({session.whatsapp?.provider || 'n/d'}): i messaggi vengono solo
            registrati nei log. Imposta WHATSAPP_PROVIDER/TOKEN per l’invio automatico; nel frattempo usa il link
            «WhatsApp manuale» sulla comanda.
          </span>
        </div>
      )}

      {loading ? (
        <div className="kitchen-empty">Caricamento comande…</div>
      ) : (
        <div className="kitchen-board">
          {COLUMNS.map((column) => (
            <section key={column.stage} className={`kitchen-column kitchen-column--${column.stage}`}>
              <header className="kitchen-column__head">
                <h2>{column.title}</h2>
                <span>{grouped[column.stage].length}</span>
              </header>
              <p className="kitchen-column__hint">{column.hint}</p>

              <div className="kitchen-column__list">
                {grouped[column.stage].length === 0 && <div className="kitchen-empty">Nessuna comanda</div>}
                {grouped[column.stage].map((order) => {
                  const action = NEXT_ACTION[order.stage];
                  const elapsed = minutesSince(order.createdAt, now);
                  const paymentPending = order.payment.method === 'carta' && order.payment.state !== 'paid';
                  const dispatchReceipt = order.whatsapp.filter((entry) => entry.kind === 'dispatch').at(-1);
                  const waLink = order.dispatchMessage
                    ? `https://wa.me/${order.customer.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                        order.dispatchMessage
                      )}`
                    : '';
                  return (
                    <article
                      key={order.id}
                      className={`kitchen-card ${elapsed >= 20 && order.stage !== 'consegnato' ? 'is-late' : ''}`}
                    >
                      <header className="kitchen-card__head">
                        <div>
                          <strong>{order.id}</strong>
                          <span className="kitchen-card__age">
                            <Clock width={13} height={13} aria-hidden="true" /> {elapsed} min
                          </span>
                        </div>
                        <span className="kitchen-card__total">{formatEuro(order.total)}</span>
                      </header>

                      <div className="kitchen-card__customer">
                        <div>
                          <strong>{order.customer.name}</strong>
                          <a href={`tel:${order.customer.phone}`} className="kitchen-phone">
                            <Phone width={13} height={13} aria-hidden="true" />
                            {order.customer.phone}
                          </a>
                        </div>
                        <div className="kitchen-address">
                          <MapPin width={13} height={13} aria-hidden="true" />
                          <span>
                            {order.customer.streetAddress} · {order.customer.zone} · {order.customer.doorbell}
                          </span>
                        </div>
                      </div>

                      <ul className="kitchen-items">
                        {order.items.map((item) => (
                          <li key={item.lineId}>
                            <span className="kitchen-items__qty">{item.quantity}×</span>
                            <span>
                              <strong>{item.name}</strong>
                              {(item.selectedChoices.length > 0 || item.kitchenNote) && (
                                <em>
                                  {item.selectedChoices.join(' · ')}
                                  {item.selectedChoices.length > 0 && item.kitchenNote ? ' — ' : ''}
                                  {item.kitchenNote ? `Nota: ${item.kitchenNote}` : ''}
                                </em>
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="kitchen-meta">
                        <span
                          className={
                            order.payment.method === 'carta'
                              ? order.payment.state === 'paid'
                                ? 'kitchen-pay is-paid'
                                : 'kitchen-pay is-pending'
                              : undefined
                          }
                        >
                          {order.payment.statusLabel}
                        </span>
                        <span>{order.customer.deliverySlot}</span>
                      </div>

                      {order.stage === 'corriere' && (
                        <div className="kitchen-eta">
                          <Clock width={14} height={14} aria-hidden="true" />
                          <span>
                            Arrivo {order.etaAt ? formatClock(order.etaAt) : '—'} · {order.etaMinutes ?? '—'} min
                          </span>
                          {dispatchReceipt && (
                            <em className={`kitchen-wa-result is-${dispatchReceipt.status}`}>
                              WhatsApp {dispatchReceipt.status}
                            </em>
                          )}
                        </div>
                      )}

                      <footer className="kitchen-card__actions">
                        {action && (
                          <button
                            type="button"
                            className={`btn btn--${action.tone} kitchen-action`}
                            disabled={busyId === order.id || paymentPending}
                            onClick={() => void advance(order, action)}
                          >
                            {action.target === 'corriere' ? (
                              <Bike width={16} height={16} aria-hidden="true" />
                            ) : action.target === 'consegnato' ? (
                              <Check width={16} height={16} aria-hidden="true" />
                            ) : (
                              <UtensilsCrossed width={16} height={16} aria-hidden="true" />
                            )}
                            <span>{paymentPending ? 'In attesa di pagamento' : action.label}</span>
                          </button>
                        )}

                        {paymentPending && order.payment.checkoutSessionId && (
                          <button
                            type="button"
                            className="btn btn--outline kitchen-small-btn"
                            disabled={busyId === order.id}
                            onClick={() => void syncPayment(order)}
                          >
                            <CreditCard width={14} height={14} aria-hidden="true" />
                            <span>Verifica pagamento</span>
                          </button>
                        )}

                        {paymentPending && (
                          <button
                            type="button"
                            className="btn btn--outline kitchen-small-btn"
                            disabled={busyId === order.id}
                            onClick={() => void deleteOrder(order)}
                          >
                            <Trash2 width={14} height={14} aria-hidden="true" />
                            <span>Elimina</span>
                          </button>
                        )}

                        {(order.stage === 'corriere' || order.stage === 'consegnato') && (
                          <>
                            <button
                              type="button"
                              className="btn btn--outline kitchen-small-btn"
                              disabled={busyId === order.id}
                              onClick={() => void resendWhatsapp(order)}
                            >
                              <Send width={14} height={14} aria-hidden="true" />
                              <span>Rinvia WhatsApp</span>
                            </button>
                            {waLink && (
                              <a
                                className="btn btn--outline kitchen-small-btn"
                                href={waLink}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <MessageCircle width={14} height={14} aria-hidden="true" />
                                <span>WhatsApp manuale</span>
                              </a>
                            )}
                          </>
                        )}
                      </footer>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <section className="kitchen-delivered">
        <header>
          <h2>
            <Check width={16} height={16} aria-hidden="true" /> Consegnati oggi ({deliveredToday.length})
          </h2>
        </header>
        {deliveredToday.length === 0 ? (
          <p className="kitchen-empty">Ancora nessuna consegna completata oggi.</p>
        ) : (
          <ul>
            {deliveredToday.map((order) => (
              <li key={order.id}>
                <span>
                  <strong>{order.id}</strong> · {order.customer.name} · {formatEuro(order.total)} ·{' '}
                  {order.stageUpdatedAt ? formatClock(order.stageUpdatedAt) : ''}
                </span>
                <button
                  type="button"
                  className="kitchen-delete-btn"
                  title="Elimina ordine di test"
                  onClick={() => void deleteOrder(order)}
                >
                  <Trash2 width={14} height={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
