import { useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  Send,
  ShoppingBag,
  Smartphone,
  Trash2,
  Truck,
} from 'lucide-react';
import type { ConfirmedOrder, OrderCreatePayload, PaymentMethod, RestaurantConfig, TrayItem } from '../types';
import { formatEuro } from '../utils/format';

interface UndoSnapshot {
  label: string;
  items: TrayItem[];
}

interface TrayAndCheckoutProps {
  restaurant: RestaurantConfig | null;
  trayItems: TrayItem[];
  cardEnabled: boolean;
  undoSnapshot: UndoSnapshot | null;
  onRestoreUndo: () => void;
  onUpdateQty: (lineId: string, delta: number) => void;
  onClearTray: () => void;
  onFocusMenuCategory: (catId: string) => void;
  onOrderConfirmed: (order: ConfirmedOrder) => void;
}

interface FieldErrors {
  customerName?: string;
  streetAddress?: string;
  phone?: string;
}

export function TrayAndCheckout({
  restaurant,
  trayItems,
  cardEnabled,
  undoSnapshot,
  onRestoreUndo,
  onUpdateQty,
  onClearTray,
  onFocusMenuCategory,
  onOrderConfirmed,
}: TrayAndCheckoutProps) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [doorbell, setDoorbell] = useState('');
  const [zone, setZone] = useState('');
  const [phone, setPhone] = useState('');
  const asapSlot = restaurant
    ? `Subito (${restaurant.prepWindowMinutes[0]}/${restaurant.prepWindowMinutes[1]} min)`
    : 'Subito';
  const [deliverySlotChoice, setDeliverySlot] = useState('');
  const deliverySlot = deliverySlotChoice || asapSlot;
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('contanti');
  const [cashNote, setCashNote] = useState('');

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const nameRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const totalUnits = trayItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(
    trayItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)
  );
  const minOrder = restaurant?.minOrder ?? 9.0;
  const freeThreshold = restaurant?.freeDeliveryThreshold ?? 22.0;
  const baseFee = restaurant?.deliveryFee ?? 2.0;
  const deliveryFee = subtotal === 0 ? 0 : subtotal >= freeThreshold ? 0 : baseFee;
  const grandTotal = Number((subtotal + deliveryFee).toFixed(2));
  const belowMinimum = subtotal > 0 && subtotal < minOrder;
  const freeShippingProgress = Math.min(100, Math.round((subtotal / freeThreshold) * 100));

  const validateFields = (vals?: {
    customerName?: string;
    streetAddress?: string;
    phone?: string;
    paymentMethod?: PaymentMethod;
  }): FieldErrors => {
    const vName = vals?.customerName ?? customerName;
    const vAddr = vals?.streetAddress ?? streetAddress;
    const vPhone = vals?.phone ?? phone;

    const next: FieldErrors = {};
    if (vName.trim().length < 2) {
      next.customerName = 'Inserisci nome e cognome sul citofono.';
    }
    if (vAddr.trim().length < 5) {
      next.streetAddress = 'Indica via e numero civico completi a Torino.';
    }
    const cleanPhone = vPhone.replace(/[\s().-]+/g, '');
    if (!/^(\+?39)?3\d{8,10}$|^\+?\d{8,14}$/.test(cleanPhone)) {
      next.phone = 'Inserisci un cellulare valido per il corriere.';
    }
    return next;
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateFields());
  };

  const focusFirstInvalid = (errs: FieldErrors) => {
    if (errs.customerName) nameRef.current?.focus();
    else if (errs.streetAddress) addressRef.current?.focus();
    else if (errs.phone) phoneRef.current?.focus();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    setTouched({
      customerName: true,
      streetAddress: true,
      phone: true,
    });

    const validation = validateFields();
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      focusFirstInvalid(validation);
      return;
    }

    setSubmitting(true);
    try {
      const payload: OrderCreatePayload = {
        restaurantSlug: restaurant?.slug || '',
        customerName: customerName.trim(),
        streetAddress: streetAddress.trim(),
        doorbell: doorbell.trim(),
        zone: zone || restaurant?.deliveryZones[0] || '',
        phone: phone.trim(),
        deliverySlot,
        paymentMethod,
        cashNote: paymentMethod === 'contanti' ? cashNote.trim() : undefined,
        items: trayItems.map((line) => ({
          itemId: line.itemId,
          quantity: line.quantity,
          selectedOptionIds: line.selectedOptionIds,
          kitchenNote: line.kitchenNote,
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as ConfirmedOrder & { error?: string; checkoutUrl?: string };
      if (!res.ok) {
        setSubmitError(data.error || 'Impossibile completare l’ordine. Riprova.');
        setSubmitting(false);
        return;
      }

      setSubmitting(false);
      setCheckoutOpen(false);
      onOrderConfirmed(data);
      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
      }
    } catch {
      setSubmitError('Connessione assente col servizio ordini. Riprova tra poco.');
      setSubmitting(false);
    }
  };

  return (
    <aside
      id="vassoio-comanda"
      className={`tray-sidebar ${checkoutOpen ? 'tray-sidebar--expanded' : ''}`}
      aria-labelledby="vassoio-heading"
    >
      <div className="tray-card">
        <div className="tray-card__header">
          <div className="tray-card__title-wrap">
            <ShoppingBag width={20} height={20} aria-hidden="true" />
            <h2 id="vassoio-heading">Il tuo vassoio</h2>
            <span className="tray-count-pill">{totalUnits}</span>
          </div>

          {trayItems.length > 0 && (
            <button type="button" className="tray-clear-btn" onClick={onClearTray}>
              <Trash2 width={13} height={13} aria-hidden="true" />
              <span>Svuota</span>
            </button>
          )}
        </div>

        <div className="tray-card__content">
          {undoSnapshot && (
            <div className="undo-banner" role="status" aria-live="polite">
              <span>{undoSnapshot.label}</span>
              <button type="button" className="btn btn--outline" onClick={onRestoreUndo} style={{ minHeight: '32px', padding: '0 12px' }}>
                <RotateCcw width={14} height={14} aria-hidden="true" />
                <span>Annulla</span>
              </button>
            </div>
          )}

          {trayItems.length === 0 ? (
            <div className="tray-empty">
              <div className="tray-empty__icon">
                <ShoppingBag width={26} height={26} aria-hidden="true" />
              </div>
              <h3>{restaurant?.branding.emptyTray.title}</h3>
              <p>{restaurant?.branding.emptyTray.text}</p>
              <button
                type="button"
                className="btn btn--soft"
                onClick={() => onFocusMenuCategory(restaurant?.branding.emptyTray.categoryId ?? 'tutte')}
              >
                {restaurant?.branding.emptyTray.cta}
              </button>
            </div>
          ) : (
            <>
              <div className={`free-shipping-box ${subtotal >= freeThreshold ? 'free-shipping-box--unlocked' : ''}`}>
                <div className="free-shipping-box__text">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    {subtotal >= freeThreshold ? (
                      <CheckCircle2 width={16} height={16} aria-hidden="true" />
                    ) : (
                      <Truck width={16} height={16} aria-hidden="true" />
                    )}
                    {subtotal >= freeThreshold
                      ? 'Consegna gratuita sbloccata!'
                      : `Aggiungi ${formatEuro(freeThreshold - subtotal)} per la consegna gratis`}
                  </span>
                  <span className="figure-num">{freeShippingProgress}%</span>
                </div>
                <div className="free-shipping-bar" aria-hidden="true">
                  <div className="free-shipping-bar__fill" style={{ width: `${freeShippingProgress}%` }} />
                </div>
              </div>

              <ul className="tray-list" aria-label="Piatti nel vassoio">
                {trayItems.map((line) => (
                  <li key={line.lineId} className="tray-item">
                    <div className="tray-item__top">
                      <span className="tray-item__name">{line.name}</span>
                      <span className="tray-item__price">{formatEuro(line.unitPrice * line.quantity)}</span>
                    </div>

                    {(line.selectedChoices.length > 0 || line.kitchenNote) && (
                      <p className="tray-item__choices">
                        {line.selectedChoices.join(' · ')}
                        {line.selectedChoices.length > 0 && line.kitchenNote ? ' — ' : ''}
                        {line.kitchenNote ? `Nota: ${line.kitchenNote}` : ''}
                      </p>
                    )}

                    <div className="tray-item__controls">
                      <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                        {formatEuro(line.unitPrice)} cad.
                      </span>

                      <div className="stepper" role="group" aria-label={`Quantità ${line.name}`}>
                        <button
                          type="button"
                          className="stepper__btn"
                          aria-label={`Riduci ${line.name}`}
                          onClick={() => onUpdateQty(line.lineId, -1)}
                        >
                          <Minus width={14} height={14} aria-hidden="true" />
                        </button>
                        <span className="stepper__qty">{line.quantity}</span>
                        <button
                          type="button"
                          className="stepper__btn"
                          aria-label={`Aumenta ${line.name}`}
                          onClick={() => onUpdateQty(line.lineId, 1)}
                        >
                          <Plus width={14} height={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="totals-box">
                <div className="totals-row">
                  <span>Subtotale piatti</span>
                  <span className="figure-num">{formatEuro(subtotal)}</span>
                </div>
                <div className={`totals-row ${deliveryFee === 0 ? 'totals-row--free' : ''}`}>
                  <span>Consegna corriere</span>
                  <span className="figure-num">{deliveryFee === 0 ? 'Gratuita' : formatEuro(deliveryFee)}</span>
                </div>
                <div className="totals-row totals-row--grand">
                  <span>Totale ordine</span>
                  <span className="figure-num">{formatEuro(grandTotal)}</span>
                </div>
              </div>

              {belowMinimum && (
                <div className="min-order-notice" role="status">
                  Mancano <span className="figure-num">{formatEuro(minOrder - subtotal)}</span> per l’ordine minimo di{' '}
                  <span className="figure-num">{formatEuro(minOrder)}</span>.
                </div>
              )}

              {!checkoutOpen ? (
                <div style={{ marginTop: '16px' }}>
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={belowMinimum}
                    aria-disabled={belowMinimum}
                    onClick={() => setCheckoutOpen(true)}
                  >
                    <CreditCard width={18} height={18} aria-hidden="true" />
                    <span>Procedi al pagamento · {formatEuro(grandTotal)}</span>
                  </button>
                </div>
              ) : (
                <form className="checkout-section" onSubmit={handleSubmit} noValidate>
                  <h3>Indirizzo di consegna e pagamento</h3>

                  {submitError && (
                    <div className="alert-banner" role="alert">
                      <AlertCircle width={18} height={18} aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="field-group">
                    <label className="field-label" htmlFor="cust-name">
                      Nome e cognome sul citofono *
                    </label>
                    <input
                      ref={nameRef}
                      id="cust-name"
                      name="customerName"
                      type="text"
                      autoComplete="name"
                      required
                      aria-invalid={Boolean(touched.customerName && errors.customerName)}
                      className="input"
                      value={customerName}
                      onBlur={() => handleBlur('customerName')}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomerName(val);
                        if (touched.customerName) setErrors(validateFields({ customerName: val }));
                      }}
                      placeholder="Marco Ferrero"
                    />
                    {touched.customerName && errors.customerName && (
                      <p className="field-help field-help--error">{errors.customerName}</p>
                    )}
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor="cust-address">
                      Indirizzo e numero civico (Torino) *
                    </label>
                    <input
                      ref={addressRef}
                      id="cust-address"
                      name="streetAddress"
                      type="text"
                      autoComplete="street-address"
                      required
                      aria-invalid={Boolean(touched.streetAddress && errors.streetAddress)}
                      className="input"
                      value={streetAddress}
                      onBlur={() => handleBlur('streetAddress')}
                      onChange={(e) => {
                        const val = e.target.value;
                        setStreetAddress(val);
                        if (touched.streetAddress) setErrors(validateFields({ streetAddress: val }));
                      }}
                      placeholder="Corso Monte Grappa 84"
                    />
                    {touched.streetAddress && errors.streetAddress && (
                      <p className="field-help field-help--error">{errors.streetAddress}</p>
                    )}
                  </div>

                  <div className="form-grid-2">
                    <div className="field-group">
                      <label className="field-label" htmlFor="cust-doorbell">
                        Scala / Interno
                      </label>
                      <input
                        id="cust-doorbell"
                        name="doorbell"
                        type="text"
                        className="input"
                        value={doorbell}
                        onChange={(e) => setDoorbell(e.target.value)}
                        placeholder="Scala A, int. 6"
                      />
                    </div>

                    <div className="field-group">
                      <label className="field-label" htmlFor="cust-zone">
                        Zona
                      </label>
                      <select
                        id="cust-zone"
                        name="zone"
                        className="select"
                        value={zone || restaurant?.deliveryZones[0] || ''}
                        onChange={(e) => setZone(e.target.value)}
                      >
                        {(restaurant?.deliveryZones || []).map((z) => (
                          <option key={z} value={z}>
                            {z}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="field-group">
                      <label className="field-label" htmlFor="cust-phone">
                        Cellulare *
                      </label>
                      <input
                        ref={phoneRef}
                        id="cust-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        aria-invalid={Boolean(touched.phone && errors.phone)}
                        className="input"
                        value={phone}
                        onBlur={() => handleBlur('phone')}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPhone(val);
                          if (touched.phone) setErrors(validateFields({ phone: val }));
                        }}
                        placeholder="347 812 9045"
                      />
                      {touched.phone && errors.phone && (
                        <p className="field-help field-help--error">{errors.phone}</p>
                      )}
                    </div>

                    <div className="field-group">
                      <label className="field-label" htmlFor="cust-slot">
                        Orario consegna
                      </label>
                      <select
                        id="cust-slot"
                        name="deliverySlot"
                        className="select"
                        value={deliverySlot}
                        onChange={(e) => setDeliverySlot(e.target.value)}
                      >
                        <option value={asapSlot}>{asapSlot}</option>
                        <option value="Entro 45 min">Entro 45 min</option>
                        <option value="20:15 / 20:30">20:15 / 20:30</option>
                        <option value="21:00 / 21:15">21:00 / 21:15</option>
                      </select>
                    </div>
                  </div>

                  <fieldset className="option-fieldset" style={{ marginTop: '4px' }}>
                    <legend className="option-legend">Pagamento</legend>
                    <div className="pay-grid">
                      {cardEnabled && (
                        <div className="choice-pill">
                          <input
                            id="pay-carta"
                            type="radio"
                            name="paymentMethod"
                            checked={paymentMethod === 'carta'}
                            onChange={() => setPaymentMethod('carta')}
                          />
                          <label htmlFor="pay-carta" style={{ justifyContent: 'center' }}>
                            <CreditCard width={16} height={16} aria-hidden="true" />
                            <span>Carta</span>
                          </label>
                        </div>
                      )}
                      <div className="choice-pill">
                        <input
                          id="pay-contanti"
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'contanti'}
                          onChange={() => setPaymentMethod('contanti')}
                        />
                        <label htmlFor="pay-contanti" style={{ justifyContent: 'center' }}>
                          <Banknote width={16} height={16} aria-hidden="true" />
                          <span>Contanti</span>
                        </label>
                      </div>
                      <div className="choice-pill">
                        <input
                          id="pay-pos"
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'pos'}
                          onChange={() => setPaymentMethod('pos')}
                        />
                        <label htmlFor="pay-pos" style={{ justifyContent: 'center' }}>
                          <CreditCard width={16} height={16} aria-hidden="true" />
                          <span>POS</span>
                        </label>
                      </div>
                      <div className="choice-pill">
                        <input
                          id="pay-satispay"
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'satispay'}
                          onChange={() => setPaymentMethod('satispay')}
                        />
                        <label htmlFor="pay-satispay" style={{ justifyContent: 'center' }}>
                          <Smartphone width={16} height={16} aria-hidden="true" />
                          <span>Satispay</span>
                        </label>
                      </div>
                    </div>
                    <p className="field-help">
                      {paymentMethod === 'carta'
                        ? 'Pagamento sicuro con carta su Stripe: verrai reindirizzato alla pagina di pagamento. I dati della carta non passano dal nostro server.'
                        : 'Si paga direttamente alla consegna: non chiediamo né salviamo i dati della carta.'}
                    </p>
                  </fieldset>

                  {paymentMethod === 'carta' && (
                    <div className="card-test-panel">
                      <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                        Dopo la conferma verrai portato su Stripe per pagare con carta, Apple Pay o Google Pay.
                        L’ordine arriva in cucina solo a pagamento completato.
                      </p>
                    </div>
                  )}

                  {paymentMethod === 'contanti' && (
                    <div className="card-test-panel">
                      <label className="field-label" htmlFor="cash-note">
                        Nota per il resto (facoltativa)
                      </label>
                      <input
                        id="cash-note"
                        name="cashNote"
                        type="text"
                        className="input"
                        value={cashNote}
                        onChange={(e) => setCashNote(e.target.value)}
                        placeholder="Es. banconota da 20 €"
                      />
                    </div>
                  )}

                  {paymentMethod === 'pos' && (
                    <div className="card-test-panel">
                      <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                        Il corriere porta il POS portatile: paghi con carta al momento della consegna.
                      </p>
                    </div>
                  )}

                  {paymentMethod === 'satispay' && (
                    <div className="card-test-panel">
                      <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                        Paga con Satispay alla consegna, inquadrando il QR del corriere. Nessun addebito anticipato.
                      </p>
                    </div>
                  )}

                  <p className="field-help" style={{ marginTop: '10px' }}>
                    Confermando, accetti di ricevere su WhatsApp, al numero indicato, gli aggiornamenti sulla
                    consegna: stato dell’ordine e orario di arrivo stimato.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                    <button
                      type="submit"
                      className="btn btn--primary"
                      disabled={submitting}
                      aria-busy={submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 width={18} height={18} aria-hidden="true" />
                          <span>Invio ordine alla cucina…</span>
                        </>
                      ) : (
                        <>
                          <Send width={17} height={17} aria-hidden="true" />
                          <span>
                            {paymentMethod === 'carta'
                              ? `Paga con carta · ${formatEuro(grandTotal)}`
                              : `Invia ordine alla cucina · ${formatEuro(grandTotal)}`}
                          </span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="btn btn--outline"
                      disabled={submitting}
                      onClick={() => setCheckoutOpen(false)}
                    >
                      Torna al vassoio
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
