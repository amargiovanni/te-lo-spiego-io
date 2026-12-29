// Disegna le anteprime 1200x630 per chat e social in anteprime/ (serve Chromium: `npm run anteprime`).
// Rifà solo quelle cambiate; anteprime/indice.json tiene l'impronta di ciascuna.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { impronta, lavori } from './schede.mjs';

const dir = fileURLToPath(new URL('../anteprime/', import.meta.url));
mkdirSync(dir, { recursive: true });

const file = dir + 'indice.json';
const prima = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
const dopo = {};
const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
let fatte = 0;
for (const [nome, html] of lavori) {
  dopo[nome] = impronta(html);
  if (prima[nome] === dopo[nome] && existsSync(`${dir}${nome}.png`)) continue;
  await p.setContent(html);
  await p.evaluate(async () => {
    await document.fonts.ready;
    // Il titolo si rimpicciolisce finché sta nello spazio.
    const h = document.querySelector('.testo h1');
    if (!h) return;
    const box = h.parentElement;
    const troppo = () => h.scrollWidth > h.clientWidth || [...box.children].reduce((s, e) => s + e.offsetHeight, 0) + 48 > box.clientHeight;
    for (let s = 92; s > 40 && troppo(); s -= 4) h.style.fontSize = s + 'px';
  });
  await sharp(await p.screenshot()).png({ palette: true, colours: 96, effort: 8, dither: 0 }).toFile(`${dir}${nome}.png`);
  fatte++;
}
await browser.close();
for (const f of readdirSync(dir)) if (f.endsWith('.png') && !dopo[f.slice(0, -4)]) rmSync(dir + f);
writeFileSync(file, JSON.stringify(dopo, null, 1) + '\n');
console.log(`${fatte} anteprime rifatte, ${lavori.length} in tutto`);
