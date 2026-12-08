import type { MenuItem, OptionGroup, RestaurantConfig } from '../types';

/**
 * Pizza Kebab Campanella, Piazza Tommaso Campanella 15/B, 10146 Torino.
 * Menù ufficiale, prezzi (39 pizze in 3 formati + 59 specialità), foto, orari e contatti
 * presi da https://campanellapizzakebab.it/ (dicembre 2026).
 */

const SAUCE_GROUP: OptionGroup = {
  id: 'salse',
  label: 'Salse a scelta',
  type: 'single',
  required: true,
  defaultOptionId: 'yogurt-piccante',
  options: [
    { id: 'yogurt-piccante', label: 'Yogurt e piccante (classico)', priceDelta: 0 },
    { id: 'solo-yogurt', label: 'Solo salsa yogurt bianca', priceDelta: 0 },
    { id: 'solo-piccante', label: 'Solo salsa piccante', priceDelta: 0 },
    { id: 'maionese-ketchup', label: 'Maionese e ketchup', priceDelta: 0 },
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
    { id: 'formaggio-fuso', label: 'Formaggio fuso extra', priceDelta: 1.0 },
  ],
};

const PIZZA_EXTRAS_GROUP: OptionGroup = {
  id: 'impasto-extra',
  label: 'Cottura e aggiunte',
  type: 'multi',
  options: [
    { id: 'ben-cotta', label: 'Cottura ben dorata', priceDelta: 0 },
    { id: 'tagliata', label: 'Già tagliata a spicchi', priceDelta: 0 },
    { id: 'doppia-mozzarella', label: 'Mozzarella doppia', priceDelta: 1.5 },
    { id: 'olio-piccante', label: 'Olio piccante a parte', priceDelta: 0 },
  ],
};

