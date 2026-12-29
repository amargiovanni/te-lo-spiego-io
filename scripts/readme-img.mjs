// Rifà le immagini del README (docs/img/): fotografa il sito online, quindi pubblica prima. `npm run readme`
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';
import sharp from 'sharp';
const root = fileURLToPath(new URL('..', import.meta.url));
const { FONT, GUIDE } = await import('../src/generated.js');
const { disegno } = await import('../src/disegni.js');
const SITO = 'https://telospiegoio.margio.uk';
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 } });
const scatto = async (url, prima) => {
  const p = await ctx.newPage();
  await p.goto(SITO + url, { waitUntil: 'networkidle' });
  if (prima) await prima(p);
  await p.evaluate(() => document.fonts.ready);
  const img = (await p.screenshot()).toString('base64');
  await p.close();
  return img;
};
const tel = [
  await scatto('/'),
  await scatto('/', async p => { await p.fill('#q', 'mandare una foto'); await p.waitForSelector('#risultati .voce'); await p.evaluate(() => { document.activeElement.blur(); scrollTo(0, 130); }); }),
  await scatto('/g/come-ingrandire-le-scritte-del-telefono', async p => { await p.evaluate(() => scrollTo(0, 250)); }),
];
const font = `@font-face{font-family:A;font-weight:400;src:url(data:font/woff2;base64,${FONT[400]})}@font-face{font-family:A;font-weight:700;src:url(data:font/woff2;base64,${FONT[700]})}*{box-sizing:border-box;margin:0;padding:0}body{font-family:A,sans-serif;overflow:hidden}`;
const componi = async (file, w, h, corpo, scala = 1) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scala });
  const p = await c.newPage();
  await p.setContent(`<meta charset="utf-8"><style>${font}</style>${corpo}`);
  await p.evaluate(() => document.fonts.ready);
  await sharp(await p.screenshot({ omitBackground: true })).png({ palette: true, colours: 160, effort: 8 }).toFile(root + 'docs/img/' + file);
  await c.close();
};
const cornice = (img, stile) => `<div style="position:absolute;width:300px;height:620px;border:12px solid #111;border-radius:50px;overflow:hidden;background:#fff;box-shadow:0 34px 60px rgba(0,0,0,.4);${stile}"><img src="data:image/png;base64,${img}" style="width:100%;display:block"></div>`;
await componi('copertina.png', 1600, 800, `<div style="width:1600px;height:800px;position:relative;overflow:hidden;background:linear-gradient(135deg,#0b3d91,#06245a);border-radius:40px;color:#fffdf7">
<div style="position:absolute;width:620px;height:620px;border-radius:50%;background:#fff;opacity:.06;left:-200px;bottom:-320px"></div>
<div style="position:absolute;width:760px;height:760px;border-radius:50%;background:#ffd23f;opacity:.14;right:-180px;top:-330px"></div>
<div style="position:absolute;left:84px;top:118px;width:640px">
<div style="display:inline-block;background:#ffd23f;color:#111;font-weight:700;font-size:30px;border-radius:99px;padding:12px 28px">👵 Per nonni, zii e genitori 👴</div>
<h1 style="font-size:128px;line-height:1;margin:34px 0 34px">Te lo<br>spiego io</h1>
<p style="font-size:42px;line-height:1.3">${GUIDE.length} guide. Un passo alla volta.<br>Scritte grandi, disegni, niente paroloni.</p>
<p style="font-size:32px;margin-top:40px;font-weight:700;color:#ffd23f">telospiegoio.margio.uk</p></div>
${cornice(tel[1], 'left:760px;top:150px;transform:rotate(-8deg)')}
${cornice(tel[2], 'left:1210px;top:165px;transform:rotate(8deg)')}
${cornice(tel[0], 'left:985px;top:84px')}
</div>`);
const d = (t, s) => `<figure style="width:300px;height:300px;background:#fff;border:2px solid #d5d9e2;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px">
<div style="height:232px;display:grid;place-items:center">${disegno('x', { imposto: s }).replace('<svg ', '<svg style="font-family:A;max-height:232px" ')}</div><figcaption style="font-weight:700;font-size:21px;color:#0b3d91">${t}</figcaption></figure>`;
await componi('disegni.png', 1260, 630, `<div style="width:1260px;display:grid;grid-template-columns:repeat(4,300px);gap:20px">
${d('Che app aprire', 'app:WhatsApp')}${d('Quale voce toccare', 'riga:Schermo e luminosità')}${d('Come scorrere', 'scorri:angolo')}${d('Quali tasti premere', 'tasto:lato+su')}
${d('Tenere il dito', 'tieni:microfono')}${d('Il telecomando', 'telecomando:Source')}${d('La tastiera del PC', 'tastiera:Ctrl+P')}${d('Chiamare i soccorsi', 'chiama:112')}</div>`);
const ant = ['home', 'come-riconoscere-una-truffa', 'come-accendere-la-torcia', 'come-fare-una-bella-foto'];
const { readFileSync } = await import('node:fs');
await componi('anteprime.png', 1220, 645, `<div style="display:grid;grid-template-columns:600px 600px;gap:15px 20px">${ant.map(n => `<img style="width:600px;height:315px;border-radius:18px" src="data:image/png;base64,${readFileSync(root + 'anteprime/' + n + '.png').toString('base64')}">`).join('')}</div>`);
await b.close();
