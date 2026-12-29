// Trasforma content/*.txt e i file di src/web in src/generated.js.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseCategoria } from './parse.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (p, enc = 'utf8') => readFileSync(root + p, enc);

const categorie = readdirSync(root + 'content').filter(f => f.endsWith('.txt')).sort()
  .map(f => parseCategoria(read('content/' + f), f));
const guide = categorie.flatMap(c => c.guide.map(g => ({ ...g, cat: c.id })));
const visti = new Set();
for (const g of guide) {
  if (visti.has(g.slug)) throw new Error('Titolo doppio: ' + g.titolo);
  visti.add(g.slug);
}

const font = peso => read(`node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-${peso}-normal.woff2`, 'base64');
// Screenshot veri: schermate/<slug>--<iphone|android|tutti>-<numero>.(png|jpg|webp) prendono il posto del disegno.
const schermate = {};
for (const f of readdirSync(root + 'schermate')) {
  const m = f.match(/^(.+)--(iphone|android|tutti)-(\d+)\.(png|jpg|webp)$/);
  if (!m) continue;
  const g = guide.find(x => x.slug === m[1]);
  if (!g?.blocchi.filter(b => b.per === m[2]).flatMap(b => b.passi)[m[3] - 1]) throw new Error('Screenshot senza un passo: ' + f);
  schermate[f] = read('schermate/' + f, 'base64');
}

// Le anteprime per chat e social le disegna scripts/anteprime.mjs.
const indice = existsSync(root + 'anteprime/indice.json') ? JSON.parse(read('anteprime/indice.json')) : {};
const anteprime = Object.fromEntries(Object.entries(indice).map(([nome, v]) => [nome, { v, png: read(`anteprime/${nome}.png`, 'base64') }]));

const out = {
  ANTEPRIME: anteprime,
  SCHERMATE: schermate,
  CATEGORIE: categorie.map(({ id, emoji, nome }) => ({ id, emoji, nome })),
  GUIDE: guide,
  CSS: read('src/web/stile.css'),
  APP_JS: read('src/web/app.js'),
  CERCA_JS: read('src/cerca.js'),
  FONT: { 400: font(400), 700: font(700) },
  ICONA_PNG: read('src/web/icona.png', 'base64'),
};
writeFileSync(root + 'src/generated.js',
  Object.entries(out).map(([k, v]) => `export const ${k} = ${JSON.stringify(v)};\n`).join(''));
console.log(`${guide.length} guide in ${categorie.length} argomenti`);
