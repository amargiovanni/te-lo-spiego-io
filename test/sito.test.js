import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { disegno } from '../src/disegni.js';
import { readFileSync } from 'node:fs';
import { impronta, lavori } from '../scripts/schede.mjs';
import { prepara } from '../src/cerca.js';
import { CATEGORIE, GUIDE } from '../src/generated.js';

const get = path => worker.fetch(new Request('https://x.test' + path));
const cerca = prepara(GUIDE.map(g => ({ ...g, gruppo: CATEGORIE.find(c => c.id === g.cat).nome, testo: g.blocchi.flatMap(b => b.passi).join(' ') })));

test('ci sono centinaia di guide, tutte complete', () => {
  assert.ok(GUIDE.length >= 300, String(GUIDE.length));
  for (const g of GUIDE) {
    assert.ok(g.parole, 'senza parole di ricerca: ' + g.titolo);
    for (const tel of ['iphone', 'android']) {
      const passi = g.blocchi.filter(b => b.per === tel || b.per === 'tutti').flatMap(b => b.passi);
      assert.ok(passi.length >= 2, `pochi passi per ${tel}: ${g.titolo}`);
    }
  }
});

test('ogni pagina risponde', async () => {
  const percorsi = ['/', '/cerca?q=foto', '/stile.css', '/app.js', '/cerca.js', '/indice.json', '/font-400.woff2', '/icona.png',
    '/manifest.webmanifest', '/sitemap.xml', '/robots.txt', ...CATEGORIE.map(c => '/argomento/' + c.id), ...GUIDE.map(g => '/g/' + g.slug)];
  for (const p of percorsi) assert.equal((await get(p)).status, 200, p);
  assert.equal((await get('/g/non-esiste')).status, 404);
  assert.ok(!(await (await get('/')).text()).includes('undefined'));
});

test('la domanda scritta nella ricerca non diventa HTML', async () => {
  const h = await (await get('/cerca?q=' + encodeURIComponent('"><script>x</script>'))).text();
  assert.ok(!h.includes('<script>x'));
});

// domanda come la scriverebbe una persona -> una guida che deve stare tra le prime tre
const PROVE = {
  'scritte piccole': 'ingrandire-le-scritte-del-telefono',
  'non sento il telefono quando squilla': 'volume-della-suoneria',
  'come mando una foto a mia figlia': 'mandare-una-foto',
  'mandare foto uozzap': 'mandare-una-foto',
  'telefonino scarico': 'caricare-il-telefono',
  'pasword wifi': 'collegarsi-al-wi-fi',
  'la tv non si accende': 'televisione-non-si-accende',
  'ricetta del dottore': 'ricetta',
  'messaggio della banca conto bloccato': 'conto-in-banca-e-bloccato',
  'videochiamata nipoti': 'videochiamata',
  'ho perso il telefono': 'perdo-il-telefono',
  'spid poste': 'spid-alle-poste',
  'puzza di gas': 'odore-di-gas',
  'canali spariti': 'risintonizzare',
  'torcia': 'torcia',
  'il telefono parla da solo': 'parla-da-solo',
  'ambulanza': 'chiamare-i-soccorsi',
  'vocale': 'messaggio-vocale',
  'sveglia': 'impostare-la-sveglia',
  'pensione': 'pensione',
  'ingrandre scrite': 'ingrandire-le-scritte',
  'come si fa lo screenshot': 'foto-dello-schermo',
  'mettere whatsapp': 'cancellato-whatsapp',
  'bolletta troppo cara': 'bolletta-e-troppo-alta',
  'vedere la partita': 'la-partita',
  'mi hanno rubato il portafoglio': 'portafoglio',
  'la luce è andata via': 'saltata-la-corrente',
  'biglietto treno': 'biglietto-del-treno',
};
test('la ricerca capisce le domande comuni', () => {
  const sbagliate = Object.entries(PROVE).flatMap(([q, atteso]) => {
    const primi = cerca(q, 3).map(g => g.slug);
    return primi.some(s => s.includes(atteso)) ? [] : [`${q} -> ${primi.join(', ') || 'niente'}`];
  });
  assert.deepEqual(sbagliate, []);
});

test('i passi sullo schermo hanno un disegno', () => {
  const svg = GUIDE.flatMap(g => g.blocchi.flatMap(b => b.passi.map(p => disegno(p, { cat: g.cat, imposto: g.disegni[p] })))).filter(Boolean);
  assert.ok(svg.length > 500, String(svg.length));
  for (const s of svg) assert.ok(!/undefined|NaN|\{/.test(s), s);
});

test('ogni pagina da condividere ha i metatag e la sua anteprima', async () => {
  for (const [percorso, nome] of [['/', 'home'], ...CATEGORIE.map(c => ['/argomento/' + c.id, 'argomento-' + c.id]), ...GUIDE.map(g => ['/g/' + g.slug, g.slug])]) {
    const h = await (await get(percorso)).text();
    const img = h.match(/property="og:image" content="https:\/\/telospiegoio\.margio\.uk(\/anteprima\/([a-z0-9-]+)\.png\?v=[0-9a-f]{10})"/);
    assert.equal(img?.[2], nome, percorso + ': manca l\'anteprima, lancia npm run anteprime');
    const r = await get(img[1]);
    assert.equal(r.status, 200, img[1]);
    assert.ok((await r.arrayBuffer()).byteLength < 300_000, img[1]);
  }
});

test('le anteprime sono aggiornate', () => {
  const indice = JSON.parse(readFileSync(new URL('../anteprime/indice.json', import.meta.url), 'utf8'));
  const vecchie = lavori.filter(([nome, html]) => indice[nome] !== impronta(html)).map(([nome]) => nome);
  assert.deepEqual(vecchie, [], 'lancia: npm run anteprime');
});

test('parole senza senso non trovano niente', () => assert.deepEqual(cerca('xqzpt wvvk'), []));
