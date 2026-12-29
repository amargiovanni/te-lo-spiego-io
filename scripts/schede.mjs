// Cosa c'è in ogni anteprima. Usato da anteprime.mjs per disegnarle e dal test per scoprire quelle vecchie.
import { createHash } from 'node:crypto';
import { CATEGORIE, FONT, GUIDE } from '../src/generated.js';
import { capisci, disegno } from '../src/disegni.js';
import { esc } from '../src/pagine.js';

// Un colore scuro per argomento, tutti leggibili col bianco.
const COLORI = { telefono: '#0b3d91', chiamate: '#0f5c4a', whatsapp: '#11603a', foto: '#5b2a86', internet: '#0a5270', email: '#8a1c5c', truffe: '#8c1d18',
  documenti: '#4a3b8f', salute: '#9b1b3f', soldi: '#5c4a00', tv: '#27314f', computer: '#1f4e79', casa: '#7a3b00', viaggi: '#005f63', svago: '#6b2150' };
const CHIARO = '#fffdf7', GIALLO = '#ffd23f';

const pagina = (colore, corpo) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:A;font-weight:400;src:url(data:font/woff2;base64,${FONT[400]})}
@font-face{font-family:A;font-weight:700;src:url(data:font/woff2;base64,${FONT[700]})}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:630px;overflow:hidden;background:${colore};color:${CHIARO};font:700 40px/1.15 A,sans-serif;position:relative}
.cerchio{position:absolute;border-radius:50%;background:#fff;opacity:.07}
.testo{position:absolute;left:64px;top:56px;bottom:56px;width:620px;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start}
.marchio{background:${GIALLO};color:#111;border-radius:999px;padding:14px 30px 12px;font-size:36px}
h1{font-size:92px;line-height:1.08;letter-spacing:-.01em;text-wrap:balance}
.sotto{font-size:36px;font-weight:400}
.foglio{position:absolute;right:56px;top:75px;width:430px;height:480px;background:${CHIARO};border-radius:44px;transform:rotate(3deg);box-shadow:0 30px 60px rgba(0,0,0,.35);display:grid;place-items:center}
.foglio svg{width:372px;height:420px;font-family:A}
.foglio .grande{font-size:240px;line-height:1}
</style><body><div class="cerchio" style="width:560px;height:560px;right:-170px;top:-230px"></div><div class="cerchio" style="width:380px;height:380px;left:-150px;bottom:-220px"></div>${corpo}`;

const scheda = ({ colore, titolo, sotto, figura, marchio = 'Te lo spiego io' }) => pagina(colore,
  `<div class="testo"><span class="marchio">${marchio}</span><h1>${esc(titolo)}</h1><p class="sotto">${esc(sotto)}</p></div><div class="foglio">${figura}</div>`);

const emoji = e => `<span class="grande">${e}</span>`;

const home = pagina(COLORI.telefono, `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:44px;text-align:center">
<h1 style="font-size:124px">Te lo spiego io</h1>
<div style="width:980px;background:#fff;border:8px solid ${GIALLO};border-radius:40px;padding:30px 30px 30px 48px;display:flex;justify-content:space-between;align-items:center;color:#555;font-weight:400;font-size:46px">
<span>Cosa ti serve sapere?</span><span style="background:${COLORI.telefono};color:#fff;font-weight:700;border-radius:24px;padding:22px 40px">🔍 Cerca</span></div>
<p style="font-size:44px">${GUIDE.length} guide semplici, un passo alla volta</p>
<p style="font-size:64px;letter-spacing:.3em">📱💬📷🛡️❤️💶📺</p></div>`);

export const lavori = [['home', home]];
for (const c of CATEGORIE) {
  const n = GUIDE.filter(g => g.cat === c.id).length;
  lavori.push([`argomento-${c.id}`, scheda({ colore: COLORI[c.id], titolo: c.nome, sotto: `${n} guide passo passo`, figura: emoji(c.emoji) })]);
}
const PREFERITI = ['icona', 'telecomando', 'tondo', 'chiama', 'riga', 'interruttore', 'bottone', 'tasto', 'tieni', 'tastiera', 'inquadra', 'cursore', 'allarga', 'app', 'percorso', 'scorri'];
for (const g of GUIDE) {
  // Il disegno che racconta meglio la guida: un simbolo o una voce precisa, non il primo tocco generico.
  const candidati = g.blocchi.flatMap(b => b.passi).map((p, i) => {
    const imposto = g.disegni[p];
    const tipo = imposto?.split(':')[0] ?? capisci(p, g.cat)?.[0];
    const posto = PREFERITI.indexOf(tipo);
    return { svg: disegno(p, { cat: g.cat, imposto }), voto: (posto < 0 ? PREFERITI.length : posto) * 100 - i };
  }).filter(c => c.svg).sort((a, b) => a.voto - b.voto);
  const figura = candidati[0]?.svg ?? emoji(CATEGORIE.find(c => c.id === g.cat).emoji);
  const n = Math.max(...['iphone', 'android'].map(t => g.blocchi.filter(b => b.per === t || b.per === 'tutti').flatMap(b => b.passi).length));
  lavori.push([g.slug, scheda({ colore: COLORI[g.cat], titolo: g.titolo, sotto: `${n} passi semplici, uno alla volta`, figura })]);
}

export const impronta = html => createHash('sha256').update(html).digest('hex').slice(0, 10);
