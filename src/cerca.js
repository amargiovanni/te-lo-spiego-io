// Ricerca tollerante: la usano sia il browser sia il Worker.
const VUOTE = new Set(('a ad al alla alle allo ai agli anche che chi ci come con cosa cos da dal dalla de dei del della delle di ' +
  'e ed faccio fare fa fatto gli ha ho i il in io la le lo ma me mi mia mie mio miei ne nel nella no non o per piu poi posso ' +
  'puo quale quando quello questa questo qui se si sono su sul sulla suo sua ti tra tu un una uno vi voglio vorrei devo ' +
  'bisogno aiuto aiutami spiegami sapere funziona riesco').split(' '));

// Ogni riga: la prima parola vale per tutte le altre.
const SINONIMI = new Map(`
telefono telefonino cellulare cell smartphone telefonin
whatsapp uozzap wazzap watsapp whatsup wapp vazzap
internet rete connessione
wifi wi-fi uaifai
email mail posta imeil
foto fotografia fotografie immagine immagini
scritte caratteri testo lettere scritta
televisione tv televisore
computer pc portatile
cancellare eliminare buttare
mandare inviare spedire
medicine farmaci pillole pastiglie medicina farmaco
password parola-chiave passuord
video filmato filmati
soldi denaro euro
rubrica contatti contatto
wifi uifi
spid speed
truffa imbroglio raggiro fregatura
medico dottore dottoressa
installare scaricare
`.trim().split('\n').flatMap(r => { const [c, ...alt] = r.split(' '); return alt.map(a => [a, c]); }));

export const pulisci = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/wi[\s-]+fi/g, 'wifi').replace(/e[\s-]+mail/g, 'email').replace(/[^a-z0-9]+/g, ' ').trim();

const radice = p => p.length < 4 ? p
  : p.replace(/(arsi|ersi|irsi|are|ere|ire)$/, '').replace(/[aeio]+$/, '').replace(/([cg])h$/, '$1') || p;

export function parole(s) {
  return pulisci(s).split(' ').filter(p => p && !VUOTE.has(p)).map(p => radice(SINONIMI.get(p) ?? p));
}

// Distanza tra parole (con scambio di due lettere), interrotta oltre `max`.
function distanza(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prima = [], prec = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const ora = [i];
    for (let j = 1; j <= b.length; j++) {
      ora[j] = Math.min(prec[j] + 1, ora[j - 1] + 1, prec[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) ora[j] = Math.min(ora[j], prima[j - 2] + 1);
    }
    prima = prec; prec = ora;
  }
  return prec[b.length];
}

function somiglianza(q, w) {
  if (q === w) return 1;
  if (q.length >= 3 && w.startsWith(q)) return 0.8;
  if (w.length >= 4 && q.startsWith(w)) return 0.6;
  if (q.length >= 4 && distanza(q, w, q.length >= 7 ? 2 : 1) <= (q.length >= 7 ? 2 : 1)) return 0.5;
  return 0;
}

// voci: [{slug, titolo, parole, testo, gruppo}]
export function prepara(voci) {
  const indice = voci.map(v => ({
    voce: v,
    campi: [[parole(v.titolo), 5], [parole(v.parole), 4], [parole(v.testo ?? ''), 0.7], [parole(v.gruppo ?? ''), 1.5]],
  }));
  const freq = new Map();
  for (const d of indice) for (const w of new Set(d.campi[0][0].concat(d.campi[1][0]))) freq.set(w, (freq.get(w) ?? 0) + 1);
  const peso = w => Math.log(1 + indice.length / (1 + (freq.get(w) ?? 0)));

  return function cerca(domanda, quante = 12) {
    const q = [...new Set(parole(domanda))];
    if (!q.length) return [];
    const trovate = [];
    for (const { voce, campi } of indice) {
      let punti = 0, coperte = 0, totale = 0;
      for (const t of q) {
        let migliore = 0, somma = 0;
        for (const [elenco, p] of campi) {
          let s = 0;
          for (const w of elenco) s = Math.max(s, somiglianza(t, w));
          migliore = Math.max(migliore, s * p); somma += s * p;
        }
        const k = peso(t);
        totale += k;
        if (migliore > 0.5) coperte += k;
        punti += (migliore + 0.15 * (somma - migliore)) * k;
      }
      const copertura = coperte / totale;
      if (copertura < 0.45) continue;
      // vince il titolo che parla solo di quello che è stato chiesto
      const titolo = campi[0][0];
      const usato = titolo.filter(w => q.some(t => somiglianza(t, w) > 0)).length / (titolo.length || 1);
      trovate.push({ voce, punti: punti * copertura ** 2 * (0.5 + 0.5 * usato) });
    }
    return trovate.sort((a, b) => b.punti - a.punti).slice(0, quante).map(t => t.voce);
  };
}
