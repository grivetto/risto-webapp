# Risto WebApp

Piattaforma web di ordinazione diretta per ristoranti, pizzerie e locali con consegna a domicilio. Ogni locale è definito da un file di configurazione: la stessa applicazione serve più insegne, menu, zone di consegna e regole di prezzo senza fork del codice.

La prima configurazione inclusa è **Pizza da Omar** (Torino, Via Michele Lessona 41/C), usata come deploy di riferimento.

- Web app cliente: menu illustrato, personalizzazione piatti, vassoio, ordine minimo, consegna gratuita, tracciamento.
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
- [Aggiungere un locale](#aggiungere-un-locale)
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

1. Il cliente compone il vassoio e invia l'ordine (pagamento alla consegna).
2. L'ordine compare subito nell'area cucina; il personale lo accetta.
3. Quando il piatto è pronto e la borsa passa al corriere, la cucina preme **Consegnato al corriere**.
4. Il server calcola l'orario di arrivo stimato in base alla zona e invia un WhatsApp al cliente con ETA e link di tracciamento.
5. Il cliente segue lo stato su una pagina protetta da token; la cucina chiude la comanda alla consegna.

Nessuno stato avanza da solo: ogni passaggio è un'azione esplicita della cucina. Il vecchio endpoint pubblico di avanzamento è stato rimosso.

## Funzionalità

- **Menu multi-locale** con categorie, badge, ricerca e personalizzazione ingredienti/salse.
- **Prezzi autorevoli**: il client invia solo `itemId`, quantità e opzioni; il server ricalcola prezzo, etichette e totale dal menu. I prezzi inviati dal browser vengono ignorati.
- **Regole commerciali per locale**: ordine minimo, soglia consegna gratuita, costo consegna, tempi di preparazione.
- **Area cucina** con PIN, code per stato, tempo trascorso, evidenza delle comande in ritardo, avviso sonoro sui nuovi ordini.
- **Tracciamento cliente** tramite token casuale per ordine (niente ID indovinabili).
- **WhatsApp** al passaggio al corriere con ETA, più avviso opzionale alla cucina su nuovo ordine.
- **Fallback operativo**: se il provider WhatsApp non è configurato, la comanda espone un link `wa.me` con il messaggio già compilato.
- **Pagamento alla consegna** (contanti, POS, Satispay). Nessun dato di carta viene richiesto, trasmesso o salvato.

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
| `PUBLIC_BASE_URL` | origine della richiesta | Base URL usata nei link WhatsApp di tracciamento. |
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
| `GET` | `/api/health` | Stato servizio, configurazione cucina e provider WhatsApp. |
| `GET` | `/api/restaurant?slug=` | Configurazione e menu del locale. |
| `POST` | `/api/orders` | Crea un ordine. Restituisce ordine e `trackingUrl`. |
| `GET` | `/api/orders/:id?t=TOKEN` | Stato ordine per il cliente. Senza token: 403. |

Cucina (cookie `risto_kitchen`, ottenuto con PIN):

| Metodo | Endpoint | Descrizione |
| --- | --- | --- |
| `POST` | `/api/kitchen/login` | Body `{"pin":"…"}`. |
| `POST` | `/api/kitchen/logout` | Cancella la sessione. |
| `GET` | `/api/kitchen/session` | Stato autenticazione e provider WhatsApp. |
| `GET` | `/api/kitchen/orders` | Tutte le comande (max 300). |
| `POST` | `/api/kitchen/orders/:id/stage` | Body `{"stage":"in_cucina\|pronto\|corriere\|consegnato","etaMinutes":8}`. |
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
- Nessun dato di carta raccolto: i pagamenti avvengono alla consegna.
- Header `X-Robots-Tag: noindex` su `/cucina` e `/api/kitchen`.
- Rate limit sulla creazione ordini per IP.

## Test e build

```bash
npm test          # 13 test di integrazione API (pricing, auth, stati, WhatsApp)
npm run build     # client + bundle server
npm start         # server di produzione su :8080
```

I test coprono: normalizzazione numeri, ricalcolo prezzi, opzioni obbligatorie, ordine minimo, token di tracciamento, rimozione dell'endpoint pubblico di avanzamento, login cucina, transizioni di stato, invio WhatsApp e idempotenza.

## Deploy su Cloud Run

```bash
gcloud run deploy <servizio> \
  --source . \
  --region europe-west1 \
  --allow-unauthenticated \
  --max-instances=1 \
  --add-volume name=orders,type=cloud-storage,bucket=<bucket-ordini> \
  --add-volume-mount volume=orders,mount-path=/mnt/orders \
  --set-env-vars ORDERS_FILE=/mnt/orders/orders.json,KITCHEN_PIN=<pin>,SESSION_SECRET=<segreto>,WHATSAPP_PROVIDER=meta,WHATSAPP_TOKEN=<token>,WHATSAPP_PHONE_NUMBER_ID=<id>,WHATSAPP_TEMPLATE_NAME=<template>
```

Il service account di runtime deve avere accesso al bucket (`roles/storage.objectAdmin` sul bucket). In alternativa usare Secret Manager per PIN e token.

## Aggiungere un locale

1. Aggiungere una voce in `src/data/restaurants.ts` con slug, anagrafica, regole commerciali, `deliveryZones` e `deliveryZoneMinutes`.
2. Definire categorie e piatti con `optionGroups` (single/multi, prezzi extra).
3. Aprire il locale con `?locale=<slug>`.

Nessun'altra modifica è necessaria: API, cucina e tracciamento sono condivisi. L'area cucina mostra le comande di tutti i locali configurati; per una separazione per sede serve un filtro `restaurantSlug` (estensione prevista).

## Limiti noti

- Persistenza single-instance su file; per più istanze serve un database.
- Nessun gateway di pagamento online: solo pagamento alla consegna.
- ETA basata su minuti per zona, non su traffico reale o posizione del corriere.
- Invio WhatsApp reale subordinato a credenziali Meta/Twilio e, per messaggi business-initiated, a un template approvato.
- Assegnazione corriere rotatoria di demo; nessuna integrazione con flotte o app rider.
