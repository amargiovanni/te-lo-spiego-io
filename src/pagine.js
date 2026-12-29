import { ANTEPRIME, CATEGORIE, GUIDE, SCHERMATE } from './generated.js';
import { disegno } from './disegni.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const FREQUENTI = [
  'come-ingrandire-le-scritte-del-telefono', 'come-alzare-il-volume-della-suoneria',
  'come-mandare-una-foto', 'come-fare-una-videochiamata', 'come-collegarsi-al-wi-fi',
  'come-riconoscere-una-truffa', 'come-ritirare-le-medicine-con-la-ricetta-elettronica',
  'la-televisione-non-si-accende',
];

const perSlug = new Map(GUIDE.map(g => [g.slug, g]));
const catDi = id => CATEGORIE.find(c => c.id === id);

export const link = g => `<li><a class="voce" href="/g/${g.slug}"><span aria-hidden="true">${catDi(g.cat).emoji}</span><span>${esc(g.titolo)}</span></a></li>`;
const elenco = lista => `<ul class="elenco">${lista.map(link).join('')}</ul>`;

export const SITO = 'https://telospiegoio.margio.uk';

// I metatag che chat e social leggono per l'anteprima del link.
function condivisione({ percorso, nome, titolo, descr, alt, tipo }) {
  const a = ANTEPRIME[nome] ?? ANTEPRIME.home;
  const img = `${SITO}/anteprima/${ANTEPRIME[nome] ? nome : 'home'}.png?v=${a?.v}`;
  const meta = { 'og:type': tipo, 'og:site_name': 'Te lo spiego io', 'og:locale': 'it_IT', 'og:url': SITO + percorso, 'og:title': titolo, 'og:description': descr,
    'og:image': img, 'og:image:type': 'image/png', 'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': alt };
  return `<link rel="canonical" href="${SITO}${percorso}">
${Object.entries(meta).map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`).join('\n')}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titolo)}">
<meta name="twitter:description" content="${esc(descr)}">
<meta name="twitter:image" content="${img}">
<meta name="twitter:image:alt" content="${esc(alt)}">`;
}

function pagina(titolo, corpo, { descr = 'Guide semplici, un passo alla volta, per telefono, computer, televisione e tanto altro.', casa = false, social } = {}) {
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titolo)}</title>
<meta name="description" content="${esc(descr)}">
${social ? condivisione({ tipo: 'website', titolo, descr, alt: titolo, ...social }) : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#0b3d91">
<link rel="stylesheet" href="/stile.css">
<link rel="icon" href="/icona.png">
<link rel="apple-touch-icon" href="/icona.png">
<link rel="manifest" href="/manifest.webmanifest">
<script type="module" src="/app.js"></script>
</head>
<body>
<a class="salta" href="#contenuto">Vai al contenuto</a>
<header>
${casa ? '<span class="marchio">Te lo spiego io</span>' : '<a class="marchio" href="/">← Inizio</a>'}
<span class="lettere" hidden>
<button type="button" data-lettere="-1" aria-label="A− lettere più piccole">A−</button>
<button type="button" data-lettere="1" aria-label="A+ lettere più grandi">A+</button>
</span>
</header>
<main id="contenuto">
${corpo}
</main>
<footer>
<p>I telefoni non sono tutti uguali: se un nome sullo schermo è un po' diverso, cerca quello che gli somiglia.</p>
<p>Questo sito non chiede password, non chiede soldi e non ti telefona mai.</p>
</footer>
</body>
</html>`;
}

const modulo = (q = '') => `<form class="cerca" action="/cerca" method="get" role="search">
<label for="q">Scrivi cosa vuoi fare</label>
<input id="q" name="q" type="search" value="${esc(q)}" placeholder="per esempio: mandare una foto" autocomplete="off" enterkeyhint="search">
<button type="submit">🔍 Cerca</button>
</form>`;

export const home = () => pagina('Te lo spiego io: guide semplici passo passo', `
<h1>Cosa ti serve sapere?</h1>
${modulo()}
<div id="risultati" aria-live="polite"></div>
<div id="sotto">
<h2>Le domande più comuni</h2>
${elenco(FREQUENTI.map(s => perSlug.get(s)))}
<h2>Oppure scegli un argomento</h2>
<ul class="argomenti">${CATEGORIE.map(c => `<li><a href="/argomento/${c.id}"><span aria-hidden="true">${c.emoji}</span>${esc(c.nome)}</a></li>`).join('')}</ul>
</div>`, { casa: true, social: { percorso: '/', nome: 'home', titolo: 'Te lo spiego io', alt: 'Te lo spiego io: guide semplici, un passo alla volta',
  descr: `${GUIDE.length} guide semplici su telefono, WhatsApp, truffe, salute e TV. Scrivi cosa ti serve e leggi i passi, con i disegni.` } });