const items: MenuItem[] = [
  {
    "id": "pizza-marinara",
    "categoryId": "pizze",
    "name": "Marinara",
    "description": "Pomodoro, aglio, origano.",
    "price": 5.0,
    "image": "/images/campanella-pizza-kebab/pizza_marinara.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 4,00)",
            "priceDelta": -1.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 8.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-stracchino-e-rucola",
    "categoryId": "pizze",
    "name": "Stracchino e Rucola",
    "description": "Mozzarella, stracchino, rucola.",
    "price": 8.5,
    "image": "/images/campanella-pizza-kebab/pizza_stracchino_rucola.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 9.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-margherita",
    "categoryId": "pizze",
    "name": "Margherita",
    "description": "Pomodoro, mozzarella, basilico.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/pizza_margherita.jpg",
    "featured": true,
    "tags": [
      "Più richiesta",
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 4,50)",
            "priceDelta": -1.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-cipolla",
    "categoryId": "pizze",
    "name": "Cipolla",
    "description": "Pomodoro, mozzarella, cipolla, origano.",
    "price": 7.0,
    "image": "/images/campanella-pizza-kebab/pizza_cipolla.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-funghi",
    "categoryId": "pizze",
    "name": "Funghi",
    "description": "Pomodori, mozzarella, funghi.",
    "price": 7.0,
    "image": "/images/campanella-pizza-kebab/pizza_funghi.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-greca",
    "categoryId": "pizze",
    "name": "Greca",
    "description": "Pomodoro, mozzarella, olive.",
    "price": 7.0,
    "image": "/images/campanella-pizza-kebab/pizza_greca.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-melanzana",
    "categoryId": "pizze",
    "name": "Melanzana",
    "description": "Pomodoro, mozzarella, melanzana.",
    "price": 7.0,
    "image": "/images/campanella-pizza-kebab/pizza_ortolana.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-napoletana",
    "categoryId": "pizze",
    "name": "Napoletana",
    "description": "Pomodoro, mozzarella, acciughe.",
    "price": 7.0,
    "image": "/images/campanella-pizza-kebab/pizza_napoli.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-patate",
    "categoryId": "pizze",
    "name": "Patate",
    "description": "Pomodoro, mozzarella, patatine fritte*.",
    "price": 7.0,
    "image": "/images/campanella-pizza-kebab/pizza_patate.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-wurstel",
    "categoryId": "pizze",
    "name": "Wurstel",
    "description": "Pomodoro, mozzarella, wurstel.",
    "price": 7.0,
    "image": "/images/campanella-pizza-kebab/pizza_wurstel.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-diavola",
    "categoryId": "pizze",
    "name": "Diavola",
    "description": "Pomodoro, mozzarella, salamino piccante.",
    "price": 7.0,
    "image": "/images/campanella-pizza-kebab/pizza_diavola.jpg",
    "featured": true,
    "tags": [
      "Piccante"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-friarelli",
    "categoryId": "pizze",
    "name": "Friarelli",
    "description": "Pomodoro, mozzarella, friarelli.",
    "price": 7.5,
    "image": "/images/campanella-pizza-kebab/pizza_friarielli.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,50)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-gorgo",
    "categoryId": "pizze",
    "name": "Gorgo",
    "description": "Pomodoro, mozzarella, gorgo.",
    "price": 7.0,
    "image": "/images/campanella-pizza-kebab/pizza_4formaggi.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-bismark",
    "categoryId": "pizze",
    "name": "Bismark",
    "description": "Pomodoro, mozzarella, prosciutto cotto, uovo.",
    "price": 8.5,
    "image": "/images/campanella-pizza-kebab/pizza_bismark.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-bufala",
    "categoryId": "pizze",
    "name": "Bufala",
    "description": "Pomodoro, mozzarella di bufala.",
    "price": 8.5,
    "image": "/images/campanella-pizza-kebab/pizza_margherita.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-italia",
    "categoryId": "pizze",
    "name": "Italia",
    "description": "Pomodoro fresco, mozzarella, rucola.",
    "price": 8.0,
    "image": "/images/campanella-pizza-kebab/pizza_campanella.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,50)",
            "priceDelta": -2.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-parmigiana",
    "categoryId": "pizze",
    "name": "Parmigiana",
    "description": "Pomodoro, mozzarella, melanzane, parmigiano.",
    "price": 8.0,
    "image": "/images/campanella-pizza-kebab/pizza_parmigiana.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-salsiccia",
    "categoryId": "pizze",
    "name": "Salsiccia",
    "description": "Pomodoro, mozzarella, salsiccia.",
    "price": 7.0,
    "image": "/images/campanella-pizza-kebab/pizza_salsiccia.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,50)",
            "priceDelta": -1.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-tonno-e-cipolla",
    "categoryId": "pizze",
    "name": "Tonno e Cipolla",
    "description": "Pomodoro, mozzarella, tonno, cipolla.",
    "price": 8.0,
    "image": "/images/campanella-pizza-kebab/pizza_cipolla.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-parma",
    "categoryId": "pizze",
    "name": "Parma",
    "description": "Pomodoro, mozzarella, crudo.",
    "price": 8.0,
    "image": "/images/campanella-pizza-kebab/pizza_campanella.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-vegetariana",
    "categoryId": "pizze",
    "name": "Vegetariana",
    "description": "Pomodoro, mozzarella, verdure grigliate.",
    "price": 8.5,
    "image": "/images/campanella-pizza-kebab/pizza_ortolana.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-gustosa",
    "categoryId": "pizze",
    "name": "Gustosa",
    "description": "Pomodoro, mozzarella, fontina, melanzane.",
    "price": 8.5,
    "image": "/images/campanella-pizza-kebab/pizza_parmigiana.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-pugliese",
    "categoryId": "pizze",
    "name": "Pugliese",
    "description": "Pomodoro, mozzarella, cipolla, gorgonzola.",
    "price": 8.5,
    "image": "/images/campanella-pizza-kebab/pizza_cipolla.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-cotto",
    "categoryId": "pizze",
    "name": "Cotto",
    "description": "Pomodoro, mozzarella, prosciutto cotto.",
    "price": 7.0,
    "image": "/images/campanella-pizza-kebab/pizza_cotto.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 5,00)",
            "priceDelta": -2.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-siciliana",
    "categoryId": "pizze",
    "name": "Siciliana",
    "description": "Pomodoro, mozz., olive, capperi, acciughe.",
    "price": 9.0,
    "image": "/images/campanella-pizza-kebab/pizza_napoli.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -3.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-valdostana",
    "categoryId": "pizze",
    "name": "Valdostana",
    "description": "Pomodoro, mozzarella, cotto, fontina.",
    "price": 9.0,
    "image": "/images/campanella-pizza-kebab/pizza_cotto.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -3.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-simpatica",
    "categoryId": "pizze",
    "name": "Simpatica",
    "description": "Pomodoro, mozzarella, fontina, funghi, olive, gorgo.",
    "price": 9.5,
    "image": "/images/campanella-pizza-kebab/pizza_4formaggi.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,50)",
            "priceDelta": -3.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 12.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-4-stagioni",
    "categoryId": "pizze",
    "name": "4 Stagioni",
    "description": "Pomodoro, mozz., funghi, carciofini, cotto, olive.",
    "price": 9.0,
    "image": "/images/campanella-pizza-kebab/pizza_quattro_stagioni.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -3.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 12.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-4-formaggi",
    "categoryId": "pizze",
    "name": "4 Formaggi",
    "description": "Pomodoro, mozzarella, formaggi misti.",
    "price": 9.0,
    "image": "/images/campanella-pizza-kebab/pizza_4formaggi.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -3.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 12.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-capricciosa",
    "categoryId": "pizze",
    "name": "Capricciosa",
    "description": "Pom., mozz., pros. cotto, funghi, carciof., olive, salame piccante.",
    "price": 9.5,
    "image": "/images/campanella-pizza-kebab/pizza_capricciosa.jpg",
    "featured": false,
    "tags": [
      "Piccante"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,50)",
            "priceDelta": -3.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 12.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-americana",
    "categoryId": "pizze",
    "name": "Americana",
    "description": "Pomodoro, mozzarella, wurstel, patatine fritte*.",
    "price": 8.5,
    "image": "/images/campanella-pizza-kebab/pizza_americana.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-gorgo-e-noci",
    "categoryId": "pizze",
    "name": "Gorgo e Noci",
    "description": "Pomodoro, mozzarella, gorgo, noci.",
    "price": 8.5,
    "image": "/images/campanella-pizza-kebab/pizza_gorgonzola_pere.jpg",
    "featured": false,
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-salsiccia-e-friarelli",
    "categoryId": "pizze",
    "name": "Salsiccia e Friarelli",
    "description": "Pomodoro, mozzarella, salsiccia, friarelli.",
    "price": 9.5,
    "image": "/images/campanella-pizza-kebab/pizza_friarielli.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,50)",
            "priceDelta": -3.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 12.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-speck-e-gorgonzola",
    "categoryId": "pizze",
    "name": "Speck e Gorgonzola",
    "description": "Pomodoro, mozzarella, speck, gorgo.",
    "price": 8.5,
    "image": "/images/campanella-pizza-kebab/pizza_speck_brie.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-viziosa",
    "categoryId": "pizze",
    "name": "Viziosa",
    "description": "Pomodoro, mozzarella, prosciutto crudo, fontina.",
    "price": 7.5,
    "image": "/images/campanella-pizza-kebab/pizza_speck_brie.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -1.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 10.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-4-salumi",
    "categoryId": "pizze",
    "name": "4 Salumi",
    "description": "Pom., mozz., salame picc., cotto, wurstel, salsiccia.",
    "price": 9.5,
    "image": "/images/campanella-pizza-kebab/pizza_diavola.jpg",
    "featured": false,
    "tags": [
      "Piccante"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -3.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 12.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-prosciutto-e-funghi",
    "categoryId": "pizze",
    "name": "Prosciutto e Funghi",
    "description": "Pomodoro, mozzarella, prosciutto, funghi.",
    "price": 8.5,
    "image": "/images/campanella-pizza-kebab/pizza_prosciutto_funghi.jpg",
    "featured": false,
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,00)",
            "priceDelta": -2.5
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 11.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-pizza-kebab-completa",
    "categoryId": "pizze",
    "name": "Pizza Kebab Completa",
    "description": "Pom., mozz., carne di kebab*, insalata, cipolla, salse.",
    "price": 10.0,
    "image": "/images/campanella-pizza-kebab/pizza_kebab.jpg",
    "featured": true,
    "tags": [
      "Più richiesta"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 7,00)",
            "priceDelta": -3.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 12.0
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "pizza-campanella",
    "categoryId": "pizze",
    "name": "Campanella",
    "description": "Pom.fresco, mozzarella, crudo, rucola, scaglie di grana.",
    "price": 9.5,
    "image": "/images/campanella-pizza-kebab/pizza_campanella.jpg",
    "featured": true,
    "tags": [
      "Firma della casa"
    ],
    "optionGroups": [
      {
        "id": "formato-pizza",
        "label": "Formato pizza",
        "type": "single",
        "required": true,
        "defaultOptionId": "normale",
        "options": [
          {
            "id": "mini",
            "label": "Mini (€ 6,50)",
            "priceDelta": -3.0
          },
          {
            "id": "normale",
            "label": "Normale (classica)",
            "priceDelta": 0
          },
          {
            "id": "maxi",
            "label": "Maxi famiglia",
            "priceDelta": 12.5
          }
        ]
      },
      PIZZA_EXTRAS_GROUP
    ]
  },
  {
    "id": "panino-kebab",
    "categoryId": "panini",
    "name": "Panino Kebab",
    "description": "Kebab*, insalata, pomodoro, salse a scelta.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/panino_kebab.jpg",
    "tags": [
      "Più richiesto"
    ],
    "featured": true,
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      },
      SAUCE_GROUP,
      KEBAB_EXTRAS_GROUP
    ]
  },
  {
    "id": "rotolo-kebab",
    "categoryId": "panini",
    "name": "Rotolo Kebab",
    "description": "Kebab*, insalata, pomodoro, salse a scelta.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/panino_kebab.jpg",
    "tags": [
      "Più richiesto"
    ],
    "featured": true,
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      },
      SAUCE_GROUP,
      KEBAB_EXTRAS_GROUP
    ]
  },
  {
    "id": "panino-chicken",
    "categoryId": "panini",
    "name": "Panino Chicken",
    "description": "Burger di pollo*, insalata, pomodoro, formaggio, salse.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/panino_chicken.jpg",
    "tags": [],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      },
      SAUCE_GROUP
    ]
  },
  {
    "id": "rotolo-kebab-big",
    "categoryId": "panini",
    "name": "Rotolo Kebab Big",
    "description": "Kebab*, insalata, pomodoro, salse a scelta (Maxi formato).",
    "price": 11.0,
    "image": "/images/campanella-pizza-kebab/panino_kebab.jpg",
    "tags": [],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      },
      SAUCE_GROUP,
      KEBAB_EXTRAS_GROUP
    ]
  },
  {
    "id": "hot-dog",
    "categoryId": "panini",
    "name": "Hot Dog",
    "description": "Wurstel, pomodoro, insalata, salse a scelta.",
    "price": 5.0,
    "image": "/images/campanella-pizza-kebab/hot_dog.jpg",
    "tags": [],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      },
      SAUCE_GROUP
    ]
  },
  {
    "id": "cheeseburger",
    "categoryId": "panini",
    "name": "Cheeseburger",
    "description": "Burger vitello, insalata, pomodoro, formaggio, salse.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/panino_kebab.jpg",
    "tags": [],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      },
      SAUCE_GROUP
    ]
  },
  {
    "id": "falafel-panino-o-rotolo",
    "categoryId": "panini",
    "name": "Falafel Panino o Rotolo",
    "description": "Falafel, pomodoro, insalata, salse a scelta.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/piatto_falafel.jpg",
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      },
      SAUCE_GROUP,
      KEBAB_EXTRAS_GROUP
    ]
  },
  {
    "id": "doppio-cheeseburger",
    "categoryId": "panini",
    "name": "Doppio Cheeseburger",
    "description": "2 burger vitello, doppio formaggio, insalata, pomodoro, salse.",
    "price": 7.5,
    "image": "/images/campanella-pizza-kebab/panino_kebab.jpg",
    "tags": [],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 2.5
          }
        ]
      },
      SAUCE_GROUP
    ]
  },
  {
    "id": "menu-margherita",
    "categoryId": "sfiziosita",
    "name": "Menù Margherita",
    "description": "Pizza Margherita + patatine fritte + bibita a scelta.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/pizza_margherita.jpg",
    "tags": [],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      }
    ]
  },
  {
    "id": "nuggets-6-pz",
    "categoryId": "sfiziosita",
    "name": "Nuggets (6 pz)",
    "description": "6 bocconcini dorati di pollo croccante*.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/chicken_nuggets.jpg",
    "tags": [],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      }
    ]
  },
  {
    "id": "crispy-snack-10-pz",
    "categoryId": "sfiziosita",
    "name": "Crispy Snack (10 pz)",
    "description": "10 sfiziosi bocconcini croccanti*.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/chicken_nuggets.jpg",
    "tags": [],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      }
    ]
  },
  {
    "id": "mozzarella-finger-6-pz",
    "categoryId": "sfiziosita",
    "name": "Mozzarella Finger (6 pz)",
    "description": "6 bastoncini di mozzarella filante dorati*.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/mozzarella_fingers.jpg",
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      }
    ]
  },
  {
    "id": "cheese-nuggets-6-pz",
    "categoryId": "sfiziosita",
    "name": "Cheese Nuggets (6 pz)",
    "description": "6 bocconcini dorati ripieni di formaggio filante*.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/chicken_nuggets.jpg",
    "tags": [],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      }
    ]
  },
  {
    "id": "insalata",
    "categoryId": "sfiziosita",
    "name": "Insalata",
    "description": "Insalata mista fresca con pomodori, mais, olive e carote.",
    "price": 7.0,
    "image": "/images/campanella-pizza-kebab/insalatona.jpg",
    "tags": [
      "Vegetariano"
    ]
  },
  {
    "id": "piatto-kebab",
    "categoryId": "piatti",
    "name": "Piatto Kebab",
    "description": "Carne di kebab*, patatine fritte, insalata mista e salse.",
    "price": 10.0,
    "image": "/images/campanella-pizza-kebab/kebab_piatto.jpg",
    "tags": [
      "Più richiesto"
    ],
    "featured": true,
    "optionGroups": [
      SAUCE_GROUP
    ]
  },
  {
    "id": "piatto-falafel",
    "categoryId": "piatti",
    "name": "Piatto Falafel",
    "description": "Falafel dorati*, patatine fritte, insalata mista e salse.",
    "price": 9.0,
    "image": "/images/campanella-pizza-kebab/piatto_falafel.jpg",
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      SAUCE_GROUP
    ]
  },
  {
    "id": "piatto-alette",
    "categoryId": "piatti",
    "name": "Piatto Alette",
    "description": "Alette di pollo speziate alla griglia*, patatine fritte e insalata mista.",
    "price": 10.0,
    "image": "/images/campanella-pizza-kebab/piatto_alette.jpg",
    "tags": [],
    "optionGroups": [
      SAUCE_GROUP
    ]
  },
  {
    "id": "piatto-misto-kebab-falafel",
    "categoryId": "piatti",
    "name": "Piatto Misto Kebab / Falafel",
    "description": "Carne di kebab* e falafel*, patatine fritte, insalata mista e salse.",
    "price": 12.0,
    "image": "/images/campanella-pizza-kebab/kebab_piatto.jpg",
    "tags": [
      "Vegetariano"
    ],
    "optionGroups": [
      SAUCE_GROUP
    ]
  },
  {
    "id": "piatto-bandidos",
    "categoryId": "piatti",
    "name": "Piatto Bandidos",
    "description": "Filetti di pollo Bandidos speziati croccanti*, patatine fritte e salse (senza riso).",
    "price": 10.0,
    "image": "/images/campanella-pizza-kebab/piatto_bandidos.jpg",
    "tags": [],
    "optionGroups": [
      SAUCE_GROUP
    ]
  },
  {
    "id": "tacos-kebab",
    "categoryId": "tacos",
    "name": "Tacos Kebab",
    "description": "Tortilla ripiena di carne kebab*, patatine fritte, formaggio e salsa formaggio.",
    "price": 8.0,
    "image": "/images/campanella-pizza-kebab/tacos_kebab.jpg",
    "tags": [
      "Più richiesto"
    ],
    "featured": true,
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      },
      SAUCE_GROUP
    ]
  },
  {
    "id": "tacos-bandidos",
    "categoryId": "tacos",
    "name": "Tacos Bandidos",
    "description": "Tortilla ripiena di filetti di pollo Bandidos speziati*, patatine fritte e salse.",
    "price": 8.0,
    "image": "/images/campanella-pizza-kebab/tacos_bandidos.jpg",
    "tags": [],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      },
      SAUCE_GROUP
    ]
  },
  {
    "id": "tacos-nuggets",
    "categoryId": "tacos",
    "name": "Tacos Nuggets",
    "description": "Tortilla ripiena di bocconcini Nuggets*, patatine fritte e salse.",
    "price": 8.0,
    "image": "/images/campanella-pizza-kebab/tacos_kebab.jpg",
    "tags": [],
    "optionGroups": [
      {
        "id": "formula",
        "label": "Formula ordine",
        "type": "single",
        "required": true,
        "defaultOptionId": "singolo",
        "options": [
          {
            "id": "singolo",
            "label": "Solo piatto / panino",
            "priceDelta": 0
          },
          {
            "id": "combo",
            "label": "Menù Combo (+ patatine e bibita 33cl)",
            "priceDelta": 3.0
          }
        ]
      },
      SAUCE_GROUP
    ]
  },
  {
    "id": "piadina-1-prosciutto-crudo-e-mozzarella",
    "categoryId": "piadine",
    "name": "Piadina 1 - Prosciutto Crudo e Mozzarella",
    "description": "Prosciutto crudo di Parma e mozzarella fior di latte.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/piadina_romagnola.jpg",
    "tags": [
      "Vegetariano"
    ]
  },
  {
    "id": "piadina-2-prosciutto-cotto-e-mozzarella",
    "categoryId": "piadine",
    "name": "Piadina 2 - Prosciutto Cotto e Mozzarella",
    "description": "Prosciutto cotto scelto e mozzarella fior di latte.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/piadina_romagnola.jpg",
    "tags": [
      "Vegetariano"
    ]
  },
  {
    "id": "piadina-3-prosciutto-crudo-e-formaggio",
    "categoryId": "piadine",
    "name": "Piadina 3 - Prosciutto Crudo e Formaggio",
    "description": "Prosciutto crudo di Parma e formaggio filante.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/piadina_romagnola.jpg",
    "tags": []
  },
  {
    "id": "piadina-4-pomodoro-e-mozzarella",
    "categoryId": "piadine",
    "name": "Piadina 4 - Pomodoro e Mozzarella",
    "description": "Pomodoro fresco a fette e mozzarella fior di latte.",
    "price": 5.0,
    "image": "/images/campanella-pizza-kebab/piadina_romagnola.jpg",
    "tags": [
      "Vegetariano"
    ]
  },
  {
    "id": "piadina-5-prosciutto-cotto-e-formaggio",
    "categoryId": "piadine",
    "name": "Piadina 5 - Prosciutto Cotto e Formaggio",
    "description": "Prosciutto cotto scelto e formaggio filante.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/piadina_romagnola.jpg",
    "tags": []
  },
  {
    "id": "piadina-6-speck-e-brie",
    "categoryId": "piadine",
    "name": "Piadina 6 - Speck e Brie",
    "description": "Speck stagionato dell Alto Adige e formaggio brie.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/piadina_romagnola.jpg",
    "tags": []
  },
  {
    "id": "calzone-classico",
    "categoryId": "calzoni",
    "name": "Calzone Classico",
    "description": "Pomodoro, mozzarella, prosciutto, funghi.",
    "price": 9.0,
    "image": "/images/campanella-pizza-kebab/calzone_forno_plate.jpg",
    "tags": []
  },
  {
    "id": "calzone-egitto",
    "categoryId": "calzoni",
    "name": "Calzone Egitto",
    "description": "Pomodoro, mozzarella, carne di kebab*.",
    "price": 9.0,
    "image": "/images/campanella-pizza-kebab/calzone_forno_plate.jpg",
    "tags": [],
    "featured": true
  },
  {
    "id": "calzone-crudo",
    "categoryId": "calzoni",
    "name": "Calzone Crudo",
    "description": "Pom. fresco, bufala, rucola, prosciutto crudo, olio, origano.",
    "price": 9.0,
    "image": "/images/campanella-pizza-kebab/calzone_forno_plate.jpg",
    "tags": []
  },
  {
    "id": "calzone-speck",
    "categoryId": "calzoni",
    "name": "Calzone Speck",
    "description": "Pom. fresco, bufala, rucola, speck, olio, origano.",
    "price": 9.0,
    "image": "/images/campanella-pizza-kebab/calzone_forno_plate.jpg",
    "tags": []
  },
  {
    "id": "calzone-primavera",
    "categoryId": "calzoni",
    "name": "Calzone Primavera",
    "description": "Pom. fresco, bufala, rucola, olio, origano.",
    "price": 8.0,
    "image": "/images/campanella-pizza-kebab/calzone_forno_plate.jpg",
    "tags": [
      "Vegetariano"
    ]
  },
  {
    "id": "patatine-fritte",
    "categoryId": "sfiziosita",
    "name": "Patatine Fritte*",
    "description": "Porzione di patatine fritte dorate e croccanti.",
    "price": 4.0,
    "image": "/images/campanella-pizza-kebab/patatine_fritte.jpg",
    "tags": []
  },
  {
    "id": "vaschetta-kebab",
    "categoryId": "sfiziosita",
    "name": "Vaschetta Kebab*",
    "description": "Solo carne di kebab* pura da asporto o al tavolo.",
    "price": 6.0,
    "image": "/images/campanella-pizza-kebab/kebab_piatto.jpg",
    "tags": [],
    "optionGroups": [
      {
        "id": "formato-vaschetta",
        "label": "Formato vaschetta",
        "type": "single",
        "required": true,
        "defaultOptionId": "piccola",
        "options": [
          {
            "id": "piccola",
            "label": "Piccola",
            "priceDelta": 0
          },
          {
            "id": "grande",
            "label": "Grande",
            "priceDelta": 6.0
          }
        ]
      }
    ]
  },
  {
    "id": "chiacchere-nutella",
    "categoryId": "sfiziosita",
    "name": "Chiacchere Nutella",
    "description": "Sfoglie fragranti di pasta pizza fritte cosparse di Nutella.",
    "price": 5.0,
    "image": "/images/campanella-pizza-kebab/piadina_nutella.jpg",
    "tags": []
  },
  {
    "id": "focaccia-bianca",
    "categoryId": "focacce",
    "name": "Focaccia Bianca",
    "description": "Olio extravergine d oliva, sale, origano e rosmarino.",
    "price": 3.0,
    "image": "/images/campanella-pizza-kebab/focaccia_olio_origano.jpg",
    "tags": [
      "Vegetariano"
    ]
  },
  {
    "id": "focaccia-primavera",
    "categoryId": "focacce",
    "name": "Focaccia Primavera",
    "description": "Pomodoro fresco, mozzarella di bufala, prosciutto crudo, rucola.",
    "price": 8.0,
    "image": "/images/campanella-pizza-kebab/focaccia_crudo.jpg",
    "tags": [
      "Vegetariano"
    ]
  },
  {
    "id": "tulumba-1-pz",
    "categoryId": "dolci",
    "name": "Tulumba (1 pz)",
    "description": "Dolce tradizionale fritto intriso di sciroppo zuccherino (1 pezzo).",
    "price": 1.5,
    "image": "/images/campanella-pizza-kebab/baklava.jpg",
    "tags": [
      "Vegetariano"
    ]
  },
  {
    "id": "tiramisu",
    "categoryId": "dolci",
    "name": "Tiramisù",
    "description": "Classico tiramisù artigianale al mascarpone e caffè a porzione.",
    "price": 4.0,
    "image": "/images/campanella-pizza-kebab/tiramisu.jpg",
    "tags": [
      "Vegetariano"
    ],
    "featured": true
  },
  {
    "id": "baklava-4-pz",
    "categoryId": "dolci",
    "name": "Baklava (4 pz)",
    "description": "4 pezzi di sfoglia tradizionale con noci/pistacchi e miele.",
    "price": 4.0,
    "image": "/images/campanella-pizza-kebab/baklava.jpg",
    "tags": [
      "Vegetariano"
    ]
  },
  {
    "id": "piadina-alla-nutella",
    "categoryId": "dolci",
    "name": "Piadina alla Nutella",
    "description": "Piadina calda farcita con abbondante Nutella.",
    "price": 5.0,
    "image": "/images/campanella-pizza-kebab/piadina_nutella.jpg",
    "tags": [
      "Vegetariano"
    ]
  },
  {
    "id": "focaccia-alla-nutella",
    "categoryId": "dolci",
    "name": "Focaccia alla Nutella",
    "description": "Focaccia al forno appena sfornata con abbondante Nutella e zucchero a velo.",
    "price": 5.0,
    "image": "/images/campanella-pizza-kebab/piadina_nutella.jpg",
    "tags": [
      "Vegetariano"
    ]
  },
  {
    "id": "acqua-minerale-50cl",
    "categoryId": "bevande",
    "name": "Acqua Minerale (50cl)",
    "description": "Naturale o Frizzante in bottiglietta da 50cl.",
    "price": 1.0,
    "image": "/images/campanella-pizza-kebab/acqua_minerale.jpg",
    "tags": []
  },
  {
    "id": "coca-cola-33cl",
    "categoryId": "bevande",
    "name": "Coca-Cola (33cl)",
    "description": "Lattina classica da 33cl.",
    "price": 2.0,
    "image": "/images/campanella-pizza-kebab/coca_cola_can.jpg",
    "tags": []
  },
  {
    "id": "coca-cola-zero-33cl",
    "categoryId": "bevande",
    "name": "Coca-Cola Zero (33cl)",
    "description": "Lattina zero zuccheri da 33cl.",
    "price": 2.0,
    "image": "/images/campanella-pizza-kebab/coca_cola_zero_can.jpg",
    "tags": []
  },
  {
    "id": "fanta-33cl",
    "categoryId": "bevande",
    "name": "Fanta (33cl)",
    "description": "Lattina aranciata da 33cl.",
    "price": 2.0,
    "image": "/images/campanella-pizza-kebab/fanta_can.jpg",
    "tags": []
  },
  {
    "id": "sprite-33cl",
    "categoryId": "bevande",
    "name": "Sprite (33cl)",
    "description": "Lattina da 33cl.",
    "price": 2.0,
    "image": "/images/campanella-pizza-kebab/sprite_can.jpg",
    "tags": []
  },
  {
    "id": "estathe-limone-pesca-33cl",
    "categoryId": "bevande",
    "name": "Estathé Limone / Pesca (33cl)",
    "description": "Lattina di tè freddo da 33cl.",
    "price": 2.0,
    "image": "/images/campanella-pizza-kebab/estathe.jpg",
    "tags": []
  },
  {
    "id": "coca-cola-15l",
    "categoryId": "bevande",
    "name": "Coca-Cola (1.5L)",
    "description": "Bottiglia grande formato famiglia da 1.5 Litri.",
    "price": 4.0,
    "image": "/images/campanella-pizza-kebab/coca_cola_can.jpg",
    "tags": []
  },
  {
    "id": "fanta-15l",
    "categoryId": "bevande",
    "name": "Fanta (1.5L)",
    "description": "Bottiglia grande formato famiglia da 1.5 Litri.",
    "price": 4.0,
    "image": "/images/campanella-pizza-kebab/fanta_can.jpg",
    "tags": []
  },
  {
    "id": "sprite-15l",
    "categoryId": "bevande",
    "name": "Sprite (1.5L)",
    "description": "Bottiglia grande formato famiglia da 1.5 Litri.",
    "price": 4.0,
    "image": "/images/campanella-pizza-kebab/sprite_can.jpg",
    "tags": []
  },
  {
    "id": "birra-heineken-33cl",
    "categoryId": "bevande",
    "name": "Birra Heineken (33cl)",
    "description": "Bottiglia da 33cl.",
    "price": 2.5,
    "image": "/images/campanella-pizza-kebab/beer_bottles.jpg",
    "tags": [
      "Birra"
    ]
  },
  {
    "id": "birra-becks-33cl",
    "categoryId": "bevande",
    "name": "Birra Beck's (33cl)",
    "description": "Bottiglia da 33cl.",
    "price": 2.5,
    "image": "/images/campanella-pizza-kebab/beer_bottles.jpg",
    "tags": [
      "Birra"
    ]
  },
  {
    "id": "birra-corona-33cl",
    "categoryId": "bevande",
    "name": "Birra Corona (33cl)",
    "description": "Bottiglia da 33cl.",
    "price": 4.5,
    "image": "/images/campanella-pizza-kebab/beer_bottles.jpg",
    "tags": [
      "Birra"
    ]
  },
  {
    "id": "birra-ceres-33cl",
    "categoryId": "bevande",
    "name": "Birra Ceres (33cl)",
    "description": "Bottiglia da 33cl.",
    "price": 4.5,
    "image": "/images/campanella-pizza-kebab/beer_bottles.jpg",
    "tags": [
      "Birra"
    ]
  },
  {
    "id": "birra-moretti-33cl",
    "categoryId": "bevande",
    "name": "Birra Moretti (33cl)",
    "description": "Bottiglia da 33cl.",
    "price": 5.5,
    "image": "/images/campanella-pizza-kebab/beer_bottles.jpg",
    "tags": [
      "Birra"
    ]
  },
  {
    "id": "birra-moretti-66cl",
    "categoryId": "bevande",
    "name": "Birra Moretti (66cl)",
    "description": "Bottiglia grande da 66cl.",
    "price": 3.5,
    "image": "/images/campanella-pizza-kebab/beer_bottles.jpg",
    "tags": [
      "Birra"
    ]
  },
  {
    "id": "birra-heineken-66cl",
    "categoryId": "bevande",
    "name": "Birra Heineken (66cl)",
    "description": "Bottiglia grande da 66cl.",
    "price": 3.5,
    "image": "/images/campanella-pizza-kebab/beer_bottles.jpg",
    "tags": [
      "Birra"
    ]
  }
];

