import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Flame, Leaf, Plus, RotateCcw, Sparkles, SlidersHorizontal } from 'lucide-react';
import type { MenuItem, OptionGroup, RestaurantConfig, TrayItem } from '../types';
import { formatEuro } from '../utils/format';

interface MenuBoardProps {
  restaurant: RestaurantConfig | null;
  dataState: 'loading' | 'error' | 'full';
  errorMessage: string;
  onRetry: () => void;
  activeCategory: string;
  onSelectCategory: (catId: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  trayItems: TrayItem[];
  onAddToTray: (
    item: MenuItem,
    selectedChoices: string[],
    selectedOptionIds: string[],
    extraPrice: number,
    kitchenNote: string
  ) => void;
}

function getDefaultSelections(groups?: OptionGroup[]): Record<string, string[]> {
  const init: Record<string, string[]> = {};
  if (!groups) return init;
  for (const group of groups) {
    if (group.type === 'single') {
      const def = group.defaultOptionId || group.options[0]?.id;
      init[group.id] = def ? [def] : [];
    } else {
      init[group.id] = [];
    }
  }
  return init;
}

function resolveSelections(
  groups: OptionGroup[] | undefined,
  selections: Record<string, string[]>
): { labels: string[]; optionIds: string[]; extraPrice: number } {
  if (!groups) return { labels: [], optionIds: [], extraPrice: 0 };
  const labels: string[] = [];
  const optionIds: string[] = [];
  let extraPrice = 0;

  for (const group of groups) {
    const chosenIds = selections[group.id] || [];
    for (const opt of group.options) {
      if (chosenIds.includes(opt.id)) {
        labels.push(opt.label);
        optionIds.push(opt.id);
        extraPrice += opt.priceDelta;
      }
    }
  }
  return { labels, optionIds, extraPrice };
}

function getBadgeStyle(tag: string): string {
  const lower = tag.toLowerCase();
  if (lower.includes('vegetar') || lower.includes('halal')) return 'badge badge--basil';
  if (lower.includes('piccant')) return 'badge badge--ember';
  if (
    lower.includes('richiesto') ||
    lower.includes('ordinato') ||
    lower.includes('specialit') ||
    lower.includes('firma') ||
    lower.includes('tradizione')
  ) {
    return 'badge badge--gold';
  }
  return 'badge badge--neutral';
}

export function MenuBoard({
  restaurant,
  dataState,
  errorMessage,
  onRetry,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  trayItems,
  onAddToTray,
}: MenuBoardProps) {
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [draftChoices, setDraftChoices] = useState<Record<string, string[]>>({});
  const [draftNote, setDraftNote] = useState<string>('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  if (dataState === 'loading') {
    return (
      <section aria-busy="true" aria-label="Caricamento del menù">
        <div className="state-card">
          <h2>Prepariamo il menù del giorno</h2>
          <p>Stiamo caricando pizze, kebab e disponibilità in tempo reale da Via Michele Lessona 41/C.</p>
          <div className="skeleton-grid">
            <div className="skeleton-card" />
            <div className="skeleton-card" />
            <div className="skeleton-card" />
            <div className="skeleton-card" />
          </div>
        </div>
      </section>
    );
  }

  if (dataState === 'error' || !restaurant) {
    return (
      <section aria-label="Errore caricamento menù">
        <div className="state-card">
          <h2>Listino momentaneamente non disponibile</h2>
          <p>{errorMessage || 'Non siamo riusciti a contattare la cucina. Riprova tra un istante.'}</p>
          <button type="button" className="btn btn--soft" onClick={onRetry}>
            <RotateCcw width={16} height={16} aria-hidden="true" />
            <span>Ricarica il menù</span>
          </button>
        </div>
      </section>
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleCategories = restaurant.categories
    .filter((cat) => activeCategory === 'tutte' || cat.id === activeCategory)
    .map((cat) => {
      const items = restaurant.items.filter((item) => {
        if (item.categoryId !== cat.id) return false;
        if (!normalizedQuery) return true;
        const haystack = `${item.name} ${item.description} ${item.tags.join(' ')}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      });
      return { ...cat, items };
    })
    .filter((cat) => cat.items.length > 0);

  const openCustomizer = (item: MenuItem) => {
    if (expandedItemId === item.id) {
      setExpandedItemId(null);
      return;
    }
    setExpandedItemId(item.id);
    setDraftChoices(getDefaultSelections(item.optionGroups));
    setDraftNote('');
  };

  const toggleOption = (group: OptionGroup, optionId: string) => {
    setDraftChoices((prev) => {
      if (group.type === 'single') {
        return { ...prev, [group.id]: [optionId] };
      }
      const current = prev[group.id] || [];
      const exists = current.includes(optionId);
      return {
        ...prev,
        [group.id]: exists ? current.filter((id) => id !== optionId) : [...current, optionId],
      };
    });
  };

  const handleQuickAdd = (item: MenuItem) => {
    const defaults = getDefaultSelections(item.optionGroups);
    const { labels, optionIds, extraPrice } = resolveSelections(item.optionGroups, defaults);
    onAddToTray(item, labels, optionIds, extraPrice, '');
    setJustAddedId(item.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === item.id ? null : curr));
    }, 950);
  };

  const handleConfirmCustomAdd = (item: MenuItem) => {
    const { labels, optionIds, extraPrice } = resolveSelections(item.optionGroups, draftChoices);
    onAddToTray(item, labels, optionIds, extraPrice, draftNote.trim());
    setExpandedItemId(null);
    setDraftNote('');
    setJustAddedId(item.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === item.id ? null : curr));
    }, 950);
  };

  const countInTray = (itemId: string): number =>
    trayItems.filter((t) => t.itemId === itemId).reduce((acc, t) => acc + t.quantity, 0);

  if (visibleCategories.length === 0) {
    return (
      <div className="state-card" role="status">
        <h2>Nessun piatto trovato</h2>
        <p>
          {normalizedQuery
            ? `Non abbiamo trovato piatti per «${searchQuery.trim()}» nella categoria selezionata.`
            : 'Non ci sono piatti in questa selezione.'}{' '}
          Torna al menù completo per esplorare tutte le specialità.
        </p>
        <button
          type="button"
          className="btn btn--soft"
          onClick={() => {
            onSearchChange('');
            onSelectCategory('tutte');
          }}
        >
          <RotateCcw width={16} height={16} aria-hidden="true" />
          <span>Mostra tutto il menù</span>
        </button>
      </div>
    );
  }

  return (
    <div id="menu-catalogo">
      {visibleCategories.map((category) => (
        <section key={category.id} className="menu-section" aria-labelledby={`cat-head-${category.id}`}>
          <div className="menu-section__head">
            <div>
              <h2 id={`cat-head-${category.id}`}>{category.name}</h2>
              <p>{category.summary}</p>
            </div>
          </div>

          <ul className="dish-grid">
            {category.items.map((item) => {
              const isExpanded = expandedItemId === item.id;
              const qtyInTray = countInTray(item.id);
              const hasOptions = Boolean(item.optionGroups && item.optionGroups.length > 0);
              const isDone = justAddedId === item.id;
              const draftSummary = isExpanded
                ? resolveSelections(item.optionGroups, draftChoices)
                : { labels: [], extraPrice: 0 };

              const cardClass = [
                'dish-card',
                item.featured ? 'dish-card--featured' : '',
                isExpanded ? 'dish-card--expanded' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <li key={item.id} className={cardClass}>
                  <div className="dish-card__body">
                    <div>
                      <div className="dish-badges">
                        {item.tags.map((tag) => {
                          const lower = tag.toLowerCase();
                          return (
                            <span key={tag} className={getBadgeStyle(tag)}>
                              {lower.includes('piccant') && <Flame width={12} height={12} aria-hidden="true" />}
                              {lower.includes('vegetar') && <Leaf width={12} height={12} aria-hidden="true" />}
                              {(lower.includes('richiesto') ||
                                lower.includes('ordinato') ||
                                lower.includes('firma')) && <Sparkles width={12} height={12} aria-hidden="true" />}
                              <span>{tag}</span>
                            </span>
                          );
                        })}
                      </div>

                      <h3 className="dish-card__title">{item.name}</h3>
                      <p className="dish-card__desc">{item.description}</p>
                    </div>

                    <div className="dish-thumb">
                      <img src={item.image} alt={item.name} loading="lazy" width={236} height={236} />
                      {qtyInTray > 0 && (
                        <span className="dish-thumb__qty" aria-label={`${qtyInTray} nel vassoio`}>
                          {qtyInTray}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="dish-card__footer">
                    <span className="dish-price">{formatEuro(item.price)}</span>

                    <div className="dish-actions">
                      {hasOptions && (
                        <button
                          type="button"
                          className="btn btn--soft"
                          aria-expanded={isExpanded}
                          aria-controls={`custom-${item.id}`}
                          onClick={() => openCustomizer(item)}
                        >
                          <SlidersHorizontal width={15} height={15} aria-hidden="true" />
                          <span>Opzioni</span>
                          {isExpanded ? (
                            <ChevronUp width={15} height={15} aria-hidden="true" />
                          ) : (
                            <ChevronDown width={15} height={15} aria-hidden="true" />
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        className={`btn ${isDone ? 'btn--add-done' : 'btn--add'}`}
                        onClick={() => handleQuickAdd(item)}
                      >
                        {isDone ? (
                          <>
                            <Check width={16} height={16} aria-hidden="true" />
                            <span>Aggiunto</span>
                          </>
                        ) : (
                          <>
                            <Plus width={16} height={16} aria-hidden="true" />
                            <span>Aggiungi</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && item.optionGroups && (
                    <div id={`custom-${item.id}`} className="customizer-panel">
                      {item.optionGroups.map((group) => {
                        const selectedIds = draftChoices[group.id] || [];
                        return (
                          <fieldset key={group.id} className="option-fieldset">
                            <legend className="option-legend">
                              {group.label}
                              <span>{group.type === 'multi' ? 'Scelta multipla' : 'Scegli 1 opzione'}</span>
                            </legend>
                            <div className="option-grid">
                              {group.options.map((opt) => {
                                const inputId = `${item.id}-${group.id}-${opt.id}`;
                                const checked = selectedIds.includes(opt.id);
                                return (
                                  <div key={opt.id} className="choice-pill">
                                    <input
                                      id={inputId}
                                      type={group.type === 'single' ? 'radio' : 'checkbox'}
                                      name={`${item.id}-${group.id}`}
                                      checked={checked}
                                      onChange={() => toggleOption(group, opt.id)}
                                    />
                                    <label htmlFor={inputId}>
                                      <span>{opt.label}</span>
                                      {opt.priceDelta > 0 && (
                                        <span className="figure-num">+{formatEuro(opt.priceDelta)}</span>
                                      )}
                                    </label>
                                  </div>
                                );
                              })}
                            </div>
                          </fieldset>
                        );
                      })}

                      <div className="field-group">
                        <label className="field-label" htmlFor={`note-${item.id}`}>
                          Nota per la cucina (facoltativa)
                        </label>
                        <input
                          id={`note-${item.id}`}
                          name="kitchenNote"
                          type="text"
                          className="input"
                          value={draftNote}
                          onChange={(e) => setDraftNote(e.target.value)}
                          placeholder="Es. ben cotta, poca salsa piccante, tagliata a spicchi"
                        />
                      </div>

                      <div className="customizer-footer">
                        <button type="button" className="btn btn--outline" onClick={() => setExpandedItemId(null)}>
                          Annulla
                        </button>
                        <button
                          type="button"
                          className="btn btn--add"
                          onClick={() => handleConfirmCustomAdd(item)}
                        >
                          <Plus width={16} height={16} aria-hidden="true" />
                          <span>Metti nel vassoio · {formatEuro(item.price + draftSummary.extraPrice)}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
