import type { OptionGroup, RestaurantConfig } from '../types';

/**
 * Locale DEMO dello scheletro.
 * Serve come esempio di configurazione e come base dei test automatici:
 * non va rimosso nei branch cliente (i test lo usano con slug 'demo').
 * Per un nuovo cliente copia questo file in src/data/<slug>.ts e personalizzalo.
 */

const VARIANTE: OptionGroup = {
  id: 'variante',
  label: 'Variante',
  type: 'single',
  required: true,
  defaultOptionId: 'classica',
  options: [
    { id: 'classica', label: 'Classica', priceDelta: 0 },
    { id: 'piccante', label: 'Piccante', priceDelta: 0 },
  ],
};

const EXTRA: OptionGroup = {
  id: 'extra',
  label: 'Aggiunte',
  type: 'multi',
  options: [
    { id: 'extra-formaggio', label: 'Formaggio extra', priceDelta: 1.5 },
    { id: 'senza-cipolla', label: 'Senza cipolla', priceDelta: 0 },
  ],
};

const IMG = '/images/placeholder.svg';

export const DEMO_RESTAURANT: RestaurantConfig = {
  slug: 'demo',
  orderPrefix: 'ORD',
  name: 'Ristorante Demo',
  subtitle: 'Locale di esempio dello scheletro: sostituisci questi dati con quelli del cliente.',
  address: 'Via Esempio 1',
  district: 'Centro',
  city: 'Torino',
  phone: '+39 011 000 0000',
  hours: 'Pranzo 12:00–14:30 · Cena 19:00–22:30',
  deliveryFee: 2.0,
  freeDeliveryThreshold: 22.0,
  minOrder: 9.0,
  prepWindowMinutes: [25, 35],
  deliveryZones: ['Centro', 'Zona Nord', 'Zona Sud'],
  deliveryZoneMinutes: { Centro: 8, 'Zona Nord': 14, 'Zona Sud': 16 },
  branding: {
    documentTitle: 'Ristorante Demo · Ordina a domicilio',
    shortLocation: 'Via Esempio 1 · Torino',
    searchPlaceholder: 'Cerca un piatto…',
    theme: {
      googleFontsHref:
        'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
      fontDisplay: '"Fraunces", Georgia, serif',
      fontBody: '"Plus Jakarta Sans", system-ui, sans-serif',
      canvas: '#f8f7f4',
      subtle: '#eeece6',
      heroBg: '#1d2321',
      heroGlow: '#2c3a35',
      accent: '#2f6f5e',
      accentHover: '#245849',
      accentSoft: '#e6f1ed',
      accentBorder: '#b7d6cb',
      accentShadow: 'rgba(47, 111, 94, 0.32)',
      gold: '#b8862f',
      goldSoft: '#f8f0df',
      goldInk: '#6f4f14',
    },
    hero: {
      status: 'Cucina aperta · Consegna a domicilio',
      title: 'Il tuo ristorante, ordinabile online.',
      lead: 'Questo è lo scheletro dell’app: menù, vassoio, pagamento, cucina e consegna. Ogni cliente ha il suo branch con dati, foto e colori.',
      image: IMG,
      imageAlt: 'Immagine segnaposto del locale',
      captionTitle: 'Ristorante Demo · Via Esempio 1',
      captionSub: 'Sostituisci con la foto del locale',
      badge: 'Demo',
      metrics: [
        { icon: 'clock', label: 'Consegna', value: '25 – 35 min', sub: 'Zona centro' },
        { icon: 'truck', label: 'Spedizione', value: 'Gratis da € 22', sub: 'Altrimenti € 2,00' },
        { icon: 'flame', label: 'Specialità', value: 'Piatto della casa', sub: 'Esempio' },
      ],
      primaryCta: 'Scopri il menù',
      secondaryCta: { label: 'Vai ai piatti principali', categoryId: 'principali' },
    },
    emptyTray: {
      title: 'Il tuo ordine è vuoto',
      text: 'Aggiungi un piatto dal menù per iniziare.',
      cta: 'Vai ai piatti principali',
      categoryId: 'principali',
    },
    kitchen: { prepText: 'La cucina sta preparando il tuo ordine.', pickupPoint: 'Via Esempio 1' },
    footer: { title: 'Ristorante Demo', line: 'Via Esempio 1, Torino · Locale di esempio dello scheletro' },
    couriers: [
      { firstName: 'Corriere 1', vehicle: 'Scooter termico', dispatchNote: 'Ritiro al banco con borsa termica sigillata.' },
      { firstName: 'Corriere 2', vehicle: 'Cargo bike termica', dispatchNote: 'Partenza diretta verso il citofono.' },
    ],
  },
  categories: [
    { id: 'principali', name: 'Piatti principali', summary: 'Esempi di piatti con varianti e aggiunte.' },
    { id: 'bevande', name: 'Bevande', summary: 'Esempi di bevande.' },
  ],
  items: [
    {
      id: 'piatto-della-casa',
      categoryId: 'principali',
      name: 'Piatto della casa',
      description: 'Esempio di piatto con variante obbligatoria e aggiunte facoltative.',
      price: 7.5,
      image: IMG,
      featured: true,
      tags: ['Più richiesto'],
      optionGroups: [VARIANTE, EXTRA],
    },
    {
      id: 'piatto-ricco',
      categoryId: 'principali',
      name: 'Piatto ricco',
      description: 'Esempio di piatto più abbondante.',
      price: 10.0,
      image: IMG,
      tags: [],
      optionGroups: [VARIANTE, EXTRA],
    },
    {
      id: 'piatto-vegetariano',
      categoryId: 'principali',
      name: 'Piatto vegetariano',
      description: 'Esempio di piatto vegetariano.',
      price: 8.0,
      image: IMG,
      tags: ['Vegetariano'],
      optionGroups: [VARIANTE],
    },
    {
      id: 'acqua',
      categoryId: 'bevande',
      name: 'Acqua (50 cl)',
      description: 'Naturale o frizzante.',
      price: 1.5,
      image: IMG,
      tags: ['Bevanda'],
    },
    {
      id: 'bibita',
      categoryId: 'bevande',
      name: 'Bibita in lattina (33 cl)',
      description: 'Lattina da 33 cl.',
      price: 2.5,
      image: IMG,
      tags: ['Bevanda'],
    },
  ],
};

