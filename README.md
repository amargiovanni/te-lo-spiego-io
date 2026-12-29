<div align="center">

<a href="https://telospiegoio.margio.uk">
  <img src="docs/img/copertina.png" alt="Te lo spiego io: guide semplici per nonni, zii e genitori. Tre telefoni mostrano la ricerca e una guida con i disegni." width="100%">
</a>

<br><br>

### «Come si fa a mandare una foto?»<br>Non serve più telefonare ai nipoti. 📞😅

<br>

[![Apri il sito](https://img.shields.io/badge/👉_APRI_IL_SITO-telospiegoio.margio.uk-0b3d91?style=for-the-badge)](https://telospiegoio.margio.uk)

![Guide](https://img.shields.io/badge/guide-300%2B-ffd23f?style=flat-square)
![Argomenti](https://img.shields.io/badge/argomenti-15-14763a?style=flat-square)
![Cookie](https://img.shields.io/badge/cookie-zero-c25100?style=flat-square)
![Account](https://img.shields.io/badge/account-nessuno-5b2a86?style=flat-square)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white)

[Il sito](#-cosè) · [I disegni](#-un-disegno-vale-più-di-mille-telefonate) · [Gli argomenti](#-cosa-cè-dentro) · [Come funziona](#️-sotto-il-cofano) · [Aggiungere una guida](#aggiungere-o-correggere-una-guida)

</div>

---

## 💛 Cos'è

**Te lo spiego io** è un sito da dare in mano a una persona anziana e lasciarla fare. Si apre, c'è una ricerca enorme, si scrive quello che viene in mente e compaiono i passi da seguire, **uno alla volta**.

| | |
|---|---|
| 🔍 **Ricerca che capisce** | Regge gli errori di battitura e le parole di tutti i giorni: «uozzap», «telefonino», «pasword wifi». |
| 🔠 **Lettere grandi** | E con **A+** ancora più grandi. |
| 🖼️ **Disegni** | Dove toccare, quale tasto premere, da che parte scorrere. |
| 🔊 **Legge ad alta voce** | Un tasto e il telefono recita i passi, con calma. |
| 📱 **iPhone o Android** | Ognuno vede le istruzioni per il suo. |
| 🖨️ **Si stampa** | Per chi si fida di più del foglio sul frigorifero. |
| 🛡️ **Non chiede niente** | Niente account, password, soldi, pubblicità, cookie o statistiche. |

> [!TIP]
> Prova con un parente: mandagli il link di una guida, non della home. Per esempio [come riconoscere una truffa](https://telospiegoio.margio.uk/g/come-riconoscere-una-truffa) o [come ingrandire le scritte](https://telospiegoio.margio.uk/g/come-ingrandire-le-scritte-del-telefono).

## 👆 Un disegno vale più di mille telefonate

<img src="docs/img/disegni.png" alt="Otto esempi di disegni: quale app aprire, quale voce toccare, come scorrere, quali tasti premere, tenere il dito, il telecomando, la tastiera del computer, chiamare il 112." width="100%">

Non sono screenshot: li disegna il codice, **leggendo il testo di ogni passo**. Scrivi «Tocca Schermo e luminosità» e compare la voce giusta con la mano sopra. Nessuna immagine da ritagliare, niente che pesi, nessun dato personale finito per sbaglio in una foto.

## 💌 Bello anche quando lo condividi

Ogni pagina ha la sua anteprima per chat e social, con titolo, colore dell'argomento e un disegno preso dalla guida.

<img src="docs/img/anteprime.png" alt="Quattro anteprime: la home, riconoscere una truffa, accendere la torcia, fare una bella foto." width="100%">

## 📚 Cosa c'è dentro

| | | |
|---|---|---|
| 📱 Il telefono | 📞 Chiamate e rubrica | 💬 WhatsApp |
| 📷 Foto e video | 🌐 Internet e Wi-Fi | ✉️ La posta elettronica |
| 🛡️ Truffe e sicurezza | 🪪 Documenti, SPID e uffici | ❤️ Salute e farmacia |
| 💶 Soldi, bollette e acquisti | 📺 La televisione | 💻 Il computer |
| 🏠 Casa ed elettrodomestici | 🚌 Muoversi e viaggiare | 🎵 Musica, video e passatempi |

## ⚙️ Sotto il cofano

Un solo Worker Cloudflare. Nessun database, nessun framework, nessuna intelligenza artificiale a rispondere: i testi sono file che puoi leggere e correggere a mano.

```mermaid
flowchart LR
    A["📝 content/*.txt<br>le guide"] --> B["build.mjs"]
    A --> C["🎨 anteprime.mjs<br>Playwright"]
    C --> D["🖼️ anteprime/*.png"]
    D --> B
    B --> E["⚡ Worker<br>pagine, ricerca, disegni"]
    E --> F["👵 Nonna"]
```

```text
content/     le guide, un file per argomento
src/         Worker, pagine, ricerca e disegni
scripts/     build e immagini
anteprime/   una figura 1200x630 per pagina
schermate/   screenshot veri, se e quando ci saranno
test/        controlli su guide, pagine, ricerca e anteprime
```

## 🚀 Partire in un minuto

```bash
git clone https://github.com/amargiovanni/te-lo-spiego-io.git
cd te-lo-spiego-io
npm install
npm test        # costruisce e controlla tutto
npm run dev     # sito in locale
```

| Comando | Cosa fa |
|---|---|
| `npm test` | genera `src/generated.js`, controlla le guide, le pagine, la ricerca e le anteprime |
| `npm run dev` | prova in locale |
| `npm run anteprime` | rifà le immagini di anteprima cambiate |
| `npm run readme` | rifà le immagini di questa pagina |
| `npm run deploy` | pubblica il Worker `te-lo-spiego-io` sull'account Cloudflare personale |

## Aggiungere o correggere una guida

Una guida è completa solo con la sua anteprima. Nell'ordine:

1. ✍️ Scrivi la guida in `content/` (formato qui sotto).
2. 🎨 `npm run anteprime`: disegna l'immagine per chat e social della guida nuova o cambiata (serve Chromium: la prima volta `npx playwright install chromium`).
3. 👀 Guarda l'immagine in `anteprime/`, col nome della guida: il titolo si legge, il disegno c'entra.
4. ✅ `npm test`: fallisce se un'anteprima manca o è vecchia.
5. 🚢 Committa `content/` insieme ad `anteprime/`, poi `npm run deploy`.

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

> [!IMPORTANT]
> Frasi brevi, un gesto per passo, niente paroloni. Se tua nonna deve chiedere cosa vuol dire, riscrivila.

### Disegni e screenshot

Ogni passo che parla di qualcosa sullo schermo, di un tasto o di un gesto ha un disegno, fatto da `src/disegni.js` leggendo il testo.
Se sbaglia, in fondo al passo si impone: `- Premi il tasto. {tasto:su}`, oppure `{niente}`.

Uno screenshot vero messo in `schermate/` prende il posto del disegno: `titolo-della-guida--iphone-2.png` è il secondo passo della parte iPhone (`android`, `tutti` allo stesso modo).
Elenco di quelli più utili: [`docs/screenshot-utili.md`](docs/screenshot-utili.md).

### Anteprime per chat e social

Ogni pagina ha i metatag (Open Graph e Twitter) e un'immagine 1200x630 in `anteprime/`. I contenuti di ogni immagine sono in `scripts/schede.mjs`, i metatag in `src/pagine.js`.
`anteprime/indice.json` tiene un'impronta per immagine: cambiando titolo, passi o grafica si rifanno solo quelle toccate.
WhatsApp e i social tengono in memoria le anteprime: dopo una modifica un link già condiviso può mostrare ancora quella vecchia.

## 🔎 Da ricontrollare ogni tanto

> [!WARNING]
> Le istruzioni non sono state provate una per una su telefoni veri. I nomi delle voci nei telefoni e in WhatsApp cambiano con gli aggiornamenti, e cambiano anche le regole su SPID, carta d'identità e canone RAI (guide in `content/08-documenti.txt`).

Il sito sta tutto dentro il Worker, senza asset statici: dall'ambiente cloud il loro caricamento fallisce.

---

<div align="center">

**Fatto con pazienza, per chi ne ha bisogno e per chi ne ha poca.** 💛

</div>
