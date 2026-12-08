<div align="center">

# 🍽️ Risto WebApp

**Piattaforma di ordinazione diretta e consegna a domicilio per ristoranti, pizzerie e locali.**
Menù illustrato, vassoio, pagamento, cucina in tempo reale e tracciamento del corriere: una sola base di codice, un branch per ogni cliente.

<br/>

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white&labelColor=20232a)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Node.js](https://img.shields.io/badge/Node.js-22-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)

[![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/payments/checkout)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-Cloud_API-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://developers.facebook.com/docs/whatsapp/cloud-api)
[![Google Cloud Run](https://img.shields.io/badge/Cloud_Run-europe--west1-4285F4?style=for-the-badge&logo=googlecloud&logoColor=white)](https://cloud.google.com/run)
[![Docker](https://img.shields.io/badge/Docker-multi--stage-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com)

[![Vitest](https://img.shields.io/badge/test-Vitest_3-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev)
[![esbuild](https://img.shields.io/badge/bundle-esbuild-FFCF00?style=flat-square&logo=esbuild&logoColor=black)](https://esbuild.github.io)
[![Lucide](https://img.shields.io/badge/icone-Lucide-F56565?style=flat-square&logo=lucide&logoColor=white)](https://lucide.dev)
![Versione](https://img.shields.io/badge/versione-0.2.0-555?style=flat-square)
![Lingua](https://img.shields.io/badge/interfaccia-italiano-009246?style=flat-square)
![Licenza](https://img.shields.io/badge/licenza-proprietaria-lightgrey?style=flat-square)

<br/>

[Funzionalità](#-funzionalità) ·
[Anteprima](#-anteprima) ·
[Architettura](#-architettura) ·
[Avvio rapido](#-avvio-rapido) ·
[Clienti e branch](#-clienti-e-branch) ·
[Deploy](#-deploy-su-cloud-run) ·
[API](#-api)

</div>

---

## 📌 In breve

Risto WebApp permette a un locale di ricevere ordini a domicilio **dal proprio sito**, senza commissioni di piattaforme terze.

| | |
| --- | --- |
| 🧑‍🍳 **Per il cliente finale** | Sceglie i piatti, personalizza salse e ingredienti, paga e segue l'ordine fino al citofono. |
| 🔥 **Per la cucina** | Riceve le comande in tempo reale su un tablet, le fa avanzare di stato e avvisa il cliente su WhatsApp quando il corriere parte. |
| 🏢 **Per chi gestisce più locali** | Una sola base di codice: ogni cliente ha il proprio branch con menù, prezzi, colori, caratteri, foto e corrieri. |

> [!NOTE]
> Questo è il branch **`main`**: contiene lo **scheletro** dell'applicazione con un locale demo generico.
> I clienti reali vivono nei loro branch (`pizza-da-omar`, `namaste-india`, …). Vedi [Clienti e branch](#-clienti-e-branch).

---

## ✨ Funzionalità

<table>
<tr>
<td width="50%" valign="top">

### 🛒 Web app cliente
- Menù per categorie con foto, badge e ricerca istantanea
- Personalizzazione: varianti obbligatorie, aggiunte a pagamento, note per la cucina
- Vassoio con quantità, annulla rimozione e barra **consegna gratuita**
- Ordine minimo e costo di consegna per locale
- Pagina di **tracciamento** protetta da token, con 5 fasi e orario stimato
- Responsive: barra vassoio fissa su smartphone

</td>
<td width="50%" valign="top">

### 👨‍🍳 Area cucina (KDS)
- Accesso con **PIN**, sessione firmata
- Colonne per stato: nuovi, in preparazione, pronti, in consegna
- Tempo trascorso e comande in ritardo evidenziate
- **Avviso sonoro** sui nuovi ordini e contatore nel titolo della scheda
- Invio WhatsApp al cliente alla consegna al corriere, con reinvio manuale
- Verifica pagamento Stripe ed eliminazione ordini di prova

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 💳 Pagamenti
- **Stripe Checkout** ospitato: nessun dato carta sul server (perimetro PCI SAQ A)
- Webhook firmato: l'ordine entra in cucina solo **a pagamento confermato**
- Riprova del pagamento dalla pagina di tracciamento
- Contanti, POS e Satispay alla consegna sempre disponibili

</td>
<td width="50%" valign="top">

### 🏷️ Multi-cliente
- Ogni locale è un file di configurazione: anagrafica, menù, zone, tempi, tema, testi, corrieri
- **Tema dinamico**: colori e caratteri applicati all'avvio dal server
- Prefisso codici ordine per cliente (`OMR-4101`, `NMS-4101`)
- Un servizio Cloud Run per cliente, scelto con `RESTAURANT_SLUG`

</td>
</tr>
</table>

---

## 🖼️ Anteprima

<table>
<tr>
<td width="50%"><img src="docs/screenshots/menu-namaste.jpg" alt="Menù del cliente Namaste con tema bordeaux e oro"/></td>
<td width="50%"><img src="docs/screenshots/menu-pizza-da-omar.jpg" alt="Menù del cliente Pizza da Omar con tema caldo da forno"/></td>
</tr>
<tr>
<td align="center"><sub><b>Menù</b> · branch <code>namaste-india</code></sub></td>
<td align="center"><sub><b>Menù</b> · branch <code>pizza-da-omar</code></sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/tracciamento.jpg" alt="Pagina di tracciamento dell'ordine con 5 fasi"/></td>
<td width="50%"><img src="docs/screenshots/cucina.jpg" alt="Area cucina con le comande divise per stato"/></td>
</tr>
<tr>
<td align="center"><sub><b>Tracciamento ordine</b> lato cliente</sub></td>
<td align="center"><sub><b>Area cucina</b> con accesso a PIN</sub></td>
</tr>
</table>

<sub>Stessa base di codice, due clienti: cambiano solo i dati in <code>src/data/</code> e le foto. Le foto dei piatti nelle anteprime sono generate.</sub>

---

## 🔄 Flusso dell'ordine

Nessuno stato avanza da solo: ogni passaggio è un'azione esplicita della cucina. Il WhatsApp parte **una sola volta**, quando l'ordine passa al corriere.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> confermato: Il cliente invia l'ordine
    confermato --> in_cucina: Cucina accetta
    in_cucina --> pronto: Piatti pronti
    pronto --> corriere: Consegnato al corriere
    corriere --> consegnato: Arrivato al citofono
    consegnato --> [*]

    note right of confermato
        Con carta: entra in cucina
        solo dopo il webhook Stripe
    end note
    note right of corriere
        WhatsApp al cliente
        con orario stimato e link
    end note
```

<details>
<summary><b>Pagamento con carta: sequenza completa</b></summary>

```mermaid
sequenceDiagram
    autonumber
    actor C as Cliente
    participant W as Web app
    participant S as Server API
    participant P as Stripe
    participant K as Cucina

    C->>W: Conferma il vassoio (carta)
    W->>S: POST /api/orders
    S->>S: Ricalcola prezzi dal menù
    S->>P: Crea Checkout Session
    S-->>W: checkoutUrl + trackingToken
    W->>P: Reindirizza al pagamento
    C->>P: Inserisce la carta
    P->>S: Webhook firmato checkout.session.completed
    S->>S: Ordine → pagato
    S-->>K: La comanda compare in cucina
    P-->>W: Ritorno alla pagina di tracciamento
```

</details>

---

## 🏗️ Architettura

```mermaid
flowchart LR
    subgraph Browser
        A[🛒 Web app cliente<br/>React 19]
        B[👨‍🍳 Area cucina<br/>/cucina]
    end

    subgraph CR[Google Cloud Run · un servizio per cliente]
        S[⚙️ Server Node 22<br/>statici + SPA + API]
        D[(📄 orders.json<br/>volume Cloud Storage)]
        R[🏷️ Configurazione locale<br/>src/data/cliente.ts]
    end

    A -- REST --> S
    B -- REST + cookie firmato --> S
    S --- D
    S --- R
    S -- Checkout + webhook --> ST[💳 Stripe]
    S -- messaggi --> WA[💬 WhatsApp<br/>Meta / Twilio]
```

### Stack

| Livello | Tecnologia | Note |
| --- | --- | --- |
| Frontend | <img src="https://cdn.simpleicons.org/react/61DAFB" width="16"/> React 19 · <img src="https://cdn.simpleicons.org/typescript/3178C6" width="16"/> TypeScript 5.6 | SPA, nessuna libreria di stato esterna |
| Build | <img src="https://cdn.simpleicons.org/vite/646CFF" width="16"/> Vite 6 · <img src="https://cdn.simpleicons.org/esbuild/FFCF00" width="16"/> esbuild | Vite per il client, esbuild per il bundle server |
| Server | <img src="https://cdn.simpleicons.org/nodedotjs/5FA04E" width="16"/> Node.js 22 | Server HTTP senza framework; in sviluppo gira come plugin Vite |
| Icone | <img src="https://cdn.simpleicons.org/lucide/F56565" width="16"/> Lucide | Un solo set di icone in tutta l'app |
| Pagamenti | <img src="https://cdn.simpleicons.org/stripe/635BFF" width="16"/> Stripe Checkout | Pagina ospitata, webhook firmato HMAC |
| Messaggi | <img src="https://cdn.simpleicons.org/whatsapp/25D366" width="16"/> WhatsApp Cloud API · Twilio | Modalità console per sviluppo e test |
| Test | <img src="https://cdn.simpleicons.org/vitest/6E9F18" width="16"/> Vitest 3 | Test di integrazione sulle API reali |
| Rilascio | <img src="https://cdn.simpleicons.org/docker/2496ED" width="16"/> Docker · <img src="https://cdn.simpleicons.org/googlecloud/4285F4" width="16"/> Cloud Run | Immagine multi-stage `node:22-slim` |

### Struttura del progetto

```text
risto-webapp/
├── src/
│   ├── components/
│   │   ├── MenuBoard.tsx            # menù, ricerca, personalizzazione piatti
│   │   ├── TrayAndCheckout.tsx      # vassoio, dati di consegna, pagamento
│   │   ├── CourierConfirmation.tsx  # tracciamento ordine lato cliente
│   │   └── KitchenBoard.tsx         # area cucina (KDS)
│   ├── data/
│   │   ├── restaurants.ts           # registro dei locali (scheletro)
│   │   ├── demo.ts                  # locale demo: modello per i nuovi clienti
│   │   └── client.ts                # ← l'unico file che i branch cliente modificano
│   ├── styles/                      # token, base, app, cucina
│   ├── branding.ts                  # applica tema, caratteri e titolo del locale
│   └── types.ts                     # tipi condivisi client/server
├── server/
│   ├── apiHandler.ts                # routing API
│   ├── orders.ts                    # prezzi, creazione ordine, stati
│   ├── payments.ts                  # Stripe Checkout e webhook
│   ├── whatsapp.ts                  # provider Meta, Twilio, console
│   ├── auth.ts                      # PIN cucina, cookie firmato, limiti tentativi
│   ├── store.ts                     # persistenza ordini con scritture serializzate
│   ├── eta.ts                       # stima tempi per zona
│   ├── config.ts                    # variabili d'ambiente e locale attivo
│   ├── prodServer.ts                # server di produzione
│   └── __tests__/                   # test di integrazione
├── public/images/                   # foto (per cliente: public/images/<slug>/)
├── docs/screenshots/                # immagini di questo README
└── Dockerfile
```

---

## 🚀 Avvio rapido

**Requisiti:** Node.js 22, npm.

```bash
git clone https://github.com/grivetto/risto-webapp.git
cd risto-webapp
npm install
KITCHEN_PIN=2603 npm run dev
```

| Pagina | Indirizzo |
| --- | --- |
| 🛒 Web app cliente | http://127.0.0.1:5173 |
| 👨‍🍳 Area cucina | http://127.0.0.1:5173/cucina (PIN `2603`) |
| 🔁 Altro locale dello stesso branch | http://127.0.0.1:5173/?locale=demo |

> [!TIP]
> Il PIN predefinito dell'area cucina è `2603` (personalizzabile con `KITCHEN_PIN`). Senza `STRIPE_SECRET_KEY` il pagamento con carta non compare e restano contanti, POS e Satispay.

### Comandi

| Comando | Cosa fa |
| --- | --- |
| `npm run dev` | Ambiente di sviluppo con API integrate |
| `npm test` | Test di integrazione (22 su `main`, più quelli del cliente nei branch) |
| `npm run build` | Build del client e bundle del server |
| `npm start` | Server di produzione su `:8080` |

---

## 🌿 Clienti e branch

```mermaid
gitGraph
    commit id: "app base"
    commit id: "scheletro + demo"
    branch pizza-da-omar
    checkout pizza-da-omar
    commit id: "dati Omar (pilota)"
    checkout main
    branch namaste-india
    checkout namaste-india
    commit id: "dati Namaste"
    checkout main
    commit id: "novità per tutti"
    checkout pizza-da-omar
    merge main
    checkout namaste-india
    merge main
```

| Branch | Contenuto | Servizio Cloud Run |
| --- | --- | --- |
| `main` | Scheletro dell'app con il locale demo | — |
| `pizza-da-omar` | 🍕 Pizza da Omar, Torino: **locale pilota** con cui è stata sviluppata l'app | `pizza-da-omar` |
| `namaste-india` | 🍛 Namaste Ristorante Indiano, Torino: primo cliente successivo | `namaste-india` |
| `campanella-pizza-kebab` | 🥙 Pizza Kebab Campanella, Torino (Piazza Campanella 15/B): 39 pizze in 3 formati, kebab, tacos | `campanella-pizza-kebab` |

### La regola

- ✅ Su **`main`** va solo ciò che serve a **tutti** i clienti: componenti, server, pagamenti, cucina, test generici.
- ✅ In un **branch cliente** vanno solo i **suoi** file:

  | File | Contenuto |
  | --- | --- |
  | `src/data/<slug>.ts` | Anagrafica, menù, prezzi, zone, colori, caratteri, testi, corrieri, prefisso ordini |
  | `public/images/<slug>/` | Foto del locale e dei piatti |
  | `server/__tests__/<slug>.test.ts` | Test del cliente |
  | `src/data/client.ts` | **L'unico file condiviso** che il branch modifica, per registrare il cliente |

- 🔁 Una personalizzazione che diventa utile a tutti si porta su `main` in forma **configurabile**, mai copiando codice del cliente.

### Nuovo cliente in 5 passi

```bash
# 1. parti dallo scheletro aggiornato
git checkout main && git pull
git checkout -b <slug-cliente>

# 2. crea la configurazione partendo dal demo, poi personalizzala
cp src/data/demo.ts src/data/<slug-cliente>.ts

# 3. aggiungi le foto
mkdir -p public/images/<slug-cliente>

# 4. registra il cliente in src/data/client.ts
#      import { CLIENTE } from './<slug-cliente>';
#      export const CLIENT_RESTAURANTS: RestaurantConfig[] = [CLIENTE];

# 5. verifica e pubblica il branch
npm test && npm run build
git push -u origin <slug-cliente>
```

> [!NOTE]
> Il locale demo resta registrato anche nei branch cliente perché i test generici lo usano (`slug: 'demo'`).

### Portare le novità dello scheletro a un cliente

```bash
git checkout <slug-cliente>
git merge main      # conflitti rari: il cliente tocca solo client.ts e file propri
npm test
```

---

## ☁️ Deploy su Cloud Run

> [!IMPORTANT]
> Il deploy di un cliente si fa **sempre dal suo branch**, mai da `main`.

**Primo rilascio** di un cliente, con ordini persistenti su Cloud Storage:

```bash
git checkout <slug-cliente>
gcloud run deploy <slug-cliente> \
  --source . \
  --region europe-west1 \
  --allow-unauthenticated \
  --max-instances=1 \
  --add-volume name=orders,type=cloud-storage,bucket=<bucket-ordini> \
  --add-volume-mount volume=orders,mount-path=/mnt/orders \
  --set-env-vars ORDERS_FILE=/mnt/orders/orders.json,KITCHEN_PIN=2603,SESSION_SECRET=<segreto>,PUBLIC_BASE_URL=https://<dominio>
```

**Aggiornamenti successivi:**

```bash
git checkout <slug-cliente>
gcloud run deploy <slug-cliente> --source . --region europe-west1
# per cambiare solo alcune variabili:
gcloud run services update <slug-cliente> --region europe-west1 --update-env-vars CHIAVE=valore
```

> [!WARNING]
> Negli aggiornamenti usa `--update-env-vars`, **non** `--set-env-vars`: quest'ultimo sostituisce tutte le variabili e cancella quelle già presenti, come le chiavi Stripe del cliente.

Il service account di runtime deve avere `roles/storage.objectAdmin` sul bucket degli ordini. Per PIN e token è consigliato Secret Manager.

---

## ⚙️ Configurazione

<details open>
<summary><b>Variabili d'ambiente del server</b></summary>

| Variabile | Predefinito | Descrizione |
| --- | --- | --- |
| `RESTAURANT_SLUG` | primo cliente del branch | Locale servito dall'istanza. Facoltativo nei branch cliente. |
| `PORT` | `8080` | Porta HTTP del server di produzione. |
| `ORDERS_FILE` | `data/orders.json` · `/tmp/orders-<slug>.json` su Cloud Run | Percorso del file ordini. In produzione usare un volume persistente. |
| `KITCHEN_PIN` | `2603` | PIN numerico dell'area cucina. |
| `SESSION_SECRET` | derivato dal PIN | Chiave HMAC del cookie di sessione cucina. Consigliata esplicita. |
| `PUBLIC_BASE_URL` | origine della richiesta | Base URL per i link di pagamento e di tracciamento. |
| `STRIPE_SECRET_KEY` | — | Abilita il pagamento con carta. |
| `STRIPE_WEBHOOK_SECRET` | — | Signing secret del webhook Stripe. |
| `STRIPE_CURRENCY` | `eur` | Valuta di Stripe Checkout. |
| `WHATSAPP_PROVIDER` | `console` | `meta`, `twilio`, `console`, `disabled`. |
| `WHATSAPP_TEST_TO` | — | Se impostata, tutti i messaggi vanno a questo numero (staging). |
| `WHATSAPP_RESTAURANT_TO` | — | Numero del locale per l'avviso di nuovo ordine. |
| `WHATSAPP_TOKEN` | — | Token permanente Meta WhatsApp Cloud API. |
| `WHATSAPP_PHONE_NUMBER_ID` | — | ID del numero WhatsApp Business (Meta). |
| `WHATSAPP_TEMPLATE_NAME` | — | Template utility approvato per il messaggio di consegna. |
| `WHATSAPP_TEMPLATE_LANG` | `it` | Lingua del template. |
| `WHATSAPP_GRAPH_VERSION` | `v21.0` | Versione Graph API. |
| `TWILIO_ACCOUNT_SID` | — | Account SID Twilio (alternativa a Meta). |
| `TWILIO_AUTH_TOKEN` | — | Auth token Twilio. |
| `TWILIO_WHATSAPP_FROM` | — | Mittente Twilio, es. `whatsapp:+14155238886`. |

</details>

<details>
<summary><b><img src="https://cdn.simpleicons.org/stripe/635BFF" width="14"/> Pagamenti con carta (Stripe)</b></summary>

Il cliente viene reindirizzato su Stripe, paga lì e torna sul sito. Il server non vede né salva numero, scadenza o CVC.

1. `POST /api/orders` con `paymentMethod: "carta"` crea l'ordine `pending` e una Checkout Session con importo ricalcolato dal server.
2. Il client viene reindirizzato a `checkoutUrl`.
3. Stripe chiama `POST /api/stripe/webhook` firmato: `checkout.session.completed` con `payment_status=paid` porta l'ordine a `paid`.
4. La cucina può accettare solo ordini pagati.
5. Se il cliente annulla o la sessione scade, dal tracciamento può riaprire il pagamento (**Paga ora**).

**Configurazione**

1. Recupera la **Secret key** (Dashboard → Developers → API keys).
2. Crea un webhook verso `https://<dominio>/api/stripe/webhook` con gli eventi `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`.
3. Imposta `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` e `PUBLIC_BASE_URL`.
4. Prova in modalità test con la carta `4242 4242 4242 4242`, scadenza futura e CVC qualsiasi.

In locale: `stripe listen --forward-to localhost:8080/api/stripe/webhook`

> [!CAUTION]
> Ogni cliente deve usare **il proprio account Stripe**. Non copiare mai la chiave di un cliente nel servizio di un altro: i pagamenti finirebbero sul conto sbagliato.

</details>

<details>
<summary><b><img src="https://cdn.simpleicons.org/whatsapp/25D366" width="14"/> WhatsApp</b></summary>

Il messaggio parte quando la cucina segna l'ordine come **corriere** e contiene nome, numero ordine, corriere, minuti stimati, orario previsto e link di tracciamento.

**Meta WhatsApp Cloud API (consigliato)**

1. Crea un'app Meta con prodotto WhatsApp e un numero Business.
2. Genera un token permanente e ricava il `phone_number_id`.
3. Crea un template di categoria **utility** con quattro parametri:
   ```text
   Ciao {{1}}, il tuo ordine {{2}} è appena partito con il nostro corriere.
   Arrivo stimato: {{3}} minuti (entro le {{4}}).
   ```
4. Imposta `WHATSAPP_PROVIDER=meta`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE_NAME`.

**Twilio:** imposta `WHATSAPP_PROVIDER=twilio` e le tre variabili `TWILIO_*`.

**Console** (predefinito): il messaggio viene scritto nei log e registrato sull'ordine, senza invio reale. In cucina resta il pulsante **WhatsApp manuale** che apre `wa.me` con il testo già pronto.

</details>

---

## 🔌 API

<details>
<summary><b>Endpoint pubblici</b></summary>

| Metodo | Endpoint | Descrizione |
| --- | --- | --- |
| `GET` | `/api/health` | Stato del servizio, locale attivo, configurazione cucina, Stripe e WhatsApp |
| `GET` | `/api/payments/config` | Metodi di pagamento disponibili |
| `GET` | `/api/restaurant?slug=` | Configurazione, tema e menù del locale (senza `slug`: locale predefinito) |
| `POST` | `/api/orders` | Crea un ordine; con carta restituisce anche `checkoutUrl` |
| `GET` | `/api/orders/:id?t=TOKEN` | Stato dell'ordine per il cliente (senza token: `403`) |
| `POST` | `/api/orders/:id/checkout` | Riapre Stripe Checkout per un ordine non pagato |
| `POST` | `/api/stripe/webhook` | Webhook Stripe firmato |

</details>

<details>
<summary><b>Endpoint cucina</b> (cookie <code>risto_kitchen</code> ottenuto con PIN)</summary>

| Metodo | Endpoint | Descrizione |
| --- | --- | --- |
| `POST` | `/api/kitchen/login` | Body `{"pin":"…"}` |
| `POST` | `/api/kitchen/logout` | Chiude la sessione |
| `GET` | `/api/kitchen/session` | Stato autenticazione e provider WhatsApp |
| `GET` | `/api/kitchen/orders` | Tutte le comande (max 300) |
| `POST` | `/api/kitchen/orders/:id/stage` | Body `{"stage":"in_cucina\|pronto\|corriere\|consegnato","etaMinutes":8}` |
| `POST` | `/api/kitchen/orders/:id/sync-payment` | Verifica su Stripe lo stato del pagamento |
| `POST` | `/api/kitchen/orders/:id/whatsapp` | Reinvia il messaggio di consegna |
| `POST` | `/api/kitchen/whatsapp/test` | Verifica il canale WhatsApp |
| `DELETE` | `/api/kitchen/orders/:id` | Rimuove un ordine (pulizia test) |

</details>

---

## 🔐 Sicurezza

| | Misura |
| --- | --- |
| 🔑 | Area cucina protetta da PIN e cookie HMAC `HttpOnly`, `SameSite=Lax`, `Secure` su HTTPS, con limite ai tentativi di accesso |
| 🎟️ | Ogni ordine ha un `trackingToken` casuale: le pagine cliente non sono enumerabili e la lista ordini non è pubblica |
| 🧮 | Prezzi e opzioni ricalcolati sul server dal menù: i prezzi inviati dal browser vengono ignorati |
| 💳 | Nessun dato carta transita sul server; webhook Stripe verificato con firma e tolleranza temporale |
| 🚦 | Limiti su quantità, righe d'ordine e frequenza di creazione ordini per IP |
| 🙈 | Header `X-Robots-Tag: noindex` su `/cucina` e `/api/kitchen` |

---

## 🧪 Test

```bash
npm test
```

I test di integrazione avviano il server API reale e coprono: normalizzazione dei numeri di telefono, ricalcolo prezzi, opzioni obbligatorie, ordine minimo, token di tracciamento, accesso cucina, transizioni di stato, invio WhatsApp e idempotenza, sessione Stripe, blocco della cucina su pagamento in attesa, webhook firmato e non valido, sessione scaduta e nuovo tentativo di pagamento, locale predefinito per istanza. Ogni branch cliente aggiunge i propri test di coerenza su menù, foto, prefisso ordini e corrieri.

---

## 🗺️ Limiti noti e prossimi passi

- [ ] **Persistenza**: file JSON su istanza singola (`--max-instances=1`). Per scalare serve un database (Firestore, Postgres).
- [ ] **ETA**: basata sui minuti per zona, non sul traffico reale o sulla posizione del corriere.
- [ ] **Corrieri**: assegnazione a rotazione, nessuna integrazione con app rider.
- [ ] **WhatsApp reale**: richiede credenziali Meta o Twilio e, per i messaggi avviati dal locale, un template approvato.
- [ ] **Rimborsi e ricevute**: si gestiscono dalla dashboard Stripe.

---

<div align="center">

**Risto WebApp** · Torino · © 2026 Sergio Grivetto · Tutti i diritti riservati

<sub>Realizzata con <img src="https://cdn.simpleicons.org/react/61DAFB" width="12"/> React, <img src="https://cdn.simpleicons.org/typescript/3178C6" width="12"/> TypeScript e <img src="https://cdn.simpleicons.org/googlecloud/4285F4" width="12"/> Google Cloud</sub>

</div>
