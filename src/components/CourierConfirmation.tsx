import { useState } from 'react';
import { AlertCircle, Bike, Check, CheckCircle2, Clock, CreditCard, MapPin, PlusCircle, RotateCcw } from 'lucide-react';
import type { ConfirmedOrder, RestaurantConfig } from '../types';
import { formatEuro } from '../utils/format';

interface CourierConfirmationProps {
  restaurant: RestaurantConfig | null;
  order: ConfirmedOrder | null;
  trackingToken: string;
  loading: boolean;
  errorMessage: string;
  onRetry: () => void;
  onStartNewOrder: () => void;
}

function stageDetails(restaurant: RestaurantConfig | null) {
  const pickup = restaurant?.branding.kitchen.pickupPoint ?? restaurant?.address ?? 'del locale';
  return [
    { key: 'confermato', title: 'Ordine ricevuto', desc: `La comanda è arrivata al banco di ${pickup}.` },
    {
      key: 'in_cucina',
      title: 'In cucina',
      desc: restaurant?.branding.kitchen.prepText ?? 'La cucina ha preso in carico il tuo ordine.',
    },
    {
      key: 'pronto',
      title: 'Piatto pronto',
      desc: 'Tutto pronto e imbustato: il corriere sta ritirando la borsa termica.',
    },
    {
      key: 'corriere',
      title: 'In consegna',
      desc: 'Il corriere è in strada verso di te. Ti abbiamo inviato l’orario su WhatsApp.',
    },
    { key: 'consegnato', title: 'Consegnato', desc: 'Il corriere è arrivato al tuo citofono. Buon appetito!' },
  ];
}

const PROGRESS = [8, 32, 58, 82, 100];