export const CAMPANELLA_PIZZA_KEBAB: RestaurantConfig = {
  slug: 'campanella-pizza-kebab',
  orderPrefix: 'CMP',
  name: 'Pizza Kebab Campanella',
  subtitle:
    'Pizza artigianale in 3 formati, kebab selezionato allo spiedo, calzoni al forno, piadine, tacos croccanti e dolci tradizionali a Torino.',
  address: 'Piazza Tommaso Campanella 15/B',
  district: 'Parella · Pozzo Strada',
  city: 'Torino',
  phone: '+39 351 581 5104',
  hours: 'Aperto tutti i giorni 11:00–00:00 · Ordini online 11:30–23:30',
  deliveryFee: 2.0,
  freeDeliveryThreshold: 25.0,
  minOrder: 10.0,
  prepWindowMinutes: [25, 35],
  deliveryZones: [
    'Parella / Piazza Campanella',
    'Pozzo Strada / Massaua',
    'Lucento / Madonna di Campagna',
    'Campidoglio / Cit Turin',
    'Aeronautica / Collegno',
  ],
  deliveryZoneMinutes: {
    'Parella / Piazza Campanella': 7,
    'Pozzo Strada / Massaua': 10,
    'Lucento / Madonna di Campagna': 14,
    'Campidoglio / Cit Turin': 15,
    'Aeronautica / Collegno': 18,
  },
  branding: {
    documentTitle: 'Pizza Kebab Campanella · Piazza Tommaso Campanella 15/B, Torino | Ordina a domicilio',
    shortLocation: 'Piazza T. Campanella 15/B · Torino · 11:00–00:00',
    searchPlaceholder: 'Cerca pizza, kebab, tacos, calzone…',
    theme: {
      googleFontsHref:
        'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Montserrat:wght@400;500;600;700&display=swap',
      fontDisplay: '"Fraunces", Georgia, serif',
      fontBody: '"Montserrat", system-ui, sans-serif',
      canvas: '#fcfaf5',
      subtle: '#f4eee1',
      heroBg: '#0b0d11',
      heroGlow: '#2b1808',
      accent: '#9e1f28',
      accentHover: '#7d161e',
      accentSoft: '#fcecee',
      accentBorder: '#eebec3',
      accentShadow: 'rgba(158, 31, 40, 0.34)',
      gold: '#c9971a',
      goldSoft: '#fdf4dc',
      goldInk: '#785608',
    },
    hero: {
      status: 'Aperto tutti i giorni 11:00–00:00 · Ordini online 11:30–23:30',
      title: 'La pizza artigianale e il kebab gourmet di Piazza Campanella.',
      lead: '39 pizze in 3 formati (Mini, Normale e Maxi), kebab preparato sul momento, calzoni al forno, piadine, tacos croccanti e dolci artigianali consegnati caldi a Torino.',
      image: '/images/campanella-pizza-kebab/pizza_campanella.jpg',
      imageAlt: 'Pizza Campanella con pomodoro fresco, mozzarella, prosciutto crudo, rucola e scaglie di grana',
      captionTitle: 'Pizza Kebab Campanella · Piazza T. Campanella 15/B',
      captionSub: 'Forno caldo fino a mezzanotte · Consegna diretta con corriere dedicato',
      badge: 'Orario continuato 11–00',
      metrics: [
        { icon: 'clock', label: 'Consegna rapida', value: '25 – 35 min', sub: 'Parella e Torino ovest' },
        { icon: 'truck', label: 'Spedizione', value: 'Gratis da € 25', sub: 'Altrimenti solo € 2,00' },
        { icon: 'flame', label: 'Listino completo', value: '39 Pizze & Kebab', sub: 'Formati Mini, Normale e Maxi' },
      ],
      primaryCta: 'Scopri il menù',
      secondaryCta: { label: 'Vai a Panini & Rotoli Kebab', categoryId: 'panini' },
    },
    emptyTray: {
      title: 'Il tuo vassoio è ancora vuoto',
      text: 'Scegli tra 39 pizze artigianali in 3 formati, panini o rotoli kebab, tacos croccanti e calzoni al forno.',
      cta: 'Esplora le Pizze',
      categoryId: 'pizze',
    },
    kitchen: { prepText: 'Pizze nel forno, kebab allo spiedo.', pickupPoint: 'Piazza Tommaso Campanella 15/B' },
    footer: {
      title: 'Pizza Kebab Campanella · Torino',
      line: 'Piazza Tommaso Campanella 15/B, 10146 Torino · +39 351 581 5104 · Aperto tutti i giorni 11:00–00:00',
    },
    couriers: [
      { firstName: 'Omar', vehicle: 'Scooter termico elettrico', dispatchNote: 'Ritiro in Piazza Campanella 15/B con borsa termica sigillata.' },
      { firstName: 'Davide', vehicle: 'Cargo bike termica', dispatchNote: 'Partenza diretta dal forno verso il tuo citofono.' },
      { firstName: 'Samir', vehicle: 'Scooter 125 con bauletto caldo', dispatchNote: 'Consegna dedicata senza tappe intermedie.' },
    ],
  },
  categories: [
    { id: 'pizze', name: 'Le Pizze (39 Gusti)', summary: 'Impasto artigianale disponibile nei formati Mini, Normale e Maxi famiglia.' },
    { id: 'panini', name: 'Panini & Rotoli Kebab', summary: 'Kebab selezionato allo spiedo, burger e falafel, anche in Menù Combo con patatine e bibita.' },
    { id: 'piatti', name: 'Piatti Completi', summary: 'Piatti ricchi con carne kebab, falafel, alette o pollo Bandidos, patatine e insalata.' },
    { id: 'tacos', name: 'Tacos Croccanti', summary: 'Tortilla piastrata ripiena di kebab, pollo Bandidos o nuggets con patatine e salse.' },
    { id: 'calzoni', name: 'Calzoni della Casa', summary: 'Calzoni farciti e dorati al forno, dal Classico al Calzone Egitto con kebab.' },
    { id: 'piadine', name: 'Le Piadine', summary: 'Piadine calde farcite al momento con salumi, bufala, mozzarella e brie.' },
    { id: 'focacce', name: 'Focacce al Forno', summary: 'Focaccia bianca all’olio extravergine o Primavera con bufala, crudo e rucola.' },
    { id: 'sfiziosita', name: 'Menù, Snack & Sfiziosità', summary: 'Menù Margherita, nuggets, mozzarella finger, patatine fritte e vaschetta kebab.' },
    { id: 'dolci', name: 'Dolci Artigianali', summary: 'Tiramisù artigianale, Baklava, Tulumba e specialità calde alla Nutella.' },
    { id: 'bevande', name: 'Bevande & Birre', summary: 'Acqua, bibite in lattina e formato famiglia 1.5L, birre Moretti, Heineken, Beck’s, Corona e Ceres.' },
  ],
  items,
};
