import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Bike,
  Clock,
  Flame,
  MapPin,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { ConfirmedOrder, MenuItem, RestaurantConfig, TrayItem } from './types';
import { MenuBoard } from './components/MenuBoard';
import { TrayAndCheckout } from './components/TrayAndCheckout';
import { CourierConfirmation } from './components/CourierConfirmation';
import { KitchenBoard } from './components/KitchenBoard';
import { formatEuro } from './utils/format';
import { applyBranding, fetchRestaurant } from './branding';

const METRIC_ICONS = { clock: Clock, truck: Truck, flame: Flame, star: Star };

function readUrlState() {
  const params = new URLSearchParams(window.location.search);
  return {
    view: params.get('view') === 'ordine' ? ('ordine' as const) : ('menu' as const),
    cat: params.get('cat') || 'tutte',
    q: params.get('q') || '',
    orderId: params.get('id') || '',
    orderToken: params.get('t') || '',
    slug: params.get('locale') || '',
  };
}

function writeUrlState(next: {
  view: 'menu' | 'ordine';
  cat: string;
  q: string;
  orderId: string;
  orderToken: string;
  slug: string;
}) {
  const params = new URLSearchParams();
  if (next.slug) params.set('locale', next.slug);
  if (next.view === 'ordine') {
    params.set('view', 'ordine');
    if (next.orderId) params.set('id', next.orderId);
    if (next.orderToken) params.set('t', next.orderToken);
  } else {
    if (next.cat && next.cat !== 'tutte') params.set('cat', next.cat);
    if (next.q.trim()) params.set('q', next.q.trim());
  }
  const qs = params.toString();
  const target = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  window.history.replaceState(null, '', target);
}

export function App() {
  const isKitchen = window.location.pathname.replace(/\/+$/, '') === '/cucina';
  return isKitchen ? <KitchenBoard /> : <MenuApp />;
}

