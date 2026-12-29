# Te lo spiego io

Guide semplici, un passo alla volta, su telefono, WhatsApp, truffe, documenti, salute, soldi, televisione, computer e casa.
Pensato per essere dato direttamente a una persona anziana: https://telospiegoio.margio.uk

Niente account, cookie, pubblicità o statistiche. La scelta "iPhone o Android" e la grandezza delle lettere restano nel browser.

## Aggiungere o correggere una guida

Una guida è completa solo con la sua anteprima. Nell'ordine:

1. Scrivi la guida in `content/` (formato qui sotto).
2. `npm run anteprime`: disegna l'immagine per chat e social della guida nuova o cambiata (serve Chromium: la prima volta `npx playwright install chromium`).
3. Guarda l'immagine in `anteprime/`, col nome della guida: il titolo si legge, il disegno c'entra.
4. `npm test`: fallisce se un'anteprima manca o è vecchia.
5. Committa `content/` insieme ad `anteprime/`, poi `npm run deploy`.

Le guide stanno in `content/`, un file per argomento:

```
@ id | emoji | Nome dell'argomento
# Titolo della guida
? parole con cui qualcuno la cercherebbe
- passo valido per tutti
[iPhone]
- passo solo per iPhone
[Android]
- passo solo per Android
[tutti]
- passo di nuovo per tutti
! avvertenza
```

## Disegni e screenshot

Ogni passo che parla di qualcosa sullo schermo, di un tasto o di un gesto ha un disegno, fatto da `src/disegni.js` leggendo il testo.
Se sbaglia, in fondo al passo si impone: `- Premi il tasto. {tasto:su}`, oppure `{niente}`.

Uno screenshot vero messo in `schermate/` prende il posto del disegno: `titolo-della-guida--iphone-2.png` è il secondo passo della parte iPhone (`android`, `tutti` allo stesso modo).
Elenco di quelli più utili: `docs/screenshot-utili.md`.

## Anteprime per chat e social

Ogni pagina ha i metatag (Open Graph e Twitter) e un'immagine 1200x630 in `anteprime/`. I contenuti di ogni immagine sono in `scripts/schede.mjs`, i metatag in `src/pagine.js`.
`anteprime/indice.json` tiene un'impronta per immagine: cambiando titolo, passi o grafica si rifanno solo quelle toccate.
WhatsApp e i social tengono in memoria le anteprime: dopo una modifica un link già condiviso può mostrare ancora quella vecchia.

## Da ricontrollare ogni tanto

I nomi delle voci nei telefoni e in WhatsApp cambiano con gli aggiornamenti. Cambiano anche le regole su SPID, carta d'identità, canone RAI (guide in `content/08-documenti.txt`).
Le istruzioni non sono state provate una per una su telefoni veri.

## Comandi

- `npm run anteprime`: rifà le immagini di anteprima cambiate.
- `npm test`: genera `src/generated.js`, controlla le guide, le pagine, la ricerca e le anteprime.
- `npm run dev`: prova in locale.
- `npm run deploy`: pubblica il Worker `te-lo-spiego-io` sull'account Cloudflare personale.

Il sito sta tutto dentro il Worker, senza asset statici: dall'ambiente cloud il loro caricamento fallisce.
