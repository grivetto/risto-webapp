import type { MenuItem, OptionGroup, RestaurantConfig } from '../types';

/**
 * Namaste Ristorante Indiano, Corso Monte Cucco 26 B, Torino.
 * Men\u00f9, prezzi, orari e contatti presi da https://namasteindia.it.com/ (dicembre 2026).
 * Costi e zone di consegna non sono indicati sul sito: valori di test da confermare col locale.
 */

const SPICE: OptionGroup = {
  id: 'piccantezza',
  label: 'Livello di piccante',
  type: 'single',
  required: true,
  defaultOptionId: 'medio',
  options: [
    { id: 'delicato', label: 'Delicato', priceDelta: 0 },
    { id: 'medio', label: 'Medio', priceDelta: 0 },
    { id: 'piccante', label: 'Piccante', priceDelta: 0 },
    { id: 'molto-piccante', label: 'Molto piccante', priceDelta: 0 },
  ],
};

const SIDE: OptionGroup = {
  id: 'accompagnamento',
  label: 'Aggiungi un accompagnamento',
  type: 'multi',
  options: [
    { id: 'basmati', label: 'Riso Basmati Chawal', priceDelta: 4.0 },
    { id: 'nan', label: 'Focaccia Nan', priceDelta: 1.5 },
    { id: 'garlic-nan', label: 'Focaccia Garlic Nan', priceDelta: 2.5 },
  ],
};

const IMG = {
  antipasti: '/images/namaste-india/antipasti-samosa.jpg',
  griglia: '/images/namaste-india/griglia-tandoori.jpg',
  gamberi: '/images/namaste-india/gamberi-curry.jpg',
  pollo: '/images/namaste-india/pollo-butter-chicken.jpg',
  agnello: '/images/namaste-india/agnello-curry.jpg',
  verdure: '/images/namaste-india/verdure-paneer.jpg',
  pane: '/images/namaste-india/pane-naan.jpg',
  biryani: '/images/namaste-india/biryani.jpg',
  dolci: '/images/namaste-india/dolci-bevande.jpg',
  hero: '/images/namaste-india/hero-indian-feast.jpg',
};

type Row = [id: string, name: string, price: number, description: string, tags?: string[], featured?: boolean];

function rows(categoryId: string, image: string, list: Row[], optionGroups?: OptionGroup[]): MenuItem[] {
  return list.map(([id, name, price, description, tags = [], featured]) => ({
    id,
    categoryId,
    name,
    price,
    description,
    image,
    tags,
    featured,
    optionGroups,
  }));
}