function MenuApp() {
  const initial = readUrlState();
  const [view, setView] = useState<'menu' | 'ordine'>(initial.view);
  const [activeCategory, setActiveCategory] = useState<string>(initial.cat);
  const [searchQuery, setSearchQuery] = useState<string>(initial.q);
  const [activeOrderId, setActiveOrderId] = useState<string>(initial.orderId);
  const [activeOrderToken, setActiveOrderToken] = useState<string>(initial.orderToken);
  const [restaurantSlug] = useState<string>(initial.slug);

  const [restaurant, setRestaurant] = useState<RestaurantConfig | null>(null);
  const [menuState, setMenuState] = useState<'loading' | 'error' | 'full'>('loading');
  const [menuError, setMenuError] = useState<string>('');

  const [trayItems, setTrayItems] = useState<TrayItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(`vassoio-${initial.slug || 'default'}`);
      if (!saved) return [];
      return (JSON.parse(saved) as TrayItem[]).map((item) => ({
        ...item,
        selectedOptionIds: Array.isArray(item.selectedOptionIds) ? item.selectedOptionIds : [],
      }));
    } catch {
      return [];
    }
  });

  const [undoSnapshot, setUndoSnapshot] = useState<{ label: string; items: TrayItem[] } | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [orderLoading, setOrderLoading] = useState<boolean>(false);
  const [orderError, setOrderError] = useState<string>('');
  const [cardEnabled, setCardEnabled] = useState(false);

  useEffect(() => {
    fetch('/api/payments/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { card?: boolean } | null) => {
        if (data?.card) setCardEnabled(true);
      })
      .catch(() => {
        // pagamento con carta non disponibile: restano contanti/POS
      });
  }, []);

  useEffect(() => {
    writeUrlState({
      view,
      cat: activeCategory,
      q: searchQuery,
      orderId: activeOrderId,
      orderToken: activeOrderToken,
      slug: restaurantSlug,
    });
  }, [view, activeCategory, searchQuery, activeOrderId, activeOrderToken, restaurantSlug]);

  useEffect(() => {
    try {
      window.localStorage.setItem(`vassoio-${restaurantSlug || 'default'}`, JSON.stringify(trayItems));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [trayItems]);

  const loadRestaurant = useCallback(async () => {
    setMenuState('loading');
    setMenuError('');
    try {
      const data = await fetchRestaurant(restaurantSlug);
      applyBranding(data);
      setRestaurant(data);
      setMenuState('full');
    } catch {
      setMenuError('Impossibile leggere il listino di cucina. Riprova col pulsante qui sotto.');
      setMenuState('error');
    }
  }, [restaurantSlug]);

  useEffect(() => {
    void loadRestaurant();
  }, [loadRestaurant]);

  const loadOrderById = useCallback(
    async (id: string, silent = false) => {
      if (!id) return;
      if (!silent) {
        setOrderLoading(true);
        setOrderError('');
      }
      try {
        const query = activeOrderToken ? `?t=${encodeURIComponent(activeOrderToken)}` : '';
        const res = await fetch(`/api/orders/${encodeURIComponent(id)}${query}`);
        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(errBody.error || 'Ordine non trovato');
        }
        const data = (await res.json()) as ConfirmedOrder;
        setConfirmedOrder(data);
        setOrderError('');
      } catch (err) {
        if (!silent) {
          setOrderError(err instanceof Error ? err.message : 'Errore nel caricamento della comanda.');
        }
      } finally {
        if (!silent) setOrderLoading(false);
      }
    },
    [activeOrderToken]
  );

  useEffect(() => {
    if (view === 'ordine' && activeOrderId && (!confirmedOrder || confirmedOrder.id !== activeOrderId)) {
      void loadOrderById(activeOrderId);
    }
  }, [view, activeOrderId, confirmedOrder, loadOrderById]);

  useEffect(() => {
    if (view !== 'ordine' || !activeOrderId || confirmedOrder?.stage === 'consegnato') return;
    const interval = window.setInterval(() => {
      void loadOrderById(activeOrderId, true);
    }, 12000);
    return () => window.clearInterval(interval);
  }, [view, activeOrderId, confirmedOrder?.stage, loadOrderById]);

  const triggerUndoBanner = (label: string, snapshot: TrayItem[]) => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setUndoSnapshot({ label, items: snapshot });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoSnapshot(null);
    }, 7000);
  };

  const handleRestoreUndo = () => {
    if (!undoSnapshot) return;
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setTrayItems(undoSnapshot.items);
    setUndoSnapshot(null);
  };

  const handleAddToTray = (
    item: MenuItem,
    selectedChoices: string[],
    selectedOptionIds: string[],
    extraPrice: number,
    kitchenNote: string
  ) => {
    const unitPrice = Number((item.price + extraPrice).toFixed(2));
    const signatureKey = `${item.id}::${selectedOptionIds.join('|')}::${kitchenNote}`;

    setTrayItems((prev) => {
      const existingIdx = prev.findIndex(
        (line) => `${line.itemId}::${line.selectedOptionIds.join('|')}::${line.kitchenNote}` === signatureKey
      );
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + 1,
        };
        return updated;
      }
      return [
        ...prev,
        {
          lineId: `${item.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          itemId: item.id,
          name: item.name,
          unitPrice,
          quantity: 1,
          selectedChoices,
          selectedOptionIds,
          kitchenNote,
        },
      ];
    });
  };

  const handleUpdateQty = (lineId: string, delta: number) => {
    setTrayItems((prev) => {
      const target = prev.find((l) => l.lineId === lineId);
      if (!target) return prev;
      const nextQty = target.quantity + delta;
      if (nextQty <= 0) {
        triggerUndoBanner(`Rimosso «${target.name}»`, prev);
        return prev.filter((l) => l.lineId !== lineId);
      }
      return prev.map((l) => (l.lineId === lineId ? { ...l, quantity: nextQty } : l));
    });
  };

  const handleClearTray = () => {
    if (trayItems.length === 0) return;
    triggerUndoBanner('Vassoio svuotato', trayItems);
    setTrayItems([]);
  };

  const handleOrderConfirmed = (order: ConfirmedOrder) => {
    setConfirmedOrder(order);
    setActiveOrderId(order.id);
    setActiveOrderToken(order.trackingToken || '');
    setTrayItems([]);
    setUndoSnapshot(null);
    setView('ordine');
    window.scrollTo({ top: 0 });
  };

  const trayCount = trayItems.reduce((acc, i) => acc + i.quantity, 0);
  const hero = restaurant?.branding.hero;
  const trayTotal = trayItems.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenuto-principale">
        Vai al contenuto principale
      </a>

      <header className="topbar">
        <div className="container topbar__inner">
          <div className="brand-group">
            <a
              href="./"
              className="brand-link"
              onClick={(e) => {
                e.preventDefault();
                setView('menu');
              }}
            >
              <span className="brand-emblem" aria-hidden="true">
                <UtensilsCrossed width={20} height={20} />
              </span>
              <span>
                <span className="brand-text__name">{restaurant?.name || ' '}</span>
                <span className="brand-text__meta">
                  <MapPin width={12} height={12} aria-hidden="true" />
                  <span>{restaurant?.branding.shortLocation}</span>
                </span>
              </span>
            </a>
          </div>

          <nav className="nav-pills" aria-label="Navigazione principale">
            <button
              type="button"
              className="nav-pill"
              aria-current={view === 'menu' ? 'page' : undefined}
              onClick={() => setView('menu')}
            >
              <ShoppingBag width={16} height={16} aria-hidden="true" />
              <span>Menù e vassoio</span>
              {trayCount > 0 && <span className="nav-pill__badge">{trayCount}</span>}
            </button>

            {activeOrderId && (
              <button
                type="button"
                className="nav-pill"
                aria-current={view === 'ordine' ? 'page' : undefined}
                onClick={() => setView('ordine')}
              >
                <Bike width={16} height={16} aria-hidden="true" />
                <span>Corriere · {activeOrderId}</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {view === 'menu' && hero && (
        <>
          <section className="hero-band" aria-label={`Presentazione ${restaurant?.name}`}>
            <div className="container hero-grid">
              <div className="hero-copy">
                <div className="hero-status">
                  <span className="hero-status__dot" aria-hidden="true" />
                  <span>{hero.status}</span>
                </div>

                <h1>{hero.title}</h1>
                <p className="hero-copy__lead">{hero.lead}</p>

                <div className="hero-metrics">
                  {hero.metrics.map((m) => {
                    const Icon = METRIC_ICONS[m.icon];
                    return (
                      <div key={m.label} className="hero-metric">
                        <div className="hero-metric__label">
                          <Icon width={14} height={14} aria-hidden="true" />
                          <span>{m.label}</span>
                        </div>
                        <div className="hero-metric__value">{m.value}</div>
                        <div className="hero-metric__sub">{m.sub}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="hero-actions">
                  <a href="#menu-catalogo" className="hero-cta">
                    <span>{hero.primaryCta}</span>
                    <ArrowDown width={17} height={17} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    className="hero-secondary-link"
                    onClick={() => {
                      setActiveCategory(hero.secondaryCta.categoryId);
                      document.getElementById('menu-catalogo')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    <Sparkles width={16} height={16} aria-hidden="true" />
                    <span>{hero.secondaryCta.label}</span>
                  </button>
                </div>
              </div>

              <div className="hero-ShowcaseFrame">
                <img src={hero.image} alt={hero.imageAlt} width={1280} height={800} fetchPriority="high" />
                <div className="hero-photo-caption">
                  <div>
                    <strong>{hero.captionTitle}</strong>
                    <span>{hero.captionSub}</span>
                  </div>
                  <span className="hero-badge-gold">{hero.badge}</span>
                </div>
              </div>
            </div>
          </section>

          <div id="menu-toolbar" className="filter-dock">
            <div className="container filter-dock__inner">
              <div className="cat-pills" role="group" aria-label="Categorie del menù">
                <button
                  type="button"
                  className="cat-pill"
                  aria-pressed={activeCategory === 'tutte'}
                  onClick={() => setActiveCategory('tutte')}
                >
                  <span>Tutti i piatti</span>
                  {restaurant && <span className="cat-pill__count">{restaurant.items.length}</span>}
                </button>
                {restaurant?.categories.map((cat) => {
                  const count = restaurant.items.filter((i) => i.categoryId === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className="cat-pill"
                      aria-pressed={activeCategory === cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                    >
                      <span>{cat.name}</span>
                      <span className="cat-pill__count">{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="search-box">
                <Search width={17} height={17} className="search-box__icon" aria-hidden="true" />
                <input
                  id="menu-search"
                  type="search"
                  className="search-box__input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={restaurant?.branding.searchPlaceholder ?? 'Cerca un piatto…'}
                  aria-label="Cerca un piatto o ingrediente"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-box__clear"
                    aria-label="Cancella ricerca"
                    onClick={() => setSearchQuery('')}
                  >
                    <X width={14} height={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      <main id="contenuto-principale" className="workspace">
        <div className="container">
          {view === 'menu' ? (
            <div className="workspace-grid">
              <MenuBoard
                restaurant={restaurant}
                dataState={menuState}
                errorMessage={menuError}
                onRetry={() => void loadRestaurant()}
                activeCategory={activeCategory}
                onSelectCategory={(cat) => setActiveCategory(cat)}
                searchQuery={searchQuery}
                onSearchChange={(q) => setSearchQuery(q)}
                trayItems={trayItems}
                onAddToTray={handleAddToTray}
              />

              <TrayAndCheckout
                restaurant={restaurant}
                trayItems={trayItems}
                cardEnabled={cardEnabled}
                undoSnapshot={undoSnapshot}
                onRestoreUndo={handleRestoreUndo}
                onUpdateQty={handleUpdateQty}
                onClearTray={handleClearTray}
                onFocusMenuCategory={(cat) => {
                  setActiveCategory(cat);
                  document.getElementById('menu-catalogo')?.scrollIntoView({ behavior: 'smooth' });
                }}
                onOrderConfirmed={handleOrderConfirmed}
              />
            </div>
          ) : (
            <CourierConfirmation
              restaurant={restaurant}
              order={confirmedOrder}
              trackingToken={activeOrderToken}
              loading={orderLoading}
              errorMessage={orderError}
              onRetry={() => void loadOrderById(activeOrderId)}
              onStartNewOrder={() => {
                setView('menu');
                window.scrollTo({ top: 0 });
              }}
            />
          )}
        </div>
      </main>

      {view === 'menu' && trayCount > 0 && (
        <div className="mobile-tray-bar">
          <div>
            <strong style={{ display: 'block', fontSize: '0.92rem' }}>
              <span className="figure-num">{trayCount}</span> piatti nel vassoio
            </strong>
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-on-dark-muted)' }}>
              Subtotale <span className="figure-num">{formatEuro(trayTotal)}</span>
            </span>
          </div>
          <a href="#vassoio-comanda" className="mobile-tray-cta">
            <span>Vai al vassoio</span>
          </a>
        </div>
      )}

      <footer className="app-footer">
        <div className="container app-footer__inner">
          <div>
            <strong>{restaurant?.branding.footer.title}</strong>
            <div style={{ marginTop: '4px' }}>{restaurant?.branding.footer.line}</div>
          </div>
          <div>
            Piattaforma web modulare di ordinazione diretta ·{' '}
            <a href={restaurantSlug ? `/cucina?locale=${restaurantSlug}` : '/cucina'}>Area cucina</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
