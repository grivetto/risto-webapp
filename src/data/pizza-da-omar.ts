import type { OptionGroup, RestaurantConfig } from '../types';

/**
 * Pizza da Omar, Via Michele Lessona 41/C, Torino.
 * Locale pilota con cui è stata sviluppata l'applicazione.
 */

const SAUCE_GROUP: OptionGroup = {
  id: 'salse',
  label: 'Salse nel piatto o nel pane',
  type: 'single',
  required: true,
  defaultOptionId: 'yogurt-piccante',
  options: [
    { id: 'yogurt-piccante', label: 'Yogurt e piccante (classico)', priceDelta: 0 },
    { id: 'solo-yogurt', label: 'Solo salsa yogurt bianca', priceDelta: 0 },
    { id: 'solo-piccante', label: 'Solo salsa piccante harissa', priceDelta: 0 },
    { id: 'senza-salse', label: 'Senza salse', priceDelta: 0 },
  ],
};

const KEBAB_EXTRAS_GROUP: OptionGroup = {
  id: 'variazioni-kebab',
  label: 'Variazioni ingredienti',
  type: 'multi',
  options: [
    { id: 'senza-cipolla', label: 'Senza cipolla', priceDelta: 0 },
    { id: 'patatine-dentro', label: 'Aggiungi patatine dentro', priceDelta: 1.0 },
    { id: 'extra-carne', label: 'Doppia carne kebab', priceDelta: 2.5 },
    { id: 'feta', label: 'Formaggio fuso extra', priceDelta: 1.0 },
  ],
};

const BREAD_GROUP: OptionGroup = {
  id: 'formato-pane',
  label: 'Scelta pane',
  type: 'single',
  required: true,
  defaultOptionId: 'piadina',
  options: [
    { id: 'piadina', label: 'Piadina arrotolata calda', priceDelta: 0 },
    { id: 'panino', label: 'Panino arabo al forno', priceDelta: 0 },
  ],
};

const DRINK_GROUP: OptionGroup = {
  id: 'bibita-menu',
  label: 'Bibita da 33 cl inclusa',
  type: 'single',
  required: true,
  defaultOptionId: 'coca-cola',
  options: [
    { id: 'coca-cola', label: 'Coca-Cola 33 cl', priceDelta: 0 },
    { id: 'coca-zero', label: 'Coca-Cola Zero 33 cl', priceDelta: 0 },
    { id: 'fanta', label: 'Fanta Aranciata 33 cl', priceDelta: 0 },
    { id: 'sprite', label: 'Sprite 33 cl', priceDelta: 0 },
    { id: 'ayran', label: 'Ayran allo yogurt 25 cl', priceDelta: 0 },
  ],
};

const PIZZA_EXTRAS_GROUP: OptionGroup = {
  id: 'impasto-extra',
  label: 'Cottura e aggiunte',
  type: 'multi',
  options: [
    { id: 'ben-cotta', label: 'Cottura ben dorata', priceDelta: 0 },
    { id: 'tagliata', label: 'Già tagliata a spicchi', priceDelta: 0 },
    { id: 'bufala', label: 'Mozzarella doppia', priceDelta: 1.5 },
    { id: 'olio-piccante', label: 'Olio piccante a parte', priceDelta: 0 },
  ],
};