function formatClock(iso: string): string {
  return new Intl.DateTimeFormat('it-IT', {
    timeZone: 'Europe/Rome',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function CourierConfirmation({
  restaurant,
  order,
  trackingToken,
  loading,
  errorMessage,
  onRetry,
  onStartNewOrder,
}: CourierConfirmationProps) {
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');

  const retryPayment = async () => {
    if (!order) return;
    setPaying(true);
    setPayError('');
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: trackingToken }),
      });
      const data = (await res.json().catch(() => ({}))) as { checkoutUrl?: string; error?: string };
      if (!res.ok || !data.checkoutUrl) {
        setPayError(data.error || 'Impossibile avviare il pagamento. Riprova.');
        return;
      }
      window.location.assign(data.checkoutUrl);
    } catch {
      setPayError('Connessione assente. Riprova.');
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <section aria-busy="true" aria-label="Caricamento stato consegna">
        <div className="state-card">
          <h2>Sincronizzazione con la cucina…</h2>
          <p>Stiamo recuperando i dettagli aggiornati della comanda.</p>
        </div>
      </section>
    );
  }

  if (errorMessage || !order) {
    return (
      <section aria-label="Ordine non trovato">
        <div className="state-card">
          <h2>Comanda non trovata</h2>
          <p>{errorMessage || 'Non è stato possibile leggere il riepilogo dell’ordine.'}</p>
          <div style={{ display: 'inline-flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--soft" onClick={onRetry}>
              <RotateCcw width={16} height={16} aria-hidden="true" />
              <span>Riprova</span>
            </button>
            <button type="button" className="btn btn--outline" onClick={onStartNewOrder}>
              Torna al menù
            </button>
          </div>
        </div>
      </section>
    );
  }

  const needsPayment = order.payment.method === 'carta' && order.payment.state !== 'paid';
  const progressPct = PROGRESS[order.stageIndex] ?? 8;
  const STAGE_DETAILS = stageDetails(restaurant);
  const currentStage = STAGE_DETAILS[order.stageIndex] ?? STAGE_DETAILS[0];
  const dispatchReceipt = order.whatsapp.find(
    (receipt) => receipt.kind === 'dispatch' && receipt.status === 'sent' && receipt.provider !== 'console'
  );

  const etaLabel =
    order.stage === 'consegnato'
      ? 'Consegnato'
      : order.etaAt && order.etaMinutes
        ? `Arrivo stimato: ${formatClock(order.etaAt)} · ${order.etaMinutes} min`
        : `Consegna stimata: ${order.estimatedMinutes ? `${Math.max(order.estimatedMinutes - 10, 10)} – ${order.estimatedMinutes}` : '25 – 35'} min`;

  return (
    <section aria-labelledby="confirm-main-head">
      <div className="confirm-hero" role="status" aria-live="polite">
        <div className="confirm-hero__left">
          <div className="confirm-hero__check">
            <CheckCircle2 width={28} height={28} aria-hidden="true" />
          </div>
          <div>
            <h1 id="confirm-main-head">
              {order.stage === 'consegnato'
                ? `Ordine ${order.id} consegnato!`
                : `Ordine ${order.id} confermato · ${currentStage.title}`}
            </h1>
            <p>{order.payment.statusLabel}</p>
          </div>
        </div>

        <span className={`eta-pill ${needsPayment ? 'eta-pill--warn' : ''}`}>
          <Clock width={15} height={15} aria-hidden="true" />
          {needsPayment ? 'In attesa di pagamento' : etaLabel}
        </span>
      </div>

      {needsPayment && (
        <div className="payment-pending-box" role="alert">
          <AlertCircle width={20} height={20} aria-hidden="true" />
          <div>
            <strong>Pagamento con carta da completare</strong>
            <p>
              {order.payment.state === 'failed'
                ? 'Il pagamento non è andato a buon fine: l’ordine non è ancora stato inviato in cucina.'
                : 'L’ordine è stato registrato ma non è ancora stato inviato in cucina: completa il pagamento per farlo partire.'}
            </p>
            {payError && <p className="field-help field-help--error">{payError}</p>}
          </div>
          <button type="button" className="btn btn--primary" onClick={retryPayment} disabled={paying}>
            <CreditCard width={17} height={17} aria-hidden="true" />
            <span>{paying ? 'Apertura…' : `Paga ora · ${formatEuro(order.total)}`}</span>
          </button>
        </div>
      )}

      <div className="dispatch-grid">
        <div className="surface-card">
          <div className="surface-card__head">
            <div>
              <h2>Stato della consegna</h2>
              <p style={{ marginTop: '4px', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                Da {order.originAddress} a {order.customer.streetAddress}, {order.customer.zone}
              </p>
            </div>
          </div>

          <ol className="timeline-steps" aria-label="Fasi della consegna">
            {STAGE_DETAILS.map((step, index) => {
              const isCurrent = index === order.stageIndex;
              const isDone = index < order.stageIndex;
              const cls = [
                'timeline-step',
                isCurrent ? 'timeline-step--current' : '',
                isDone ? 'timeline-step--done' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <li key={step.key} className={cls} aria-current={isCurrent ? 'step' : undefined}>
                  <span className="timeline-step__num">
                    {isDone ? <Check width={14} height={14} aria-hidden="true" /> : index + 1}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </li>
              );
            })}
          </ol>

          <div
            className="route-visualizer"
            role="group"
            aria-label={`Percorso consegna da ${order.originAddress} a ${order.customer.streetAddress}`}
          >
            <div className="route-visualizer__top">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Bike width={17} height={17} aria-hidden="true" />
                <span>Corriere {order.courier.firstName}</span>
              </span>
              <span className="figure-num" style={{ color: 'var(--brand-ember)' }}>
                {progressPct}% completato
              </span>
            </div>

            <div className="route-rail" aria-hidden="true">
              <div className="route-rail__fill" style={{ width: `${progressPct}%` }} />
              <div className="route-rail__pin" style={{ left: `${progressPct}%` }}>
                <Bike width={15} height={15} aria-hidden="true" />
              </div>
            </div>

            <div className="route-visualizer__ends">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <MapPin width={14} height={14} aria-hidden="true" />
                Partenza: {order.originAddress}
              </span>
              <span>Destinazione: {order.customer.streetAddress}</span>
            </div>
          </div>

          {dispatchReceipt && (
            <div className="whatsapp-status" role="status">
              <CheckCircle2 width={17} height={17} aria-hidden="true" />
              <span>
                Ti abbiamo inviato un WhatsApp con l’orario di arrivo alle{' '}
                {formatClock(dispatchReceipt.at)}.
              </span>
            </div>
          )}

          <div className="courier-info-grid">
            <div className="info-tile">
              <div className="info-tile__label">Corriere incaricato</div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                {order.courier.firstName} · {order.courier.vehicle}
              </div>
              <p style={{ marginTop: '4px', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                {order.courier.dispatchNote}
              </p>
            </div>

            <div className="info-tile">
              <div className="info-tile__label">Dati citofono e orario</div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                {order.customer.name} ({order.customer.doorbell})
              </div>
              <p style={{ marginTop: '4px', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                WhatsApp {order.customer.phone} · {order.customer.deliverySlot}
              </p>
            </div>
          </div>
        </div>

        <div className="surface-card">
          <div className="surface-card__head">
            <h2>Riepilogo scontrino</h2>
            <span className="badge badge--basil">{order.id}</span>
          </div>

          <table className="receipt-table" aria-label="Dettaglio piatti ordinati">
            <thead>
              <tr>
                <th scope="col">Piatto</th>
                <th scope="col" className="cell-num">
                  Q.tà
                </th>
                <th scope="col" className="cell-num">
                  Subtotale
                </th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.lineId}>
                  <td>
                    <strong>{item.name}</strong>
                    {(item.selectedChoices.length > 0 || item.kitchenNote) && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: '2px' }}>
                        {item.selectedChoices.join(' · ')}
                        {item.selectedChoices.length > 0 && item.kitchenNote ? ' — ' : ''}
                        {item.kitchenNote ? `Nota: ${item.kitchenNote}` : ''}
                      </div>
                    )}
                  </td>
                  <td className="cell-num">{item.quantity}</td>
                  <td className="cell-num">{formatEuro(item.unitPrice * item.quantity)}</td>
                </tr>
              ))}
              <tr>
                <td>Consegna a domicilio</td>
                <td className="cell-num">1</td>
                <td className="cell-num">{order.deliveryFee === 0 ? 'Gratuita' : formatEuro(order.deliveryFee)}</td>
              </tr>
              <tr>
                <td>
                  <strong>Totale ordine</strong>
                </td>
                <td className="cell-num" />
                <td className="cell-num">
                  <strong style={{ fontSize: '1.08rem' }}>{formatEuro(order.total)}</strong>
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ marginTop: '22px' }}>
            <button type="button" className="btn btn--primary" onClick={onStartNewOrder}>
              <PlusCircle width={18} height={18} aria-hidden="true" />
              <span>Fai un altro ordine</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