const items: MenuItem[] = [
  ...rows('antipasti', IMG.antipasti, [
    ['chicken-samosa', 'Chicken Samosa', 2.5, 'Gustoso involtino ripieno di pollo.'],
    ['panir-pakora', 'Panir Pakora', 3.0, 'Formaggio fresco speziato fritto in pastella di farina di ceci.', ['Vegetariano']],
    ['pappadum', 'Pappadum (2 pezzi)', 1.5, 'Sfoglia croccante di farina di legumi.', ['Vegetariano']],
    ['samosa', 'Samosa', 2.5, 'Gustoso involtino ripieno di verdura.', ['Vegetariano']],
  ]),
  ...rows('griglia', IMG.griglia, [
    ['chicken-tikka', 'Chicken Tikka', 6.5, 'Bocconcini di pollo disossato marinato in yogurt e spezie, cotto allo spiedo.'],
    ['curry-tikka', 'Curry Tikka', 6.5, 'Bocconcini di pollo disossato marinato in yogurt e curry.'],
    ['mint-kebab', 'Mint Kebab', 6.5, 'Bocconcini di pollo marinato in yogurt e menta fresca.'],
    ['tandoori-chicken', 'Tandoori Chicken', 6.0, 'Pollo marinato in yogurt e spezie rosse. Il piatto pi\u00f9 famoso della cucina indiana.', ['Il pi\u00f9 famoso'], true],
  ]),
  ...rows('gamberi', IMG.gamberi, [
    ['coconut-jhinga', 'Coconut Jhinga Curry', 10.0, 'Gamberi in salsa di curry e latte di cocco.'],
    ['jhinga-jalfrezi', 'Jhinga Jalfrezi', 10.0, 'Gamberi marinati con aglio e zenzero, saltati in salsa di cipolle, pomodoro e peperoni.'],
  ], [SPICE, SIDE]),
  ...rows('pollo', IMG.pollo, [
    ['butter-chicken', 'Butter Chicken', 8.0, 'Pollo in salsa di pomodori e panna.', ['Pi\u00f9 richiesto'], true],
    ['chicken-curry', 'Chicken Curry', 8.0, 'Pollo in salsa curry.'],
    ['chicken-shahi-korma', 'Chicken Shahi Korma', 8.0, 'Bocconcini di pollo in salsa di panna e anacardi.'],
    ['chicken-tikka-masala', 'Chicken Tikka Masala', 8.0, 'Bocconcini di pollo in salsa di pomodoro, cipolle, zenzero e coriandolo.', ['Specialit\u00e0'], true],
    ['chicken-vindaloo', 'Chicken Vindaloo', 8.0, 'Pollo con patate in salsa saporita.', ['Piccante']],
    ['mango-chicken', 'Mango Chicken Curry', 8.0, 'Pollo in latte di cocco e polpa di mango.'],
    ['palak-chicken', 'Palak Chicken', 8.0, 'Bocconcini di pollo in padella con aglio, zenzero, spinaci e spezie.'],
  ], [SPICE, SIDE]),
  ...rows('agnello', IMG.agnello, [
    ['lamb-curry', 'Lamb Curry', 9.5, 'Agnello in salsa curry.'],
    ['lamb-palak', 'Lamb Palak', 9.5, 'Bocconcini di agnello in padella con curry e spinaci.'],
    ['lamb-vindaloo', 'Lamb Vindaloo', 9.5, 'Agnello con patate in salsa saporita e piccante.', ['Piccante']],
    ['mutton-kofta', 'Mutton Kofta', 9.5, 'Polpettine di agnello in salsa curry e yogurt.'],
  ], [SPICE, SIDE]),
  ...rows('verdure', IMG.verdure, [
    ['baigen-bharta', 'Baigen Bharta', 6.0, 'Melanzane cotte con spezie varie.', ['Vegetariano']],
    ['channa', 'Channa', 6.0, 'Ceci in salsa speziata.', ['Vegetariano']],
    ['dal', 'Dal', 6.0, 'Lenticchie in salsa cremosa.', ['Vegetariano']],
    ['jeera-aloo', 'Jeera Aloo', 6.0, 'Patate saltate con cumino e spezie.', ['Vegetariano']],
    ['mix-vegetable', 'Mix Vegetable', 6.0, 'Verdure miste saltate con cumino, pomodoro, zenzero e spezie.', ['Vegetariano']],
    ['paneer-butter-masala', 'Paneer Butter Masala', 7.0, 'Formaggio indiano in salsa di pomodoro, burro e cipolla.', ['Vegetariano'], true],
    ['vegetable-kofta', 'Vegetable Kofta', 7.0, 'Polpettine di verdure miste in salsa di panna, curry e anacardi.', ['Vegetariano']],
  ], [SPICE, SIDE]),
  {
    id: 'palak',
    categoryId: 'verdure',
    name: 'Palak',
    price: 7.0,
    description: 'Spinaci cotti con aglio, zenzero e spezie, con patate o formaggio indiano.',
    image: IMG.verdure,
    tags: ['Vegetariano'],
    optionGroups: [
      {
        id: 'palak-base',
        label: 'Con cosa lo vuoi',
        type: 'single',
        required: true,
        defaultOptionId: 'paneer',
        options: [
          { id: 'paneer', label: 'Formaggio indiano (paneer)', priceDelta: 0 },
          { id: 'aloo', label: 'Patate (aloo)', priceDelta: 0 },
        ],
      },
      SPICE,
      SIDE,
    ],
  },
  ...rows('pane', IMG.pane, [
    ['chapati', 'Chapati', 1.5, 'Il classico pane indiano di farina integrale.', ['Vegetariano']],
    ['aloo-nan', 'Focaccia Aloo Nan', 2.5, 'Focaccia ripiena di patate e spezie.', ['Vegetariano']],
    ['cheese-nan', 'Focaccia Cheese Nan', 2.5, 'Focaccia di farina bianca ripiena di formaggio.', ['Vegetariano'], true],
    ['garlic-nan', 'Focaccia Garlic Nan', 2.5, 'Focaccia di farina bianca con aglio fresco.', ['Vegetariano']],
    ['keema-nan', 'Focaccia Keema Nan', 3.0, 'Focaccia di farina bianca ripiena di pollo.'],
    ['nan', 'Focaccia Nan', 1.5, 'Focaccia tradizionale di farina bianca cotta al forno.', ['Vegetariano']],
  ]),
  ...rows('biryani', IMG.biryani, [
    ['basmati-chawal', 'Basmati Chawal', 4.0, 'Riso bianco al vapore profumato con cumino e cardamomo.', ['Vegetariano']],
    ['chicken-tikka-biryani', 'Chicken Tikka Biryani', 7.0, 'Riso basmati e pollo cotti alle spezie.', ['Specialit\u00e0'], true],
    ['vegetable-biryani', 'Vegetable Biryani', 6.0, 'Riso basmati e verdure cotti alle spezie.', ['Vegetariano']],
  ]),
  ...rows('dolci', IMG.dolci, [
    ['coconut-barfi', 'Coconut Barfi', 4.0, 'Dolce di cocco grattugiato, cardamomo e latte.', ['Vegetariano']],
    ['gulab-jamun', 'Gulab Jamun', 4.0, 'Dolcetti di formaggio fresco e semolino in sciroppo.', ['Vegetariano']],
    ['mango-cream', 'Mango Cream', 4.0, 'Budino di mango.', ['Vegetariano']],
    ['ras-malai', 'Ras Malai', 4.0, 'Formaggio indiano nel latte con zafferano, cardamomo e pistacchio.', ['Vegetariano']],
  ]),
  ...rows('bevande', IMG.dolci, [
    ['acqua', 'Acqua (50 cl)', 1.2, 'Bottiglia da 50 cl.'],
    ['bibita', 'Bibita in lattina (33 cl)', 2.0, 'Lattina da 33 cl.'],
    ['succo-mango', 'Succo di Mango (1 L)', 4.0, 'Bottiglia da 1 litro.'],
    ['cobra-33', 'Birra Cobra 33 cl', 3.5, 'Birra indiana.', ['Birra']],
    ['cobra-66', 'Birra Cobra 66 cl', 5.5, 'Birra indiana.', ['Birra']],
    ['kingfisher-33', 'Birra Kingfisher 33 cl', 3.5, 'Birra indiana premium.', ['Birra']],
    ['kingfisher-66', 'Birra Kingfisher 66 cl', 5.5, 'Birra indiana premium.', ['Birra']],
    ['moretti-66', 'Birra Moretti 66 cl', 3.5, 'Birra italiana.', ['Birra']],
    ['dolcetto', "Dolcetto d'Alba (70 cl)", 14.0, 'Vino rosso.', ['Vino']],
    ['nebbiolo', 'Nebbiolo (70 cl)', 16.0, 'Vino rosso.', ['Vino']],
    ['roero-arneis', 'Roero Arneis (70 cl)', 14.0, 'Vino bianco.', ['Vino']],
    ['kamasutra-bianco', 'Kamasutra Bianco Indiano (70 cl)', 18.0, 'Vino bianco indiano.', ['Vino']],
    ['kamasutra-rose', 'Kamasutra Ros\u00e9 Indiano (70 cl)', 18.0, 'Vino ros\u00e9 indiano.', ['Vino']],
    ['kamasutra-rosso', 'Kamasutra Rosso Indiano (70 cl)', 18.0, 'Vino rosso indiano.', ['Vino']],
  ]),
  {
    id: 'lassi',
    categoryId: 'bevande',
    name: 'Lassi',
    price: 3.0,
    description: 'Bevanda a base di yogurt, al mango o al cardamomo.',
    image: IMG.dolci,
    tags: ['Vegetariano'],
    featured: true,
    optionGroups: [
      {
        id: 'gusto-lassi',
        label: 'Gusto',
        type: 'single',
        required: true,
        defaultOptionId: 'mango',
        options: [
          { id: 'mango', label: 'Mango', priceDelta: 0 },
          { id: 'cardamomo', label: 'Cardamomo', priceDelta: 0 },
        ],
      },
    ],
  },
];