export const PIZZA_DA_OMAR: RestaurantConfig = {
    slug: 'pizza-da-omar',
    orderPrefix: 'OMR',
    name: 'Pizza da Omar',
    subtitle:
      'Dal forno a pietra e dallo spiedo caldo di Via Michele Lessona: pizze classiche, pizza al tegamino torinese, kebab e tacos piastrati consegnati caldi a domicilio.',
    address: 'Via Michele Lessona 41/C',
    district: 'Parella · Pozzo Strada',
    city: 'Torino',
    deliveryFee: 2.0,
    freeDeliveryThreshold: 22.0,
    minOrder: 9.0,
    prepWindowMinutes: [25, 35],
    deliveryZones: [
      'Parella / Via Lessona',
      'Pozzo Strada / Massaua',
      'Campidoglio / Cit Turin',
      'Aeronautica / Collegno',
      'Lucento',
    ],
    deliveryZoneMinutes: {
      'Parella / Via Lessona': 8,
      'Pozzo Strada / Massaua': 11,
      'Campidoglio / Cit Turin': 15,
      'Aeronautica / Collegno': 20,
      'Lucento': 17,
    },
    branding: {
      documentTitle: 'Pizza da Omar · Via Michele Lessona 41/C, Torino | Pizza, Tegamino & Kebab a domicilio',
      shortLocation: 'Via Michele Lessona 41/C · Torino (Parella)',
      searchPlaceholder: 'Cerca pizza, kebab, tegamino…',
      theme: {
        googleFontsHref:
          'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
        fontDisplay: '"Fraunces", Georgia, serif',
        fontBody: '"Plus Jakarta Sans", system-ui, sans-serif',
        canvas: '#fbf7f0',
        subtle: '#f4ede2',
        heroBg: '#18120e',
        heroGlow: '#2d1c13',
        accent: '#d93f1c',
        accentHover: '#be3212',
        accentSoft: '#fdece7',
        accentBorder: '#f5bfb0',
        accentShadow: 'rgba(217, 63, 28, 0.36)',
        gold: '#d98a16',
        goldSoft: '#fef5e4',
        goldInk: '#855105',
      },
      hero: {
        status: 'Forno a pietra e spiedo attivi · Consegna diretta',
        title: 'Pizza fumante, tegamino torinese e kebab fatto a regola d’arte.',
        lead: 'Dal forno a pietra e dallo spiedo caldo di Via Michele Lessona: pizze classiche, pizza al tegamino torinese, kebab e tacos piastrati consegnati caldi a domicilio.',
        image: '/images/pizza-da-omar/hero-feast.jpg',
        imageAlt: 'Pizza margherita, piadina kebab, patatine e salse di Pizza da Omar',
        captionTitle: 'Pizza da Omar · Via Michele Lessona 41/C',
        captionSub: 'Preparato espresso e consegnato in borsa termica sigillata',
        badge: 'Halal & Forno Tradizionale',
        metrics: [
          { icon: 'clock', label: 'Consegna rapida', value: '25 – 35 min', sub: 'Parella e Torino ovest' },
          { icon: 'truck', label: 'Spedizione', value: 'Gratis da € 22', sub: 'Altrimenti solo € 2,00' },
          { icon: 'flame', label: 'Specialità', value: 'Forno & Spiedo', sub: 'Impasto a doppia lievitazione' },
        ],
        primaryCta: 'Scegli i piatti dal menù',
        secondaryCta: { label: 'Vedi i Menù Completi da € 10,50', categoryId: 'menu' },
      },
      emptyTray: {
        title: 'Il vassoio aspetta il tuo pasto',
        text: 'Scegli una pizza fumante, un tegamino torinese o una piadina kebab per comporre il tuo ordine a domicilio.',
        cta: 'Scopri i menù completi',
        categoryId: 'menu',
      },
      kitchen: { prepText: 'Pizze nel forno, kebab allo spiedo.', pickupPoint: 'Via Michele Lessona 41/C' },
      footer: {
        title: 'Pizza da Omar · Pizzeria, Tegamino, Kebab & Tacos',
        line: 'Via Michele Lessona 41/C, 10145 Torino (Parella / Pozzo Strada) · Consegna rapida con corriere dedicato',
      },
      couriers: [
        { firstName: 'Karim', vehicle: 'Scooter termico elettrico', dispatchNote: 'Ritiro al banco con borsa termica sigillata.' },
        { firstName: 'Matteo', vehicle: 'Cargo bike termica', dispatchNote: 'Partenza diretta dal forno verso il citofono.' },
        { firstName: 'Youssef', vehicle: 'Scooter 125 con bauletto caldo', dispatchNote: 'Consegna dedicata senza tappe intermedie.' },
      ],
    },
    categories: [
      {
        id: 'kebab',
        name: 'Kebab e tacos',
        summary: 'Carne arrostita allo spiedo verticale, verdure tagliate fresche ogni giorno e salse fatte in casa.',
      },
      {
        id: 'menu',
        name: 'Menù completi',
        summary: 'Il pasto completo più conveniente: piatto principale, patatine fritte dorate e bibita fresca inclusa.',
      },
      {
        id: 'pizze',
        name: 'Pizze al forno',
        summary: 'Impasto a lunga maturazione steso a mano, cotto su pietra refrattaria con fior di latte filante.',
      },
      {
        id: 'tegamino',
        name: 'Tegamino e farinata',
        summary: 'La storica tradizione torinese a doppia lievitazione nel padellino di ferro e farinata di ceci.',
      },
      {
        id: 'fritti-bevande',
        name: 'Fritti e bevande',
        summary: 'Patatine croccanti, falafel speziati alle erbe, sfizi dorati e bibite ben fredde.',
      },
    ],
    items: [
      {
        id: 'piadina-kebab',
        categoryId: 'kebab',
        name: 'Piadina Kebab Artigianale',
        description:
          'Carne kebab rosolata allo spiedo, insalata croccante, pomodoro maturo, cipolla rossa e doppia salsa in piadina scaldata sulla piastra.',
        price: 7.5,
        image: '/images/pizza-da-omar/kebab-wrap.jpg',
        featured: true,
        tags: ['Più richiesto', 'Halal'],
        optionGroups: [SAUCE_GROUP, KEBAB_EXTRAS_GROUP],
      },
      {
        id: 'panino-kebab',
        categoryId: 'kebab',
        name: 'Panino Kebab nel Pane Arabo',
        description:
          'Pane arabo sfornato caldo e croccante fuori, farcito con carne kebab allo spiedo, verdure fresche e salse a scelta.',
        price: 7.5,
        image: '/images/pizza-da-omar/kebab-wrap.jpg',
        tags: ['Pane caldo', 'Halal'],
        optionGroups: [SAUCE_GROUP, KEBAB_EXTRAS_GROUP],
      },
      {
        id: 'tacos-kebab',
        categoryId: 'kebab',
        name: 'Tacos Francese Piastrato',
        description:
          'Tortilla maxi ripiegata e grigliata sulla piastra con carne kebab, patatine interne, salsa formaggio fuso e salsa a scelta.',
        price: 9.5,
        image: '/images/pizza-da-omar/tacos-kebab.jpg',
        featured: true,
        tags: ['Specialità', 'Halal'],
        optionGroups: [SAUCE_GROUP, KEBAB_EXTRAS_GROUP],
      },
      {
        id: 'piatto-kebab',
        categoryId: 'kebab',
        name: 'Piatto Kebab Ricco',
        description:
          'Porzione abbondante al piatto con carne kebab, patatine fritte dorate, insalata mista, pomodoro, cipolla e pane arabo caldo a parte.',
        price: 10.0,
        image: '/images/pizza-da-omar/kebab-wrap.jpg',
        tags: ['Porzione maxi', 'Halal'],
        optionGroups: [SAUCE_GROUP, KEBAB_EXTRAS_GROUP],
      },
      {
        id: 'piadina-falafel',
        categoryId: 'kebab',
        name: 'Piadina Falafel alle Erbe',
        description:
          'Polpette di ceci, prezzemolo e cumino fritte al momento con insalata, pomodoro, cipolla rossa e cremosa salsa yogurt.',
        price: 7.0,
        image: '/images/pizza-da-omar/fritti-falafel.jpg',
        tags: ['Vegetariano'],
        optionGroups: [SAUCE_GROUP],
      },
      {
        id: 'menu-kebab-pane',
        categoryId: 'menu',
        name: 'Menù Piadina o Panino Kebab',
        description:
          'Piadina o panino kebab farcito a piacere, accompagnato da porzione di patatine fritte calde e bibita da 33 cl.',
        price: 11.5,
        image: '/images/pizza-da-omar/hero-feast.jpg',
        featured: true,
        tags: ['Più ordinato', 'Completo'],
        optionGroups: [BREAD_GROUP, SAUCE_GROUP, DRINK_GROUP],
      },
      {
        id: 'menu-piatto-kebab',
        categoryId: 'menu',
        name: 'Menù Piatto Kebab',
        description:
          'Piatto kebab completo con verdure fresche, patatine fritte croccanti, pane arabo caldo e bibita da 33 cl inclusa.',
        price: 12.5,
        image: '/images/pizza-da-omar/kebab-wrap.jpg',
        tags: ['Completo'],
        optionGroups: [SAUCE_GROUP, DRINK_GROUP],
      },
      {
        id: 'menu-pizza-kebab',
        categoryId: 'menu',
        name: 'Menù Pizza Kebab',
        description:
          'Pizza kebab intera cotta su pietra con fior di latte e salse, servita con patatine fritte e bibita da 33 cl.',
        price: 14.0,
        image: '/images/pizza-da-omar/pizza-kebab.jpg',
        featured: true,
        tags: ['Forno e spiedo', 'Completo'],
        optionGroups: [SAUCE_GROUP, DRINK_GROUP],
      },
      {
        id: 'menu-margherita',
        categoryId: 'menu',
        name: 'Menù Pizza Margherita',
        description:
          'Pizza margherita classica sfornata fumante, vaschetta di patatine fritte e bibita fresca da 33 cl.',
        price: 10.5,
        image: '/images/pizza-da-omar/pizza-margherita.jpg',
        tags: ['Vegetariano', 'Completo'],
        optionGroups: [PIZZA_EXTRAS_GROUP, DRINK_GROUP],
      },
      {
        id: 'pizza-kebab',
        categoryId: 'pizze',
        name: 'Pizza Kebab Omar',
        description:
          'Pomodoro, mozzarella fior di latte, carne kebab allo spiedo, insalata fresca, cipolla dolce e doppia salsa a fine cottura.',
        price: 10.0,
        image: '/images/pizza-da-omar/pizza-kebab.jpg',
        featured: true,
        tags: ['Firma della casa', 'Halal'],
        optionGroups: [SAUCE_GROUP, PIZZA_EXTRAS_GROUP],
      },
      {
        id: 'pizza-margherita',
        categoryId: 'pizze',
        name: 'Pizza Margherita Verace',
        description:
          'Passata di pomodoro italiano, mozzarella fior di latte filante, giro d’olio extravergine e basilico fresco.',
        price: 6.0,
        image: '/images/pizza-da-omar/pizza-margherita.jpg',
        tags: ['Vegetariano'],
        optionGroups: [PIZZA_EXTRAS_GROUP],
      },
      {
        id: 'pizza-diavola',
        categoryId: 'pizze',
        name: 'Pizza Diavola Piccante',
        description:
          'Passata di pomodoro, mozzarella fior di latte e salame piccante croccante in cottura.',
        price: 7.5,
        image: '/images/pizza-da-omar/pizza-margherita.jpg',
        tags: ['Piccante'],
        optionGroups: [PIZZA_EXTRAS_GROUP],
      },
      {
        id: 'pizza-prosciutto-funghi',
        categoryId: 'pizze',
        name: 'Pizza Prosciutto e Funghi',
        description:
          'Passata di pomodoro, mozzarella fior di latte, prosciutto cotto scelto e funghi champignon.',
        price: 8.0,
        image: '/images/pizza-da-omar/pizza-margherita.jpg',
        tags: ['Classica'],
        optionGroups: [PIZZA_EXTRAS_GROUP],
      },
      {
        id: 'pizza-tonno-cipolla',
        categoryId: 'pizze',
        name: 'Pizza Tonno e Cipolla Rossa',
        description:
          'Passata di pomodoro, mozzarella fior di latte, filetti di tonno e cipolla rossa caramellata in forno.',
        price: 8.0,
        image: '/images/pizza-da-omar/pizza-margherita.jpg',
        tags: ['Saporita'],
        optionGroups: [PIZZA_EXTRAS_GROUP],
      },
      {
        id: 'pizza-wurstel-patatine',
        categoryId: 'pizze',
        name: 'Pizza Würstel e Patatine',
        description:
          'Passata di pomodoro, mozzarella fior di latte, rondelle di würstel e patatine fritte dorate.',
        price: 8.0,
        image: '/images/pizza-da-omar/pizza-kebab.jpg',
        tags: ['Amatissima'],
        optionGroups: [PIZZA_EXTRAS_GROUP],
      },
      {
        id: 'tegamino-margherita',
        categoryId: 'tegamino',
        name: 'Pizza al Tegamino Margherita',
        description:
          'Impasto soffice torinese a doppia lievitazione cotto nel padellino di ferro con bordo dorato e croccante.',
        price: 7.0,
        image: '/images/pizza-da-omar/tegamino-farinata.jpg',
        featured: true,
        tags: ['Tradizione Torino', 'Vegetariano'],
        optionGroups: [PIZZA_EXTRAS_GROUP],
      },
      {
        id: 'tegamino-omar',
        categoryId: 'tegamino',
        name: 'Tegamino Farcito Omar',
        description:
          'Base alta al tegamino con pomodoro, fior di latte, carne kebab allo spiedo e leggera salsa allo yogurt.',
        price: 9.5,
        image: '/images/pizza-da-omar/tegamino-farinata.jpg',
        tags: ['Tradizione Torino'],
        optionGroups: [SAUCE_GROUP],
      },
      {
        id: 'farinata-ceci',
        categoryId: 'tegamino',
        name: 'Farinata Calda di Ceci',
        description:
          'Sottile e croccante sui bordi, cotta in teglia con farina di ceci, olio extravergine e pepe nero macinato.',
        price: 5.5,
        image: '/images/pizza-da-omar/tegamino-farinata.jpg',
        tags: ['Vegetariano'],
      },
      {
        id: 'patatine-fritte',
        categoryId: 'fritti-bevande',
        name: 'Patatine Fritte Croccanti',
        description: 'Vaschetta grande di patatine dorate fritte al momento con sale fino.',
        price: 3.5,
        image: '/images/pizza-da-omar/fritti-falafel.jpg',
        tags: ['Vegetariano'],
        optionGroups: [
          {
            id: 'salsa-patatine',
            label: 'Salsa in accompagnamento',
            type: 'single',
            defaultOptionId: 'nessuna',
            options: [
              { id: 'nessuna', label: 'Solo sale', priceDelta: 0 },
              { id: 'ketchup-maio', label: 'Bustine ketchup e maionese', priceDelta: 0 },
              { id: 'salsa-yogurt', label: 'Vaschetta salsa yogurt', priceDelta: 0.5 },
            ],
          },
        ],
      },
      {
        id: 'falafel-box',
        categoryId: 'fritti-bevande',
        name: 'Falafel Dorati (5 pezzi)',
        description:
          'Cinque polpette speziate di ceci, coriandolo e cumino servite calde con salsa bianca allo yogurt.',
        price: 4.5,
        image: '/images/pizza-da-omar/fritti-falafel.jpg',
        tags: ['Vegetariano'],
      },
      {
        id: 'fritti-misti',
        categoryId: 'fritti-bevande',
        name: 'Gran Fritto Misto',
        description:
          'Selezione sfiziosa di olive ascolane ripiene, crocchette di patate e anelli di cipolla.',
        price: 5.5,
        image: '/images/pizza-da-omar/fritti-falafel.jpg',
        tags: ['Sfizio caldo'],
      },
      {
        id: 'ayran',
        categoryId: 'fritti-bevande',
        name: 'Ayran Fresco (25 cl)',
        description: 'Bevanda tradizionale dissetante allo yogurt leggermente salata, perfetta con il kebab.',
        price: 2.5,
        image: '/images/pizza-da-omar/fritti-falafel.jpg',
        tags: ['Bevanda'],
      },
      {
        id: 'bibita-lattina',
        categoryId: 'fritti-bevande',
        name: 'Bibita in Lattina (33 cl)',
        description: 'Lattina ghiacciata da 33 cl a scelta tra i gusti disponibili.',
        price: 2.5,
        image: '/images/pizza-da-omar/hero-feast.jpg',
        tags: ['Bevanda'],
        optionGroups: [DRINK_GROUP],
      },
      {
        id: 'acqua-50',
        categoryId: 'fritti-bevande',
        name: 'Acqua Minerale (50 cl)',
        description: 'Bottiglietta da mezzo litro naturale o frizzante.',
        price: 1.5,
        image: '/images/pizza-da-omar/hero-feast.jpg',
        tags: ['Bevanda'],
        optionGroups: [
          {
            id: 'tipo-acqua',
            label: 'Preferenza',
            type: 'single',
            defaultOptionId: 'naturale',
            options: [
              { id: 'naturale', label: 'Acqua naturale', priceDelta: 0 },
              { id: 'frizzante', label: 'Acqua frizzante', priceDelta: 0 },
            ],
          },
        ],
      },
    ],
  };
