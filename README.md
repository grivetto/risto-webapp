# Risto WebApp

Piattaforma web di ordinazione diretta per ristoranti, pizzerie e locali con consegna a domicilio. Ogni locale è definito da un file di configurazione: la stessa applicazione serve più insegne, menu, zone di consegna e regole di prezzo senza fork del codice.

Il branch `main` contiene lo **scheletro** dell'applicazione con un locale demo. Ogni cliente ha un **branch dedicato** con i propri dati, foto e personalizzazioni (vedi [Clienti e branch](#clienti-e-branch)).

- Web app cliente: menu illustrato, personalizzazione piatti, vassoio, ordine minimo, consegna gratuita, tracciamento.
- Pagamenti alla consegna (contanti, POS, Satispay) o online con carta tramite Stripe Checkout.
- Area cucina (KDS): comande in tempo reale, stati espliciti, tempi di attesa, invio WhatsApp al cliente alla consegna al corriere.
- API server: prezzi ricalcolati lato server, token di tracciamento, notifiche WhatsApp con orario di arrivo stimato.

## Indice

- [Flusso ordine](#flusso-ordine)
- [Funzionalità](#funzionalità)
- [Stack e struttura](#stack-e-struttura)
- [Avvio locale](#avvio-locale)
- [Configurazione](#configurazione)
- [WhatsApp](#whatsapp)
- [API](#api)
- [Dati e persistenza](#dati-e-persistenza)
- [Sicurezza](#sicurezza)
- [Test e build](#test-e-build)
- [Deploy su Cloud Run](#deploy-su-cloud-run)
- [Clienti e branch](#clienti-e-branch)
- [Limiti noti](#limiti-noti)

## Flusso ordine

```
Cliente                    Cucina (KDS)                  Corriere
  |                            |                             |
  |-- invia ordine ----------->| confermato                  |
  |                            |-- accetta ----------------> | in_cucina
  |                            |-- segna pronto -----------> | pronto
  |                            |-- consegna al corriere ---> | corriere
  |<-- WhatsApp con ETA -------|                             |
  |                            |-- consegnato al cliente --> | consegnato
```

1. Il cliente compone il vassoio e invia l'ordine (pagamento alla consegna oppure carta su Stripe).
2. Se paga con carta, l'ordine resta in attesa di pagamento e non entra in lavorazione finché Stripe non conferma il webhook; poi compare in cucina.
3. L'ordine compare subito nell'area cucina; il personale lo accetta.
4. Quando il piatto è pronto e la borsa passa al corriere, la cucina preme **Consegnato al corriere**.
5. Il server calcola l'orario di arrivo stimato in base alla zona e invia un WhatsApp al cliente con ETA e link di tracciamento.
6. Il cliente segue lo stato su una pagina protetta da token; la cucina chiude la comanda alla consegna.

Nessuno stato avanza da solo: ogni passaggio è un'azione esplicita della cucina. Il vecchio endpoint pubblico di avanzamento è stato rimosso.

## Funzionalità

- **Menu multi-locale** con categorie, badge, ricerca e personalizzazione ingredienti/salse.
- **Prezzi autorevoli**: il client invia solo `itemId`, quantità e opzioni; il server ricalcola prezzo, etichette e totale dal menu. I prezzi inviati dal browser vengono ignorati.
- **Regole commerciali per locale**: ordine minimo, soglia consegna gratuita, costo consegna, tempi di preparazione.
- **Area cucina** con PIN, code per stato, tempo trascorso, evidenza delle comande in ritardo, avviso sonoro sui nuovi ordini.
- **Tracciamento cliente** tramite token casuale per ordine (niente ID indovinabili).
- **WhatsApp** al passaggio al corriere con ETA, più avviso opzionale alla cucina su nuovo ordine.
- **Carta online** con Stripe Checkout (hosted): nessun dato carta transita o viene salvato sul server; l'ordine si sblocca in cucina solo a pagamento confermato.
- **Fallback operativo**: se il provider WhatsApp non è configurato, la comanda espone un link `wa.me` con il messaggio già compilato.
- **Pagamento alla consegna** (contanti, POS, Satispay) sempre disponibile; la carta compare solo se Stripe è configurato.

## Stack e struttura

- React 19 + TypeScript + Vite (client)
- Node 22 (server HTTP custom, TypeScript compilato con esbuild)
- Persistenza su file JSON (volume Cloud Storage in produzione)
- Docker multi-stage per Cloud Run
- Vitest per i test di integrazione API

```
src/
  components/        MenuBoard, TrayAndCheckout, CourierConfirmation, KitchenBoard
  data/restaurants.ts Configurazione locale/menu (multi-tenant)
  styles/            Design system + stili area cucina
  types.ts           Tipi condivisi client/server
server/
  apiHandler.ts      Routing API
  orders.ts          Pricing, creazione ordine, macchina a stati
  whatsapp.ts        Provider WhatsApp (Meta, Twilio, console)
  auth.ts            PIN cucina, cookie firmato, rate limit
  store.ts           Lettura/scrittura ordini, mutazioni serializzate
  eta.ts             Stima tempi per zona
  prodServer.ts      Static + SPA + API per Cloud Run
  __tests__/         Test di integrazione
```

## Avvio locale

```bash
npm install
KITCHEN_PIN=2468 npm run dev
```

- Cliente: http://127.0.0.1:5173
- Cucina: http://127.0.0.1:5173/cucina (PIN `2468` nell'esempio)
- API: gestita dal plugin Vite sullo stesso server.

Senza `KITCHEN_PIN` l'area cucina risponde 503 e non è accessibile.

## Configurazione

Variabili d'ambiente del server:

| Variabile | Default | Descrizione |
| --- | --- | --- |
| `PORT` | `8080` | Porta HTTP del server di produzione. |
| `ORDERS_FILE` | `data/orders.json` (locale) / `/tmp/orders.json` (Cloud Run) | Percorso del file ordini. In produzione usare un volume persistente. |
| `KITCHEN_PIN` | — | PIN numerico dell'area cucina. Obbligatorio per abilitarla. |
| `SESSION_SECRET` | derivato dal PIN | Chiave HMAC per il cookie di sessione cucina. Consigliata esplicita. |
| `PUBLIC_BASE_URL` | origine della richiesta | Base URL usata nei link di pagamento e nei link WhatsApp di tracciamento. |
| `STRIPE_SECRET_KEY` | — | Secret key Stripe (abilita il pagamento con carta). |
| `STRIPE_WEBHOOK_SECRET` | — | Signing secret dell'endpoint webhook Stripe. |
| `STRIPE_CURRENCY` | `eur` | Valuta per Stripe Checkout. |
| `WHATSAPP_PROVIDER` | `console` | `meta`, `twilio`, `console`, `disabled`. |
| `WHATSAPP_TEST_TO` | — | Se impostata, tutti i messaggi vengono rediretti a questo numero (staging). |
| `WHATSAPP_RESTAURANT_TO` | — | Numero WhatsApp del locale per l'avviso di nuovo ordine. |
| `WHATSAPP_TOKEN` | — | Token permanente Meta WhatsApp Cloud API. |
| `WHATSAPP_PHONE_NUMBER_ID` | — | ID del numero WhatsApp Business (Meta). |
| `WHATSAPP_TEMPLATE_NAME` | — | Nome del template utility approvato per il messaggio di consegna. |
| `WHATSAPP_TEMPLATE_LANG` | `it` | Lingua del template. |
| `WHATSAPP_GRAPH_VERSION` | `v21.0` | Versione Graph API. |
| `TWILIO_ACCOUNT_SID` | — | Account SID Twilio (alternativa a Meta). |
| `TWILIO_AUTH_TOKEN` | — | Auth token Twilio. |
| `TWILIO_WHATSAPP_FROM` | — | Mittente Twilio, es. `whatsapp:+14155238886`. |

## Pagamenti con carta (Stripe)

Il pagamento con carta usa **Stripe Checkout hosted**: il cliente viene reindirizzato su Stripe, inserisce i dati lì, e torna sul sito. Il server non vede né salva PAN, scadenza o CVC (perimetro PCI SAQ A).

Flusso:

1. `POST /api/orders` con `paymentMethod: "carta"` crea l'ordine in stato `pending` e una Checkout Session (importo rigenerato dal server: piatti + consegna).
2. Il client viene reindirizzato a `checkoutUrl`.
3. Stripe chiama `POST /api/stripe/webhook` firmato: `checkout.session.completed` con `payment_status=paid` porta l'ordine a `paid`.
4. La cucina può accettare solo ordini `paid`; per gli altri il pulsante è bloccato.
5. Se il cliente annulla o la sessione scade, l'ordine resta `pending`/`failed` e dal tracking può riaprire il pagamento (`Paga ora`). La cucina ha **Verifica pagamento** e **Elimina**.

Configurazione:

1. Creare un account Stripe attivo e recuperare la **Secret key** (Dashboard → Developers → API keys).
2. Creare un webhook verso `https://<dominio>/api/stripe/webhook` con gli eventi:
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`.
3. Copiare il **Signing secret** (`whsec_…`).
4. Impostare `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` e `PUBLIC_BASE_URL` (necessario per `success_url` e `cancel_url`).
5. Test in modalità test Stripe con la carta `4242 4242 4242 4242`, scadenza futura e CVC qualsiasi.

In locale si può inoltrare il webhook con Stripe CLI:

```bash
stripe listen --forward-to localhost:8080/api/stripe/webhook
```

Il webhook rifiuta richieste senza firma valida (tolleranza 5 minuti) e non fa regredire ordini già pagati.

Senza `STRIPE_SECRET_KEY` il metodo Carta non compare nel checkout, `POST /api/orders` con carta risponde 400 e il resto della piattaforma funziona normalmente con contanti/POS/Satispay.

## WhatsApp

Il messaggio al cliente parte quando la cucina segna l'ordine come **corriere**. Contiene nome, numero ordine, corriere, minuti stimati, orario previsto e link di tracciamento.

### Meta WhatsApp Cloud API (consigliato)

1. Creare un'app Meta con prodotto WhatsApp e un numero Business.
2. Generare un token permanente e ricavare il `phone_number_id`.
3. Creare un template di categoria **utility** con quattro parametri nel corpo:

```
Ciao {{1}}, il tuo ordine {{2}} è appena partito con il nostro corriere.
Arrivo stimato: {{3}} minuti (entro le {{4}}).
```

4. Impostare `WHATSAPP_PROVIDER=meta`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE_NAME`.

I parametri inviati sono, in ordine: nome, ID ordine, minuti ETA, orario ETA (Europe/Rome). Senza template il server invia testo libero: funziona nel sandbox e nella finestra di 24 ore, ma per messaggi business-initiated verso clienti serve un template approvato.

### Twilio

Impostare `WHATSAPP_PROVIDER=twilio` e le tre variabili `TWILIO_*`. Il server usa l'API Messages con `From`/`To` in formato `whatsapp:+…`.

### Modalità console

Con `WHATSAPP_PROVIDER=console` (default) il messaggio viene scritto nei log del server e registrato sull'ordine, senza invio reale. In cucina resta disponibile **WhatsApp manuale**: apre `wa.me` con il testo già compilato.

## API

Pubbliche:

| Metodo | Endpoint | Descrizione |
| --- | --- | --- |
| `GET` | `/api/health` | Stato servizio, configurazione cucina, Stripe e provider WhatsApp. |
| `GET` | `/api/payments/config` | Metodi disponibili; `card: true` solo con Stripe configurato. |
| `GET` | `/api/restaurant?slug=` | Configurazione e menu del locale. |
| `POST` | `/api/orders` | Crea un ordine. Con `paymentMethod: "carta"` restituisce anche `checkoutUrl`. |
| `GET` | `/api/orders/:id?t=TOKEN` | Stato ordine per il cliente. Senza token: 403. |
| `POST` | `/api/orders/:id/checkout` | Body `{"token":"…"}`. Riapre Stripe Checkout per un ordine non pagato. |
| `POST` | `/api/stripe/webhook` | Webhook Stripe firmato (`checkout.session.*`). |

Cucina (cookie `risto_kitchen`, ottenuto con PIN):

| Metodo | Endpoint | Descrizione |
| --- | --- | --- |
| `POST` | `/api/kitchen/login` | Body `{"pin":"…"}`. |
| `POST` | `/api/kitchen/logout` | Cancella la sessione. |
| `GET` | `/api/kitchen/session` | Stato autenticazione e provider WhatsApp. |
| `GET` | `/api/kitchen/orders` | Tutte le comande (max 300). |
| `POST` | `/api/kitchen/orders/:id/stage` | Body `{"stage":"in_cucina\|pronto\|corriere\|consegnato","etaMinutes":8}`. |
| `POST` | `/api/kitchen/orders/:id/sync-payment` | Verifica su Stripe lo stato del pagamento. |
| `POST` | `/api/kitchen/orders/:id/whatsapp` | Reinvia il messaggio di consegna. |
| `POST` | `/api/kitchen/whatsapp/test` | Body `{"to":"+39…"}`. Verifica canale. |
| `DELETE` | `/api/kitchen/orders/:id` | Rimuove un ordine (pulizia test). |

Gli stati sono `confermato → in_cucina → pronto → corriere → consegnato`. Sono ammessi salti in avanti; il WhatsApp parte solo entrando in `corriere` e una sola volta per transizione.

## Dati e persistenza

Gli ordini sono un array JSON su file. Le mutazioni sono serializzate in-process per evitare race condition. In locale il file è `data/orders.json`; su Cloud Run il percorso predefinito `/tmp` è effimero, quindi in produzione va montato un volume Cloud Storage e impostato `ORDERS_FILE=/mnt/orders/orders.json`.

Il servizio deve restare a **una sola istanza** (`--max-instances=1`): il file store non è pensato per scritture concorrenti multi-istanza. Per scalare orizzontalmente serve un database (Postgres/Firestore/Redis).

## Sicurezza

- Area cucina protetta da PIN + cookie HMAC `HttpOnly`, `SameSite=Lax`, `Secure` su HTTPS; rate limit sui tentativi di login.
- Ogni ordine ha un `trackingToken` casuale: la pagina cliente non è enumerabile e la lista ordini non è pubblica.
- Prezzi e opzioni validati sul server contro il menu; quantità e numero righe limitati.
- Pagamento con carta via Stripe Checkout hosted: nessun dato carta (PAN/CVC/scadenza) transita o viene salvato sul server.
- Webhook Stripe verificato con firma HMAC e tolleranza temporale; nessuna transizione di pagamento senza firma valida.
- Ordini con carta non pagati: la cucina non può avviarli (409) e il cliente può riprovare dal tracking.
- Header `X-Robots-Tag: noindex` su `/cucina` e `/api/kitchen`.
- Rate limit sulla creazione ordini per IP.

## Test e build

```bash
npm test          # 20 test di integrazione API (pricing, auth, stati, WhatsApp, Stripe)
npm run build     # client + bundle server
npm start         # server di produzione su :8080
```

I test coprono: normalizzazione numeri, ricalcolo prezzi, opzioni obbligatorie, ordine minimo, token di tracciamento, rimozione dell'endpoint pubblico di avanzamento, login cucina, transizioni di stato, invio WhatsApp, idempotenza, creazione sessione Stripe, blocco cucina su pagamento pending, webhook firmato, firma non valida, sessione scaduta e retry pagamento.

## Deploy su Cloud Run

```bash
gcloud run deploy <servizio> \
  --source . \
  --region europe-west1 \
  --allow-unauthenticated \
  --max-instances=1 \
  --add-volume name=orders,type=cloud-storage,bucket=<bucket-ordini> \
  --add-volume-mount volume=orders,mount-path=/mnt/orders \
  --set-env-vars ORDERS_FILE=/mnt/orders/orders.json,KITCHEN_PIN=<pin>,SESSION_SECRET=<segreto>,PUBLIC_BASE_URL=https://<dominio>,STRIPE_SECRET_KEY=<sk_live>,STRIPE_WEBHOOK_SECRET=<whsec>,WHATSAPP_PROVIDER=meta,WHATSAPP_TOKEN=<token>,WHATSAPP_PHONE_NUMBER_ID=<id>,WHATSAPP_TEMPLATE_NAME=<template>
```

Il service account di runtime deve avere accesso al bucket (`roles/storage.objectAdmin` sul bucket). In alternativa usare Secret Manager per PIN e token.

## Limiti noti

- Persistenza single-instance su file; per più istanze serve un database.
- Pagamento con carta tramite Stripe: richiede account attivo e webhook configurato; rimborsi e ricevute si gestiscono dalla dashboard Stripe.
- ETA basata su minuti per zona, non su traffico reale o posizione del corriere.
- Invio WhatsApp reale subordinato a credenziali Meta/Twilio e, per messaggi business-initiated, a un template approvato.
- Assegnazione corriere rotatoria di demo; nessuna integrazione con flotte o app rider.

## Clienti e branch

| Branch | Contenuto | Servizio Cloud Run |
| --- | --- | --- |
| `main` | Scheletro dell'app con il locale demo (`src/data/demo.ts`) | nessuno |
| `pizza-da-omar` | Pizza da Omar, Torino: locale pilota con cui è stata sviluppata l'app | `pizza-da-omar` |
| `namaste-india` | Namaste Ristorante Indiano, Torino: primo cliente successivo | `namaste-india` |

### Regola

- Su `main` va solo ciò che serve a **tutti** i clienti: componenti, server, pagamenti, cucina, test generici.
- In un branch cliente vanno solo i **suoi** file:
  - `src/data/<slug>.ts`: anagrafica, menù, prezzi, zone, colori, caratteri, testi, corrieri, prefisso ordini;
  - `public/images/<slug>/`: foto;
  - `server/__tests__/<slug>.test.ts`: test del cliente;
  - `src/data/client.ts`: l'**unico** file condiviso che il branch modifica, per registrare il cliente.
- Una personalizzazione che diventa utile a tutti si porta su `main` in forma generica (configurabile), non copiando codice del cliente.

### Nuovo cliente

```bash
git checkout main && git pull
git checkout -b <slug-cliente>
cp src/data/demo.ts src/data/<slug-cliente>.ts      # poi personalizza
mkdir -p public/images/<slug-cliente>               # foto del locale
# in src/data/client.ts:
#   import { CLIENTE } from './<slug-cliente>';
#   export const CLIENT_RESTAURANTS: RestaurantConfig[] = [CLIENTE];
npm test && npm run build
git push -u origin <slug-cliente>
```

Il locale demo resta registrato anche nei branch cliente perché i test generici lo usano (`slug: 'demo'`).

### Aggiornare un cliente con le novità dello scheletro

```bash
git checkout <slug-cliente>
git merge main        # i conflitti sono rari: il cliente tocca solo client.ts e file propri
npm test
```

### Pubblicare un cliente

Il deploy di un cliente si fa **sempre dal suo branch**, mai da `main`:

```bash
git checkout <slug-cliente>
gcloud run deploy <slug-cliente> --source . --region europe-west1 --allow-unauthenticated \
  --update-env-vars KITCHEN_PIN=<pin>,SESSION_SECRET=<segreto>,PUBLIC_BASE_URL=https://<url-servizio>
```

Usare `--update-env-vars` (non `--set-env-vars`) per non cancellare variabili già presenti, come le chiavi Stripe del cliente.
