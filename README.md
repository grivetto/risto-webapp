# Risto WebApp — Pizza da Omar (Torino)

Web app modulare di ordinazione diretta a domicilio con menù illustrato, personalizzazione ingredienti e salse, vassoio con calcolo consegna gratuita, pagamento rapido e tracciamento dello stato del corriere.

Primo locale configurato: **Pizza da Omar — Via Michele Lessona 41/C, Torino (Parella / Pozzo Strada)**.

## Avvio in sviluppo

```bash
npm install
npm run dev
```

L'applicazione si apre su `http://127.0.0.1:5173`.

## Build e server di produzione (Cloud Run)

```bash
npm run build
npm start
```

## Aggiungere altri locali di test

I dati dei locali sono centralizzati in `src/data/restaurants.ts` nell'oggetto `RESTAURANTS` e caricabili tramite parametro URL `?locale=<slug>`.
