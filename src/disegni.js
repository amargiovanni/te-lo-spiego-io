// Disegni schematici dei passi: cosa c'è sullo schermo e dove toccare.
// disegnoDi() capisce il passo; in content/*.txt si può imporre con "{tipo: testo}" (o "{niente}").

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const BLU = '#0b3d91', ARANCIO = '#c25100', GRIGIO = '#d5d9e2', SCURO = '#3b4254';
const L = 260;

const testo = (x, y, t, { s = 16, c = '#111', a = 'middle', b = 700 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${s}" font-weight="${b}" fill="${c}" text-anchor="${a}">${esc(t)}</text>`;
const rett = (x, y, w, h, fill, r = 8, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const cerchio = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const linea = (d, c = SCURO, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const anello = (x, y, w, h, r = 12) => rett(x - 4, y - 4, w + 8, h + 8, 'none', r, `stroke="${ARANCIO}" stroke-width="5"`);
// La mano che indica: un dito puntato verso l'alto, con la punta in (x, y).
const dito = (x, y) => `<path transform="translate(${x - 9} ${y - 2})" d="M9 0c3.5 0 6 2.500 6 6v16l13 3c4 1 6 4 5 8l-3 14H8L-5 30c-3-4 2-9 6-6l2 2V6c0-3.500 2.500-6 6-6z" fill="#fff" stroke="#111" stroke-width="2.500" stroke-linejoin="round"/>`;

// Cornice di un pezzo di schermo.
const schermo = (h, dentro) => rett(3, 3, L - 6, h - 6, '#f4f6fa', 22, `stroke="${SCURO}" stroke-width="5"`) + dentro;

// Va a capo su due righe e rimpicciolisce le parole lunghe.
function etichetta(x, y, t, largo, s = 16, opz = {}) {
  const max = Math.floor(largo / (s * 0.56));
  if (t.length <= max) return testo(x, y, t, { s, ...opz });
  const p = t.split(' ');
  let a = p.shift();
  while (p.length && (a + ' ' + p[0]).length <= max) a += ' ' + p.shift();
  const b = p.join(' ');
  const lungo = Math.max(a.length, b.length);
  const s2 = Math.min(s, Math.max(10, Math.floor(largo / (lungo * 0.56))));
  return b ? testo(x, y - s2 * 0.55, a, { s: s2, ...opz }) + testo(x, y + s2 * 0.6, b, { s: s2, ...opz }) : testo(x, y, a, { s: s2, ...opz });
}

// Segni dentro un quadrato 40x40 centrato in (0,0).
const SEGNI = {
  telefono: c => `<path d="M-12-16l8 0 4 10-6 4c3 7 7 11 14 14l4-6 10 4v8c0 3-2 5-5 5C0 22-17 5-17-11c0-3 2-5 5-5z" fill="${c}"/>`,
  messaggi: c => `<path d="M-17-13h34v22H-4l-9 9V9h-4z" fill="${c}"/>`,
  whatsapp: c => cerchio(0, 0, 17, 'none', `stroke="${c}" stroke-width="4"`) + linea('M-13 11l-4 8 9-3', c, 4) + `<g transform="scale(.6)">${SEGNI.telefono(c)}</g>`,
  impostazioni: c => cerchio(0, 0, 11, 'none', `stroke="${c}" stroke-width="7"`) + Array.from({ length: 8 }, (_, i) => `<rect x="-3.5" y="-19" width="7" height="8" fill="${c}" transform="rotate(${i * 45})"/>`).join(''),
  foto: c => rett(-16, -14, 32, 28, 'none', 3, `stroke="${c}" stroke-width="4"`) + cerchio(-6, -5, 4, c) + `<path d="M-14 12l10-11 6 6 5-6 9 11z" fill="${c}"/>`,
  fotocamera: c => rett(-18, -10, 36, 25, c, 5) + rett(-8, -16, 16, 8, c, 2) + cerchio(0, 2, 7, 'none', 'stroke="#fff" stroke-width="3"'),
  telecamera: c => rett(-18, -11, 25, 22, c, 4) + `<path d="M9-2l10-8v20L9 2z" fill="${c}"/>`,
  microfono: c => rett(-6, -18, 12, 24, c, 6) + linea('M-13-1c0 17 26 17 26 0M0 13v6', c, 4),
  cestino: c => linea('M-14-10h28M-5-10v-5h10v5M-10-10l2 27h16l2-27M-3-2v11M3-2v11', c, 4),
  matita: c => linea('M-15 15l4-12 18-18 8 8-18 18zM3-11l8 8', c, 4),
  lente: c => cerchio(-4, -4, 11, 'none', `stroke="${c}" stroke-width="5"`) + linea('M5 5l11 11', c, 6),
  piu: c => linea('M0-15v30M-15 0h30', c, 6),
  puntini: c => [-12, 0, 12].map(y => cerchio(0, y, 4, c)).join(''),
  graffetta: c => linea('M8-8v16c0 11-16 11-16 0v-18c0-7 11-7 11 0v17c0 3-5 3-5 0V-7', c, 4),
  invia: c => `<path d="M-15-15L18 0l-33 15 4-13 15-2-15-2z" fill="${c}"/>`,
  avanti: c => linea('M-15 0h28M3-11l12 11-12 11', c, 5),
  indietro: c => linea('M15 0h-28M-3-11l-12 11 12 11', c, 5),
  stella: c => `<path d="M0-18l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z" fill="${c}"/>`,
  cuore: c => `<path d="M0 16C-28-4-10-24 0-9 10-24 28-4 0 16z" fill="${c}"/>`,
  faccina: c => cerchio(0, 0, 17, 'none', `stroke="${c}" stroke-width="4"`) + cerchio(-6, -4, 2.5, c) + cerchio(6, -4, 2.5, c) + linea('M-8 5c4 6 12 6 16 0', c, 3),
  torcia: c => rett(-7, -4, 14, 22, c, 3) + `<path d="M-12-16h24l-5 12h-14z" fill="${c}"/>`,
  altoparlante: c => `<path d="M-16-6h7l11-10v32L-9 6h-7z" fill="${c}"/>` + linea('M8-8c5 5 5 11 0 16M13-14c9 8 9 20 0 28', c, 3),
  campana: c => `<path d="M-14 9c5-5 2-22 14-22s9 17 14 22z" fill="${c}"/>` + cerchio(0, 14, 4, c),
  luna: c => `<path d="M6-17C-20-14-20 17 6 17c6 0 10-2 12-5C-2 13-6-8 6-17z" fill="${c}"/>`,
  aereo: c => `<path d="M-3-18h6l2 13 13 8v5l-13-4-1 9 5 4v3l-9-2-9 2v-3l5-4-1-9-13 4V3l13-8z" fill="${c}"/>`,
  lucchetto: c => rett(-12, -3, 24, 20, c, 3) + linea('M-8-3v-6c0-11 16-11 16 0v6', c, 4),
  condividi: c => linea('M-10-4h-4v21h28V-4h-4M0 7v-23M-8-9l8-8 8 8', c, 4),
  fulmine: c => `<path d="M3-19l-15 22h9l-4 16 17-23H1z" fill="${c}"/>`,
  orologio: c => cerchio(0, 0, 17, 'none', `stroke="${c}" stroke-width="4"`) + linea('M0-9v9l7 5', c, 4),
  calendario: c => rett(-16, -13, 32, 28, 'none', 3, `stroke="${c}" stroke-width="4"`) + linea('M-15-4h30M-8-18v7M8-18v7', c, 4),
  mappa: c => `<path d="M0 18C-22-6-12-18 0-18s22 12 0 36z" fill="${c}"/>` + cerchio(0, -5, 5, '#fff'),
  video: c => `<path d="M-11-15l27 15-27 15z" fill="${c}"/>`,
  persona: c => cerchio(0, -7, 9, c) + `<path d="M-16 18c0-20 32-20 32 0z" fill="${c}"/>`,
  posta: c => rett(-18, -12, 36, 24, 'none', 3, `stroke="${c}" stroke-width="4"`) + linea('M-16-9L0 4l16-13', c, 4),
  mondo: c => cerchio(0, 0, 17, 'none', `stroke="${c}" stroke-width="4"`) + linea('M-17 0h34M0-17c-11 9-11 25 0 34M0-17c11 9 11 25 0 34', c, 3),
  negozio: c => linea('M-15-6h30l-3 23h-24zM-7-6c0-15 14-15 14 0', c, 4),
  generico: c => rett(-13, -13, 26, 26, 'none', 7, `stroke="${c}" stroke-width="5"`),
};
const segno = (nome, x, y, c = SCURO, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${(SEGNI[nome] ?? SEGNI.generico)(c)}</g>`;

const APP = [
  [/whatsapp/i, 'whatsapp', '#14763a'], [/impostazioni/i, 'impostazioni', '#5b6478'], [/fotocamera/i, 'fotocamera', '#3b4254'],
  [/foto|galleria/i, 'foto', '#7a3fb0'], [/telefono/i, 'telefono', '#14763a'], [/messaggi/i, 'messaggi', '#1b6fc2'],
  [/contatti|rubrica/i, 'persona', '#8a4b00'], [/orologio/i, 'orologio', '#111'], [/calendario/i, 'calendario', '#b3261e'],
  [/mappe|maps/i, 'mappa', '#14763a'], [/youtube/i, 'video', '#b3261e'], [/safari|chrome|browser/i, 'mondo', '#1b6fc2'],
  [/store/i, 'negozio', '#1b6fc2'], [/gmail|mail|posta/i, 'posta', '#b3261e'], [/./, 'generico', BLU],
];
const iconaDi = nome => APP.find(([r]) => r.test(nome));

const D = {
  app(nome) {
    const [, s, col] = iconaDi(nome);
    let out = '';
    // L'icona giusta è in basso al centro: il nome sta sopra, così la mano non lo copre.
    for (let i = 0; i < 6; i++) {
      const x = 28 + (i % 3) * 76, y = i < 3 ? 20 : 112;
      out += i === 4 ? rett(x, y, 52, 52, col, 13) + segno(s, x + 26, y + 26, '#fff', 0.85) + anello(x, y, 52, 52, 16)
        : rett(x, y, 52, 52, GRIGIO, 13);
    }
    return [202, schermo(202, out + etichetta(130, 95, nome, 200, 18) + dito(166, 144))];
  },
  // L'elenco delle persone, con quella da toccare.
  persona() {
    const riga = (y, on) => rett(18, y, 224, 46, '#fff', 10) + cerchio(44, y + 23, 17, on ? BLU : GRIGIO) + (on ? segno('persona', 44, y + 23, '#fff', 0.65) : '')
      + (on ? testo(72, y + 29, 'il suo nome', { s: 17, a: 'start' }) + anello(18, y, 224, 46) : rett(72, y + 19, 100, 8, GRIGIO, 4));
    return [186, schermo(186, riga(16) + riga(70, true) + riga(124) + dito(196, 98))];
  },
  // La griglia delle foto, con quella da toccare.
  griglia() {
    let out = '';
    for (let i = 0; i < 6; i++) {
      const x = 22 + (i % 3) * 74, y = 18 + Math.floor(i / 3) * 70;
      out += rett(x, y, 68, 64, i === 1 ? '#e7ddf3' : GRIGIO, 6) + segno('foto', x + 34, y + 32, i === 1 ? '#7a3fb0' : '#f4f6fa', 1.1) + (i === 1 ? anello(x, y, 68, 64, 8) : '');
    }
    return [170, schermo(170, out + dito(142, 62))];
  },
  // La striscia in cima a una chat, col nome da toccare.
  testata(nome = 'il suo nome') {
    return [150, schermo(150, rett(14, 16, 232, 52, '#fff', 10) + segno('indietro', 36, 42, SCURO, 0.6) + cerchio(72, 42, 17, BLU) + segno('persona', 72, 42, '#fff', 0.65)
      + etichetta(154, 48, nome, 112, 17) + anello(52, 20, 172, 44) + rett(30, 92, 130, 22, GRIGIO, 11) + rett(100, 122, 130, 14, GRIGIO, 7) + dito(196, 54))];
  },
  riga(voce) {
    const finta = y => rett(18, y, 224, 30, '#fff') + rett(30, y + 11, 90, 8, GRIGIO, 4);
    return [168, schermo(168, finta(18) + rett(18, 56, 224, 56, '#fff', 10) + etichetta(120, 90, voce, 178, 19) + linea('M220 75l9 9-9 9', SCURO, 4) + anello(18, 56, 224, 56)
      + finta(122) + dito(196, 96))];
  },
  // Una voce dopo l'altra: si legge dall'alto in basso.
  percorso(voci) {
    const v = voci.split('>').map(s => s.trim()).filter(Boolean);
    let out = '', y = 16;
    v.forEach((t, i) => {
      out += rett(18, y, 224, 44, '#fff', 10, `stroke="${ARANCIO}" stroke-width="3"`) + cerchio(40, y + 22, 13, BLU) + testo(40, y + 27, i + 1, { s: 15, c: '#fff' })
        + etichetta(147, y + 28, t, 170, 17);
      if (i < v.length - 1) out += linea(`M130 ${y + 49}v12M122 ${y + 55}l8 8 8-8`, ARANCIO, 4);
      y += 68;
    });
    return [y, schermo(y, out)];
  },
  bottone(nome) {
    const fondo = /elimina|disinstalla|rimuovi|annulla|blocca|esci/i.test(nome) ? '#b3261e' : BLU;
    return [128, schermo(128, rett(50, 24, 90, 8, GRIGIO, 4) + rett(30, 46, 200, 54, fondo, 27) + etichetta(120, 80, nome, 150, 20, { c: '#fff' }) + anello(30, 46, 200, 54, 30) + dito(205, 80))];
  },
  tondo(colore) {
    const rosso = colore === 'rosso';
    return [140, schermo(140, cerchio(rosso ? 176 : 84, 66, 34, rosso ? '#b3261e' : '#14763a') + segno('telefono', rosso ? 176 : 84, 66, '#fff')
      + cerchio(rosso ? 84 : 176, 66, 34, GRIGIO) + cerchio(rosso ? 176 : 84, 66, 41, 'none', `stroke="${ARANCIO}" stroke-width="5"`) + dito(rosso ? 176 : 84, 84))];
  },
  icona(spec) {
    const [nome, dove = ''] = spec.split(' ');
    const basso = dove === 'basso', y = basso ? 94 : 22, x = 104;
    const finte = [0, 1, 2].map(i => rett(24, (basso ? 24 : 92) + i * 24, i === 1 ? 140 : 200, 10, GRIGIO, 5)).join('');
    return [182, schermo(182, finte + rett(x, y, 52, 46, '#fff', 12) + segno(nome, x + 26, y + 23, BLU) + anello(x, y, 52, 46, 15) + dito(x + 57, y + 30))];
  },
  scorri(dir) {
    const tel = rett(70, 8, 120, 224, '#f4f6fa', 22, `stroke="${SCURO}" stroke-width="5"`);
    const f = {
      giu: ['M130 30v120M112 132l18 20 18-20', 130, 40], su: ['M130 210V90M112 108l18-20 18 20', 130, 180],
      angolo: ['M174 22v120M156 124l18 20 18-20', 174, 28], sx: ['M172 120H88M106 102l-20 18 20 18', 170, 122], dx: ['M88 120h84M154 102l20 18-20 18', 90, 122],
    }[dir] ?? ['M130 30v120M112 132l18 20 18-20', 130, 40];
    return [240, tel + rett(112, 16, 36, 7, SCURO, 3) + linea(f[0], ARANCIO, 9) + dito(f[1], f[2])];
  },
  tasto(quale) {
    const t = (x, y, h, on) => rett(x, y, 11, h, on ? ARANCIO : SCURO, 4);
    const su = /su|volume/.test(quale) && quale !== 'giu', giu = /giu|volume/.test(quale), lato = /lato/.test(quale);
    const fr = (x, y, sx) => linea(sx ? `M${x - 34} ${y}h26M${x - 16} ${y - 9}l9 9-9 9` : `M${x + 34} ${y}h-26M${x + 16} ${y - 9}l-9 9 9 9`, ARANCIO, 6);
    return [220, rett(70, 8, 120, 204, '#f4f6fa', 22, `stroke="${SCURO}" stroke-width="5"`) + rett(82, 22, 96, 176, '#fff', 8)
      + t(59, 52, 34, su) + t(59, 92, 34, giu) + t(190, 70, 50, lato)
      + (su ? fr(59, 69, true) : '') + (giu ? fr(59, 109, true) : '') + (lato ? fr(201, 95, false) : '')
      + (su || giu ? testo(130, 70, 'volume', { s: 14, c: ARANCIO }) : '') + (lato ? testo(138, 150, 'tasto', { s: 14, c: ARANCIO }) + testo(138, 167, 'di lato', { s: 14, c: ARANCIO }) : '')];
  },
  cursore(nome = '') {
    return [130, schermo(130, etichetta(130, 36, nome || 'Trascina fin qui', 200, 17) + rett(30, 70, 200, 10, GRIGIO, 5) + rett(30, 70, 140, 10, BLU, 5)
      + cerchio(170, 75, 18, '#fff', `stroke="${ARANCIO}" stroke-width="5"`) + linea('M192 56h36M217 46l12 10-12 10', ARANCIO, 5) + dito(170, 80))];
  },
  interruttore(spec) {
    const spento = spec.startsWith('no:');
    const nome = spec.replace(/^no:/, '');
    return [120, schermo(120, rett(14, 30, 232, 56, '#fff', 10) + etichetta(84, 64, nome, 134, 16) + rett(166, 43, 62, 30, spento ? '#8b91a0' : '#14763a', 15)
      + cerchio(spento ? 181 : 213, 58, 12, '#fff') + anello(166, 43, 62, 30, 19) + dito(197, 68) + testo(197, 30, spento ? 'spento' : 'acceso', { s: 14, c: ARANCIO }))];
  },
  tieni(cosa) {
    const dentro = cosa === 'icona' ? rett(98, 22, 64, 64, BLU, 16) + anello(98, 22, 64, 64, 19) + dito(130, 60)
      : cosa === 'microfono' ? rett(18, 40, 170, 44, '#fff', 22) + cerchio(218, 62, 26, '#14763a') + segno('microfono', 218, 62, '#fff', 0.8) + cerchio(218, 62, 33, 'none', `stroke="${ARANCIO}" stroke-width="5"`) + dito(218, 72)
        : rett(36, 24, 170, 54, '#dcf2df', 14) + rett(52, 40, 120, 8, '#9bbfa3', 4) + rett(52, 56, 84, 8, '#9bbfa3', 4) + anello(36, 24, 170, 54, 17) + dito(160, 62);
    return [160, schermo(160, dentro + testo(130, 142, 'Tieni il dito fermo', { s: 17, c: ARANCIO }))];
  },
  scrivi(cosa = '') {
    let tasti = '';
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) tasti += rett(22 + i * 24 + r * 12, 86 + r * 28, 20, 23, '#fff', 4, `stroke="${GRIGIO}"`);
    return [180, schermo(180, rett(18, 24, 224, 42, '#fff', 10, `stroke="${ARANCIO}" stroke-width="4"`) + etichetta(30, 51, cosa || 'scrivi qui…', 196, 16, { a: 'start', b: 400 }) + tasti)];
  },
  allarga() {
    return [150, schermo(150, segno('foto', 130, 75, GRIGIO, 2.6) + linea('M112 62L68 30M68 48V30h18M148 88l44 32M192 102v18h-18', ARANCIO, 7) + dito(112, 66) + dito(152, 90))];
  },
  inquadra() {
    let qr = rett(92, 30, 76, 76, '#fff', 4);
    '111010110010111001011101101'.slice(0, 25).split('').forEach((c, i) => { if (c === '1') qr += rett(100 + (i % 5) * 12, 38 + Math.floor(i / 5) * 12, 11, 11, '#111', 0); });
    return [140, schermo(140, qr + linea('M78 36V18h18M164 18h18v18M182 100v18h-18M96 118H78v-18', ARANCIO, 6))];
  },
  tastiera(spec) {
    const t = spec.split('+');
    const w = t.length > 2 ? 66 : 82, passo = w + 24;
    let x = 130 - (t.length * w + (t.length - 1) * 24) / 2, out = '';
    t.forEach((k, i) => {
      out += rett(x, 28, w, 62, '#fff', 10, `stroke="${SCURO}" stroke-width="4"`) + etichetta(x + w / 2, 66, k, w - 6, 22) + anello(x, 28, w, 62);
      if (i < t.length - 1) out += testo(x + w + 12, 68, '+', { s: 24 });
      x += passo;
    });
    return [t.length > 1 ? 142 : 120, out + (t.length > 1 ? testo(130, 128, 'insieme', { s: 16, c: ARANCIO }) : '')];
  },
  telecomando(tasto) {
    const acceso = /^ok$/i.test(tasto);
    let out = rett(60, 6, 140, 228, SCURO, 30) + cerchio(130, 36, 14, '#b3261e') + cerchio(130, 130, 34, '#5b6478') + cerchio(130, 130, 15, acceso ? '#fff' : '#9aa0ad') + testo(130, 135, 'OK', { s: 13 });
    for (let i = 0; i < 6; i++) out += cerchio(92 + (i % 3) * 38, 188 + Math.floor(i / 3) * 26, 9, '#9aa0ad');
    out += acceso ? cerchio(130, 130, 22, 'none', `stroke="${ARANCIO}" stroke-width="5"`) + dito(130, 138)
      : rett(72, 60, 116, 34, '#fff', 10) + etichetta(130, 83, tasto, 106, 17) + anello(72, 60, 116, 34) + dito(166, 82);
    return [240, out];
  },
  chiama(numero) {
    let k = '';
    '123456789*0#'.split('').forEach((c, i) => { const x = 82 + (i % 3) * 48, y = 74 + Math.floor(i / 3) * 36; k += cerchio(x, y, 15, '#fff') + testo(x, y + 6, c, { s: 16 }); });
    return [272, schermo(272, testo(130, 42, numero, { s: 30 }) + k + cerchio(130, 222, 19, '#14763a') + segno('telefono', 130, 222, '#fff', 0.6)
      + cerchio(130, 222, 26, 'none', `stroke="${ARANCIO}" stroke-width="5"`) + dito(146, 228))];
  },
};

// Segni nominati nel testo, dal più preciso al più generico.
const PAROLE_SEGNO = [
  [/tre puntini/, 'puntini'], [/graffetta/, 'graffetta'], [/macchina fotografica/, 'fotocamera'], [/telecamera/, 'telecamera'], [/microfono/, 'microfono'],
  [/cestino/, 'cestino'], [/matita/, 'matita'], [/la lente/, 'lente'], [/segno (del )?più|segno di nuova chat|il più\b|tocca più/, 'piu'],
  [/freccia indietro|che punta a sinistra|freccia verso sinistra/, 'indietro'], [/freccia verso destra/, 'avanti'], [/la freccia per inviare|tocca la freccia/, 'invia'],
  [/stella/, 'stella'], [/cuore/, 'cuore'], [/faccina|faccine/, 'faccina'], [/torcia/, 'torcia'], [/altoparlante/, 'altoparlante'], [/campanella/, 'campana'],
  [/mezzaluna/, 'luna'], [/aeroplano/, 'aereo'], [/lucchetto/, 'lucchetto'], [/condivisione/, 'condividi'], [/fulmine/, 'fulmine'], [/triangolo del messaggio/, 'video'],
];

const AZIONI = /^(salva|invia|conferma|avanti|fine|ok|elimina|annulla|ottieni|installa|disinstalla|rimuovi|blocca|esci|scarica|stampa|avvia|copia|incolla|inoltra|rispondi|modifica|consenti|rifiuta|accetta|entra|accedi|paga|stop|recupera|ripristina|salta|partecipa|scansiona|espelli|aggiungi|crea|collega|chiudi|continua|autorizza|traccia|restituisci|ritaglia|esegui|segnala|silenzia|fissa|disconnetti|condividi|avvio)\b/i;
// Parole maiuscole che non sono nomi di pulsanti.
const NON_VOCI = /^(italiano|italia|wi-fi$|sim|pin|puk|iban|spid|cie|inps|poste|regione|comune|natale|maria|auguri|ssid)\b/i;
const MAIUSCOLA = "[A-ZÀ-Ù][A-Za-zÀ-ù0-9'’-]*";
// Nome di una voce: parole dopo la maiuscola, fino a una congiunzione o alla punteggiatura.
const VOCE = `(${MAIUSCOLA}(?: (?!(?:o|oppure|e|ed|accanto|dal|dallo|dalla|nelle|negli|per|poi|che|se|con|finché|quando|in|nel|nella|tutto)(?=[ ,.:]|$))(?:[A-Za-zÀ-ù0-9'’-]+)){0,4})`;
// Nomi con la "e" in mezzo, che altrimenti verrebbero tagliati.
const COMPOSTI = /^(Schermo e luminosità|Suoni e feedback aptico|Suoni e vibrazione|Spazio e dati|Verifica in due passaggi|Sicurezza ed emergenza)/;
const voceDopo = (p, verbi) => {
  const c = p.match(new RegExp(`(?:${verbi}) (.*)$`))?.[1].match(COMPOSTI);
  if (c) return c[1];
  const m = p.match(new RegExp(`(?:${verbi}) (?:su )?«?${VOCE}`));
  return m && !NON_VOCI.test(m[1]) ? m[1] : null;
};

// "Apri Impostazioni, Accessibilità, poi Zoom" -> le tappe in ordine.
function percorso(p) {
  const m = p.match(/^(?:Poi vai in|Vai in|Apri|Sui Samsung:|Guarda cosa occupa spazio in|Guarda in)\s+(.*)$/);
  if (!m) return null;
  const tappe = [];
  for (let pezzo of m[1].replace(/\([^)]*\)/g, '').split(/,\s*|\s+e tocca\s+|:\s+|\.\s+/)) {
    pezzo = pezzo.trim().replace(/^(?:poi|e|tocca|scegli)\s+(?:tocca\s+|su\s+)?/i, '').replace(/^(?:l'app|le)\s+/i, '');
    const intero = pezzo.split(/ (?:o|oppure) /)[0].replace(/[.:]+$/, '').trim();
    const v = intero.match(new RegExp(`^${VOCE}`));
    if (!v || NON_VOCI.test(v[1]) && tappe.length === 0) break;
    const nome = intero.length <= 30 ? intero : v[1];
    tappe.push(nome);
    if (nome.length + 8 < intero.length) break;
  }
  return tappe.length > 1 ? tappe.slice(0, 5) : null;
}

// Restituisce [tipo, argomento] oppure null se sullo schermo non c'è niente da mostrare.
export function capisci(passo, cat = '') {
  const p = passo, min = passo.toLowerCase();
  let m;
  if (cat === 'tv') {
    if ((m = p.match(/(?:[Pp]remi|tasto) (?:il tasto )?(Menu|Home|OK|Source|Sub|Mute|Guide|Exit|Sleep)\b/))) return ['telecomando', m[1]];
    if (/^premi ok/.test(min)) return ['telecomando', 'OK'];
  }
  if ((m = p.match(/\b(Ctrl|Cmd) e ([A-Z]|il tasto più)\b/))) return ['tastiera', `${m[1]}+${m[2].length > 1 ? '+' : m[2]}`];
  if (/premi ctrl, alt e canc/.test(min)) return ['tastiera', 'Ctrl+Alt+Canc'];
  if (/^(chiama|chiama subito) il 1(12|16117)\b|chiama il (112|116117)\b/.test(min)) return ['chiama', min.includes('116117') ? '116117' : '112'];
  if (/scorri/.test(min)) {
    if (/angolo in alto a destra/.test(min)) return ['scorri', 'angolo'];
    if (/dall'alto verso il basso/.test(min)) return ['scorri', 'giu'];
    if (/dal basso( \w+)* (verso )?l'alto|dal bordo in basso|dal basso e fermati/.test(min)) return ['scorri', 'su'];
    if (/verso sinistra/.test(min)) return ['scorri', 'sx'];
    if (/verso destra/.test(min)) return ['scorri', 'dx'];
  }
  if (cat !== 'computer' && /tast[oi]|premi/.test(min) && !/premi ok|tastiera|tastierino/.test(min)) {
    const volume = /volume/.test(min), lato = /accensione|laterale|tasto a destra|tasto di lato/.test(min);
    if (lato && volume) return ['tasto', /basso/.test(min) ? 'lato+giu' : /alto/.test(min) ? 'lato+su' : 'lato+volume'];
    if (lato) return ['tasto', 'lato'];
    if (volume && /tasto|tasti/.test(min)) return ['tasto', /volume in alto|tasto in alto/.test(min) ? 'su' : 'volume'];
  }
  if (/allontanale|allarga due dita/.test(min)) return ['allarga'];
  if (/inquadra (il|col|con)/.test(min)) return ['inquadra'];
  if (/pallino verso|il cursore|trascina (tutto |verso )?a? ?destra|barra con il sole|trascinala verso/.test(min)) return ['cursore', voceDopo(p, 'cursore') ?? ''];
  if (/tieni (il dito|premuto il dito)/.test(min)) return ['tieni', /microfono/.test(min) ? 'microfono' : /icona|prima foto|foto/.test(min) ? 'icona' : 'messaggio'];
  if (/pulsante rosso|cerchio al centro/.test(min) && /rosso/.test(min)) return ['tondo', 'rosso'];
  if (/pulsante verde/.test(min)) return ['tondo', 'verde'];
  const tappe = percorso(p);
  if (tappe) return ['percorso', tappe.join(' > ')];
  if ((m = p.match(new RegExp(`^(?:Apri|Scarica) (?:l'app (?:della |delle )?)?${VOCE}`))) && !/^(Documenti|File)$/.test(m[1])) return ['app', m[1]];
  if (/^apri l'app (della |delle )?foto\b/.test(min)) return ['app', 'Foto'];
  if ((m = min.match(/^apri (?:l'app (?:della |delle )?|la |lo )?(fotocamera|banca|posta|store)\b/))) return ['app', m[1][0].toUpperCase() + m[1].slice(1)];
  if (/^(accendi|spegni)\b/.test(min)) {
    const v = voceDopo(p, 'Accendi|Spegni') ?? p.match(/^(?:Accendi|Spegni) (?:il |la )?(Bluetooth|Wi-Fi|Backup|sincronizzazione)/i)?.[1];
    if (v) return ['interruttore', (min.startsWith('spegni') ? 'no:' : '') + v];
  }
  const voce = voceDopo(p, 'Tocca|tocca|Scegli|scegli|Clicca|clicca|Cerca|cerca|Premi|premi');
  if (voce) return [AZIONI.test(voce) ? 'bottone' : 'riga', voce];
  if (/^(tocca|clicca|premi|cerca|trova|ora tocca)|(, | e )(tocca|clicca)/.test(min)) {
    const s = PAROLE_SEGNO.find(([r]) => r.test(min));
    if (s) return ['icona', s[1] + (/in basso/.test(min) ? ' basso' : '')];
  }
  if (/tocca il (nome|numero)( o il nome| del gruppo)? in alto/.test(min)) return ['testata', min.includes('gruppo') ? 'nome del gruppo' : ''];
  if (/^apri (la chat (della|di quella) persona|la chat\.)|^apri (la chat|una chat) e tocca il nome|tocca il nome (della persona|in alto)|^tocca il nome\b(?! (del|della tua|dell))/.test(min) && !/gruppo/.test(min)) return ['persona'];
  if (/^(tocca|apri) (la|una) foto\b(?!.*modifica)|^tocca la prima foto/.test(min)) return ['griglia'];
  if (/^(scrivi|tocca lo spazio|tocca la barra|tocca il punto dove)|tocca la lente e scrivi/.test(min) && !/foglio|quaderno|calendario|su un/.test(min)) return ['scrivi'];
  return null;
}

export function disegno(passo, { cat, imposto } = {}) {
  let spec = capisci(passo, cat);
  if (imposto) {
    const [tipo, ...resto] = imposto.split(':');
    spec = tipo === 'niente' ? null : [tipo.trim(), resto.join(':').trim()];
  }
  if (!spec) return '';
  const fa = D[spec[0]];
  if (!fa) throw new Error('Disegno sconosciuto: ' + spec[0]);
  const [h, dentro] = fa(spec[1] || undefined);
  return `<svg class="disegno" viewBox="0 0 ${L} ${h}" width="${L}" height="${h}" aria-hidden="true" focusable="false">${dentro}</svg>`;
}
