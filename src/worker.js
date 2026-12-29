import { APP_JS, CERCA_JS, CSS, FONT, GUIDE, CATEGORIE, ICONA_PNG, SCHERMATE, ANTEPRIME } from './generated.js';
import { prepara } from './cerca.js';
import { argomento, guida, home, nonTrovata, risultati } from './pagine.js';

const voci = GUIDE.map(g => ({ slug: g.slug, titolo: g.titolo, parole: g.parole, cat: g.cat, gruppo: CATEGORIE.find(c => c.id === g.cat).nome, emoji: CATEGORIE.find(c => c.id === g.cat).emoji,
  testo: g.blocchi.flatMap(b => b.passi).join(' ') }));
const cerca = prepara(voci);
const INDICE = JSON.stringify(voci);
const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));

const SICUREZZA = {
  'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'strict-transport-security': 'max-age=31536000',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
};

const risposta = (corpo, tipo, status = 200, cache = 'public, max-age=300') =>
  new Response(corpo, { status, headers: { ...SICUREZZA, 'content-type': tipo, 'cache-control': cache } });
const html = (corpo, status) => risposta(corpo, 'text/html; charset=utf-8', status);
const js = corpo => risposta(corpo, 'text/javascript; charset=utf-8');

export default {
  async fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return risposta('Metodo non ammesso', 'text/plain', 405);
    const url = new URL(request.url);
    const p = url.pathname.replace(/(.)\/$/, '$1');
    if (p === '/') return html(home());
    if (p === '/cerca') {
      const q = (url.searchParams.get('q') ?? '').slice(0, 100);
      return html(risultati(q, cerca(q)));
    }
    let m;
    if ((m = p.match(/^\/g\/([a-z0-9-]+)$/))) { const h = guida(m[1]); if (h) return html(h); }
    if ((m = p.match(/^\/argomento\/([a-z]+)$/))) { const h = argomento(m[1]); if (h) return html(h); }
    if (p === '/stile.css') return risposta(CSS, 'text/css; charset=utf-8');
    if (p === '/app.js') return js(APP_JS);
    if (p === '/cerca.js') return js(CERCA_JS);
    if (p === '/indice.json') return risposta(INDICE, 'application/json');
    if ((m = p.match(/^\/font-(400|700)\.woff2$/))) return risposta(bytes(FONT[m[1]]), 'font/woff2', 200, 'public, max-age=31536000, immutable');
    if ((m = p.match(/^\/schermate\/([a-z0-9-]+\.(png|jpg|webp))$/)) && SCHERMATE[m[1]])
      return risposta(bytes(SCHERMATE[m[1]]), 'image/' + (m[2] === 'jpg' ? 'jpeg' : m[2]), 200, 'public, max-age=86400');
    if ((m = p.match(/^\/anteprima\/([a-z0-9-]+)\.png$/)) && ANTEPRIME[m[1]])
      return risposta(bytes(ANTEPRIME[m[1]].png), 'image/png', 200, 'public, max-age=86400');
    if (p === '/icona.png') return risposta(bytes(ICONA_PNG), 'image/png', 200, 'public, max-age=86400');
    if (p === '/manifest.webmanifest') return risposta(JSON.stringify({ name: 'Te lo spiego io', short_name: 'Te lo spiego', lang: 'it', start_url: '/', display: 'browser',
      background_color: '#fffdf7', theme_color: '#0b3d91', icons: [{ src: '/icona.png', sizes: '512x512', type: 'image/png' }] }), 'application/manifest+json');
    if (p === '/robots.txt') return risposta(`User-agent: *\nAllow: /\nSitemap: ${url.origin}/sitemap.xml\n`, 'text/plain');
    if (p === '/sitemap.xml') return risposta(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${
      ['/', ...CATEGORIE.map(c => '/argomento/' + c.id), ...GUIDE.map(g => '/g/' + g.slug)].map(u => `<url><loc>${url.origin}${u}</loc></url>`).join('')}</urlset>`, 'application/xml');
    return html(nonTrovata(), 404);
  },
};