export const risultati = (q, lista) => pagina(`${q || 'Cerca'} · Te lo spiego io`, `
<h1>Cerca</h1>
${modulo(q)}
<div id="risultati" aria-live="polite">
${lista.length ? `<h2>Ecco cosa ho trovato</h2>${elenco(lista)}`
    : `<h2>Non ho trovato niente</h2><p>Prova con una o due parole semplici, per esempio <strong>foto</strong> o <strong>volume</strong>. Oppure <a href="/">scegli un argomento</a>.</p>`}
</div>`);

export function argomento(id) {
  const c = catDi(id);
  return c && pagina(`${c.nome} · Te lo spiego io`, `<h1><span aria-hidden="true">${c.emoji}</span> ${esc(c.nome)}</h1>${elenco(GUIDE.filter(g => g.cat === id))}`, {
    descr: `${c.nome}: ${GUIDE.filter(g => g.cat === id).length} guide semplici, un passo alla volta.`,
    social: { percorso: `/argomento/${id}`, nome: `argomento-${id}`, titolo: c.nome, alt: `${c.nome}: guide di Te lo spiego io` } });
}

const NOMI = { iphone: 'iPhone', android: 'Android' };

export function guida(slug) {
  const g = perSlug.get(slug);
  if (!g) return;
  const due = g.blocchi.some(b => b.per !== 'tutti');
  // I passi comuni continuano la numerazione del tipo di telefono scelto.
  const n = { iphone: 0, android: 0, tutti: 0 };
  const visto = { iphone: 0, android: 0, tutti: 0 };
  let disegni = false;
  const figura = (b, p) => {
    const n = ++visto[b.per];
    const foto = ['png', 'jpg', 'webp'].map(e => `${g.slug}--${b.per}-${n}.${e}`).find(f => SCHERMATE[f]);
    if (foto) return `<img class="disegno" src="/schermate/${foto}" alt="" loading="lazy">`;
    const d = disegno(p, { cat: g.cat, imposto: g.disegni[p] });
    disegni ||= !!d;
    return d;
  };
  const blocchi = g.blocchi.map(b => {
    const chiavi = b.per === 'tutti' ? ['iphone', 'android', 'tutti'] : [b.per];
    const da = n[b.per] + 1;
    for (const k of chiavi) n[k] += b.passi.length;
    return `${b.per === 'tutti' ? '' : `<h2 class="per" data-per="${b.per}">Se hai ${b.per === 'iphone' ? 'un iPhone' : 'un telefono Android'}</h2>`}
<ol class="passi" start="${da}" style="counter-reset: passo ${da - 1}" data-per="${b.per}">${b.passi.map(p => `<li><span class="passo">${esc(p)}</span>${figura(b, p)}</li>`).join('')}</ol>`;
  }).join('');
  const simili = GUIDE.filter(x => x.cat === g.cat && x !== g);
  const i = GUIDE.filter(x => x.cat === g.cat).indexOf(g);
  return pagina(`${g.titolo} · Te lo spiego io`, `
<article>
<h1>${esc(g.titolo)}</h1>
${due ? `<div class="scelta" hidden role="group" aria-label="Che telefono hai?">
<p>Che telefono hai?</p>
${Object.entries(NOMI).map(([k, v]) => `<button type="button" data-tel="${k}" aria-pressed="false">${v}</button>`).join('')}
</div>` : ''}
${blocchi}
${disegni ? '<p class="avviso">I disegni sono esempi: sul tuo schermo colori e posizioni possono essere diversi.</p>' : ''}
${g.note.map(t => `<p class="nota"><strong>Attenzione.</strong> ${esc(t)}</p>`).join('')}
<p class="azioni" hidden><button type="button" data-leggi>🔊 Leggimi i passi</button> <button type="button" data-stampa>🖨️ Stampa</button></p>
</article>
<h2>Altre cose utili</h2>
${elenco([...simili.slice(i), ...simili.slice(0, i)].slice(0, 5))}
<p><a class="grande" href="/">Cerca un'altra cosa</a></p>`, { descr: `Te lo spiego io, un passo alla volta: ${g.blocchi[0].passi.slice(0, 2).join(' ')}`,
    social: { percorso: `/g/${g.slug}`, nome: g.slug, titolo: g.titolo, alt: `${g.titolo}: la guida di Te lo spiego io`, tipo: 'article' } });
}

export const nonTrovata = () => pagina('Pagina non trovata · Te lo spiego io', `<h1>Questa pagina non c'è</h1><p><a class="grande" href="/">Torna all'inizio</a></p>`);
