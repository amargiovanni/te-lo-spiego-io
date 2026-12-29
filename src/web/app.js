// Migliorie: senza JavaScript il sito funziona lo stesso.
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const ricorda = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };

// Grandezza delle lettere
const TAGLIE = [100, 118, 137, 160];
let taglia = Number(ricorda('lettere')) || 0;
const applica = () => {
  document.documentElement.style.fontSize = TAGLIE[taglia] + '%';
  $('[data-lettere="-1"]').disabled = taglia === 0;
  $('[data-lettere="1"]').disabled = taglia === TAGLIE.length - 1;
};
$('.lettere').hidden = false;
for (const b of $$('[data-lettere]')) b.onclick = () => {
  taglia = Math.max(0, Math.min(TAGLIE.length - 1, taglia + Number(b.dataset.lettere)));
  ricorda('lettere', taglia); applica();
};
applica();

// iPhone o Android
if ($('.scelta')) {
  const ua = navigator.userAgent;
  let tel = ricorda('telefono') || (/iPhone|iPad/.test(ua) ? 'iphone' : /Android/.test(ua) ? 'android' : '');
  const mostra = () => {
    for (const e of $$('[data-per]')) if (e.dataset.per !== 'tutti') e.hidden = !!tel && e.dataset.per !== tel;
    for (const b of $$('[data-tel]')) b.setAttribute('aria-pressed', b.dataset.tel === tel);
  };
  $('.scelta').hidden = false;
  for (const b of $$('[data-tel]')) b.onclick = () => { tel = b.dataset.tel; ricorda('telefono', tel); ferma(); mostra(); };
  mostra();
}

// Lettura ad alta voce e stampa
const voce = window.speechSynthesis;
const tasto = $('[data-leggi]');
function ferma() { voce?.cancel(); if (tasto) tasto.textContent = '🔊 Leggimi i passi'; }
if (tasto) {
  $('.azioni').hidden = false;
  if (!voce) tasto.hidden = true;
  else tasto.onclick = () => {
    if (voce.speaking) return ferma();
    const righe = [$('article h1').textContent,
      ...$$('article ol:not([hidden]) .passo').map(li => li.textContent),
      ...$$('article .nota').map(n => n.textContent)];
    righe.forEach((t, i) => {
      const u = new SpeechSynthesisUtterance(t);
      u.lang = 'it-IT'; u.rate = 0.85;
      if (i === righe.length - 1) u.onend = ferma;
      voce.speak(u);
    });
    tasto.textContent = '⏹️ Ferma la voce';
  };
  $('[data-stampa]').onclick = () => print();
  addEventListener('pagehide', ferma);
}

// Risultati mentre si scrive
const campo = $('#q');
if (campo) {
  let cerca, attesa;
  const area = $('#risultati');
  const iniziale = area.innerHTML;
  const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const carica = () => cerca ??= Promise.all([import('/cerca.js'), fetch('/indice.json').then(r => r.json())])
    .then(([m, voci]) => m.prepara(voci)).catch(() => { cerca = undefined; });
  const aggiorna = async () => {
    const q = campo.value.trim();
    const sotto = $('#sotto');
    if (q.length < 3) { area.innerHTML = q ? '' : iniziale; if (sotto) sotto.hidden = false; return; }
    const f = await carica();
    if (!f || q !== campo.value.trim()) return;
    const lista = f(q, 8);
    if (sotto) sotto.hidden = lista.length > 0;
    // Con la tastiera aperta i risultati finirebbero sotto lo schermo.
    if (innerWidth < 700 && campo.getBoundingClientRect().top > 100) campo.scrollIntoView({ block: 'start' });
    area.innerHTML = lista.length
      ? `<h2>Ecco cosa ho trovato</h2><ul class="elenco">${lista.map(g => `<li><a class="voce" href="/g/${g.slug}"><span aria-hidden="true">${g.emoji}</span><span>${esc(g.titolo)}</span></a></li>`).join('')}</ul>`
      : '<p>Non ho trovato niente. Prova con una o due parole semplici.</p>';
  };
  campo.addEventListener('focus', carica, { once: true });
  campo.addEventListener('input', () => { clearTimeout(attesa); attesa = setTimeout(aggiorna, 250); });
}
