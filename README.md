# Te lo spiego io

Guide semplici, un passo alla volta, su telefono, WhatsApp, truffe, documenti, salute, soldi, televisione, computer e casa.
Pensato per essere dato direttamente a una persona anziana: https://telospiegoio.margio.uk

Niente account, cookie, pubblicità o statistiche. La scelta "iPhone o Android" e la grandezza delle lettere restano nel browser.

## Aggiungere o correggere una guida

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

Poi `npm test` e `npm run deploy`.

## Da ricontrollare ogni tanto

I nomi delle voci nei telefoni e in WhatsApp cambiano con gli aggiornamenti. Cambiano anche le regole su SPID, carta d'identità, canone RAI (guide in `content/08-documenti.txt`).
Le istruzioni non sono state provate una per una su telefoni veri.

## Comandi

- `npm test`: genera `src/generated.js`, controlla le guide, le pagine e la ricerca.
- `npm run dev`: prova in locale.
- `npm run deploy`: pubblica il Worker `te-lo-spiego-io` sull'account Cloudflare personale.

Il sito sta tutto dentro il Worker, senza asset statici: dall'ambiente cloud il loro caricamento fallisce.