export const NAMASTE_INDIA: RestaurantConfig = {
  slug: 'namaste-india',
  orderPrefix: 'NMS',
  name: 'Namaste',
  subtitle:
    'Ristorante indiano di famiglia a Torino dal 2003: curry, tandoori, biryani e naan preparati con spezie importate dall\u2019India.',
  address: 'Corso Monte Cucco 26 B',
  district: 'Pozzo Strada \u00b7 Cenisia',
  city: 'Torino',
  phone: '+39 011 796 579',
  hours: 'Pranzo 11:30\u201314:30 \u00b7 Cena 18:00\u201322:30 \u00b7 Chiuso il luned\u00ec',
  deliveryFee: 2.5,
  freeDeliveryThreshold: 30.0,
  minOrder: 12.0,
  prepWindowMinutes: [35, 45],
  deliveryZones: ['Pozzo Strada', 'Cenisia / San Paolo', 'Parella', 'Cit Turin / Campidoglio', 'Borgo San Paolo'],
  deliveryZoneMinutes: {
    'Pozzo Strada': 7,
    'Cenisia / San Paolo': 10,
    Parella: 12,
    'Cit Turin / Campidoglio': 14,
    'Borgo San Paolo': 11,
  },
  branding: {
    documentTitle: 'Namaste Ristorante Indiano \u00b7 Corso Monte Cucco 26 B, Torino | Ordina a domicilio',
    shortLocation: 'Corso Monte Cucco 26 B \u00b7 Torino \u00b7 dal 2003',
    searchPlaceholder: 'Cerca curry, tandoori, naan…',
    theme: {
      googleFontsHref:
        'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Montserrat:wght@400;500;600;700&display=swap',
      fontDisplay: '"Cormorant Garamond", Georgia, serif',
      fontBody: '"Montserrat", system-ui, sans-serif',
      canvas: '#fffaf1',
      subtle: '#f5ebe0',
      heroBg: '#2d0a0a',
      heroGlow: '#5c1919',
      accent: '#8c2323',
      accentHover: '#6e1a1a',
      accentSoft: '#fbeeee',
      accentBorder: '#e8bcbc',
      accentShadow: 'rgba(92, 25, 25, 0.35)',
      gold: '#c59d5f',
      goldSoft: '#fbf3e4',
      goldInk: '#7a5a24',
    },
    hero: {
      status: 'Cucina aperta \u00b7 Pranzo 11:30\u201314:30 \u00b7 Cena 18:00\u201322:30',
      title: 'L\u2019arte della cucina indiana, a casa tua.',
      lead: 'Un viaggio culinario dove tradizione e raffinatezza si incontrano. Le ricette di famiglia di Namaste, preparate con passione da oltre 20 anni a Torino.',
      image: IMG.hero,
      imageAlt: 'Butter chicken, naan, biryani e tandoori chicken del ristorante Namaste',
      captionTitle: 'Namaste \u00b7 Corso Monte Cucco 26 B',
      captionSub: 'Spezie autentiche importate dall\u2019India, ricette tramandate in famiglia',
      badge: 'Dal 2003 a Torino',
      metrics: [
        { icon: 'star', label: 'Su Google', value: '4,8 su 5', sub: 'Oltre 2.268 recensioni' },
        { icon: 'clock', label: 'Consegna', value: '35 \u2013 45 min', sub: 'Torino ovest' },
        { icon: 'flame', label: 'Specialit\u00e0', value: 'Tandoori & Curry', sub: 'Il butter chicken pi\u00f9 amato' },
      ],
      primaryCta: 'Scopri il men\u00f9',
      secondaryCta: { label: 'Vai ai piatti di pollo', categoryId: 'pollo' },
    },
    emptyTray: {
      title: 'Il tuo ordine \u00e8 ancora vuoto',
      text: 'Scegli un curry, un tandoori o un biryani e accompagnalo con naan appena sfornato.',
      cta: 'Vedi i piatti di pollo',
      categoryId: 'pollo',
    },
    kitchen: { prepText: 'Curry sul fuoco, naan nel forno tandoor.', pickupPoint: 'Corso Monte Cucco 26 B' },
    footer: {
      title: 'Namaste \u00b7 Fine Indian Dining in Torino',
      line: 'Corso Monte Cucco 26 B, Torino \u00b7 +39 011 796 579 \u00b7 Pranzo 11:30\u201314:30, Cena 18:00\u201322:30, chiuso il luned\u00ec',
    },
    couriers: [
      { firstName: 'Arjun', vehicle: 'Scooter termico elettrico', dispatchNote: 'Ritira al banco di Corso Monte Cucco 26 B con borsa termica sigillata.' },
      { firstName: 'Luca', vehicle: 'Cargo bike termica', dispatchNote: 'Ritira al banco di Corso Monte Cucco 26 B e parte subito verso di te.' },
      { firstName: 'Ravi', vehicle: 'Scooter 125 con bauletto caldo', dispatchNote: 'Consegna dedicata da Corso Monte Cucco 26 B, senza tappe intermedie.' },
    ],
  },
  categories: [
    { id: 'antipasti', name: 'Antipasti', summary: 'Samosa, pakora e pappadum croccanti per iniziare.' },
    { id: 'griglia', name: 'Griglia tandoori', summary: 'Pollo marinato in yogurt e spezie, cotto nel forno tandoor.' },
    { id: 'pollo', name: 'Pollo', summary: 'I curry pi\u00f9 amati, dal butter chicken al tikka masala.' },
    { id: 'agnello', name: 'Agnello', summary: 'Agnello tenero in salse speziate, curry, spinaci e kofta.' },
    { id: 'gamberi', name: 'Gamberi', summary: 'Gamberi al cocco e jalfrezi con aglio e zenzero.' },
    { id: 'verdure', name: 'Verdure e legumi', summary: 'Dal, ceci, paneer e verdure: tutto vegetariano.' },
    { id: 'pane', name: 'Pane e naan', summary: 'Naan e chapati cotti al momento, semplici o ripieni.' },
    { id: 'biryani', name: 'Riso e biryani', summary: 'Riso basmati profumato al cardamomo e biryani speziati.' },
    { id: 'dolci', name: 'Dolci', summary: 'Gulab jamun, ras malai e dolci al cocco e mango.' },
    { id: 'bevande', name: 'Bevande, birre e vini', summary: 'Lassi, birre indiane Cobra e Kingfisher, vini piemontesi e indiani.' },
  ],
  items,
};

