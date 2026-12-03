import { useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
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
  cardNumber?: string;
  cardExpiry?: string;
  cardCvc?: string;
}

export function TrayAndCheckout({
  restaurant,
  trayItems,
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
  const [zone, setZone] = useState(restaurant?.deliveryZones[0] || 'Parella / Via Lessona');
  const [phone, setPhone] = useState('');
  const [deliverySlot, setDeliverySlot] = useState('Subito (25/35 min)');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('carta');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cashNote, setCashNote] = useState('');

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const nameRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const cardNumRef = useRef<HTMLInputElement>(null);
  const cardExpRef = useRef<HTMLInputElement>(null);
  const cardCvcRef = useRef<HTMLInputElement>(null);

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
    cardNumber?: string;
    cardExpiry?: string;
    cardCvc?: string;
  }): FieldErrors => {
    const vName = vals?.customerName ?? customerName;
    const vAddr = vals?.streetAddress ?? streetAddress;
    const vPhone = vals?.phone ?? phone;
    const vPay = vals?.paymentMethod ?? paymentMethod;
    const vCard = vals?.cardNumber ?? cardNumber;
    const vExp = vals?.cardExpiry ?? cardExpiry;
    const vCvc = vals?.cardCvc ?? cardCvc;

    const next: FieldErrors = {};
    if (vName.trim().length < 2) {
      next.customerName = 'Inserisci nome e cognome sul citofono.';
    }
    if (vAddr.trim().length < 5) {
      next.streetAddress = 'Indica via e numero civico completi a Torino.';
    }
    const cleanPhone = vPhone.replace(/\s+/g, '');
    if (!/^\+?\d{8,14}$/.test(cleanPhone)) {
      next.phone = 'Inserisci un cellulare valido per il corriere.';
    }
    if (vPay === 'carta') {
      const digits = vCard.replace(/\s+/g, '');
      if (!/^\d{16}$/.test(digits)) {
        next.cardNumber = 'Servono le 16 cifre della carta.';
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(vExp.trim())) {
        next.cardExpiry = 'Formato MM/AA (es. 09/28).';
      }
      if (!/^\d{3,4}$/.test(vCvc.trim())) {
        next.cardCvc = '3 o 4 cifre.';
      }
    }
    return next;
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateFields());
  };

  const fillTestCard = () => {
    const num = '4242 4242 4242 4242';
    const exp = '09/28';
    const cvc = '482';
    setCardNumber(num);
    setCardExpiry(exp);
    setCardCvc(cvc);
    setErrors(validateFields({ cardNumber: num, cardExpiry: exp, cardCvc: cvc }));
  };

  const focusFirstInvalid = (errs: FieldErrors) => {
    if (errs.customerName) nameRef.current?.focus();
    else if (errs.streetAddress) addressRef.current?.focus();
    else if (errs.phone) phoneRef.current?.focus();
    else if (errs.cardNumber) cardNumRef.current?.focus();
    else if (errs.cardExpiry) cardExpRef.current?.focus();
    else if (errs.cardCvc) cardCvcRef.current?.focus();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    setTouched({
      customerName: true,
      streetAddress: true,
      phone: true,
      cardNumber: true,
      cardExpiry: true,
      cardCvc: true,
    });

    const validation = validateFields();
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      focusFirstInvalid(validation);
      return;
    }

    setSubmitting(true);
    try {
      const cleanCard = cardNumber.replace(/\s+/g, '');
      const payload: OrderCreatePayload = {
        restaurantSlug: restaurant?.slug || 'pizza-da-omar',
        customerName: customerName.trim(),
        streetAddress: streetAddress.trim(),
        doorbell: doorbell.trim(),
        zone: zone || restaurant?.deliveryZones[0] || 'Parella / Via Lessona',
        phone: phone.trim(),
        deliverySlot,
        paymentMethod,
        cashNote: paymentMethod === 'consegna' ? cashNote.trim() : undefined,
        cardLast4: paymentMethod === 'carta' ? cleanCard.slice(-4) : undefined,
        items: trayItems,
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as ConfirmedOrder & { error?: string };
      if (!res.ok) {
        setSubmitError(data.error || 'Impossibile completare l’ordine. Riprova.');
        setSubmitting(false);
        return;
      }

      setSubmitting(false);
      setCheckoutOpen(false);
      onOrderConfirmed(data);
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
              <h3>Il vassoio aspetta il tuo pasto</h3>
              <p>
                Scegli una pizza fumante, un tegamino torinese o una piadina kebab per comporre il tuo ordine a domicilio.
              </p>
              <button
                type="button"
                className="btn btn--soft"
                onClick={() => onFocusMenuCategory('menu')}
              >
                Scopri i menù completi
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
                        value={zone}
                        onChange={(e) => setZone(e.target.value)}
                      >
                        {(restaurant?.deliveryZones || ['Parella / Via Lessona']).map((z) => (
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
                        <option value="Subito (25/35 min)">Subito (25/35 min)</option>
                        <option value="Entro 45 min">Entro 45 min</option>
                        <option value="20:15 / 20:30">20:15 / 20:30</option>
                        <option value="21:00 / 21:15">21:00 / 21:15</option>
                      </select>
                    </div>
                  </div>

                  <fieldset className="option-fieldset" style={{ marginTop: '4px' }}>
                    <legend className="option-legend">Metodo di pagamento</legend>
                    <div className="pay-grid">
                      <div className="choice-pill">
                        <input
                          id="pay-carta"
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'carta'}
                          onChange={() => {
                            setPaymentMethod('carta');
                            setErrors(validateFields({ paymentMethod: 'carta' }));
                          }}
                        />
                        <label htmlFor="pay-carta" style={{ justifyContent: 'center' }}>
                          Carta
                        </label>
                      </div>
                      <div className="choice-pill">
                        <input
                          id="pay-satispay"
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'satispay'}
                          onChange={() => {
                            setPaymentMethod('satispay');
                            setErrors(validateFields({ paymentMethod: 'satispay' }));
                          }}
                        />
                        <label htmlFor="pay-satispay" style={{ justifyContent: 'center' }}>
                          Satispay
                        </label>
                      </div>
                      <div className="choice-pill">
                        <input
                          id="pay-consegna"
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'consegna'}
                          onChange={() => {
                            setPaymentMethod('consegna');
                            setErrors(validateFields({ paymentMethod: 'consegna' }));
                          }}
                        />
                        <label htmlFor="pay-consegna" style={{ justifyContent: 'center' }}>
                          Consegna
                        </label>
                      </div>
                    </div>
                  </fieldset>

                  {paymentMethod === 'carta' && (
                    <div className="card-test-panel">
                      <div className="card-test-panel__head">
                        <span className="field-label" style={{ marginBottom: 0 }}>
                          Carta di pagamento (test)
                        </span>
                        <button
                          type="button"
                          className="btn btn--outline"
                          onClick={fillTestCard}
                          style={{ minHeight: '30px', padding: '0 10px', fontSize: '0.76rem' }}
                        >
                          Usa carta di prova
                        </button>
                      </div>

                      <div className="field-group">
                        <label className="field-label" htmlFor="card-num">
                          Numero carta *
                        </label>
                        <input
                          ref={cardNumRef}
                          id="card-num"
                          name="cardNumber"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          aria-invalid={Boolean(touched.cardNumber && errors.cardNumber)}
                          className="input"
                          value={cardNumber}
                          onBlur={() => handleBlur('cardNumber')}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCardNumber(val);
                            if (touched.cardNumber) setErrors(validateFields({ cardNumber: val }));
                          }}
                          placeholder="4242 4242 4242 4242"
                        />
                        {touched.cardNumber && errors.cardNumber && (
                          <p className="field-help field-help--error">{errors.cardNumber}</p>
                        )}
                      </div>

                      <div className="form-grid-2">
                        <div className="field-group" style={{ marginBottom: 0 }}>
                          <label className="field-label" htmlFor="card-exp">
                            Scadenza *
                          </label>
                          <input
                            ref={cardExpRef}
                            id="card-exp"
                            name="cardExpiry"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-exp"
                            aria-invalid={Boolean(touched.cardExpiry && errors.cardExpiry)}
                            className="input"
                            value={cardExpiry}
                            onBlur={() => handleBlur('cardExpiry')}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCardExpiry(val);
                              if (touched.cardExpiry) setErrors(validateFields({ cardExpiry: val }));
                            }}
                            placeholder="09/28"
                          />
                          {touched.cardExpiry && errors.cardExpiry && (
                            <p className="field-help field-help--error">{errors.cardExpiry}</p>
                          )}
                        </div>

                        <div className="field-group" style={{ marginBottom: 0 }}>
                          <label className="field-label" htmlFor="card-cvc">
                            CVC *
                          </label>
                          <input
                            ref={cardCvcRef}
                            id="card-cvc"
                            name="cardCvc"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-csc"
                            aria-invalid={Boolean(touched.cardCvc && errors.cardCvc)}
                            className="input"
                            value={cardCvc}
                            onBlur={() => handleBlur('cardCvc')}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCardCvc(val);
                              if (touched.cardCvc) setErrors(validateFields({ cardCvc: val }));
                            }}
                            placeholder="482"
                          />
                          {touched.cardCvc && errors.cardCvc && (
                            <p className="field-help field-help--error">{errors.cardCvc}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'satispay' && (
                    <div className="card-test-panel">
                      <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                        L’addebito Satispay di <strong>{formatEuro(grandTotal)}</strong> verrà confermato sul numero di
                        cellulare inserito.
                      </p>
                    </div>
                  )}

                  {paymentMethod === 'consegna' && (
                    <div className="card-test-panel">
                      <label className="field-label" htmlFor="cash-note">
                        Nota per resto o POS portatile
                      </label>
                      <input
                        id="cash-note"
                        name="cashNote"
                        type="text"
                        className="input"
                        value={cashNote}
                        onChange={(e) => setCashNote(e.target.value)}
                        placeholder="Es. banconota da 20 € oppure POS"
                      />
                    </div>
                  )}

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
                          <Lock width={17} height={17} aria-hidden="true" />
                          <span>
                            {paymentMethod === 'consegna'
                              ? `Conferma ordine · ${formatEuro(grandTotal)}`
                              : `Paga e invia ordine · ${formatEuro(grandTotal)}`}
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
