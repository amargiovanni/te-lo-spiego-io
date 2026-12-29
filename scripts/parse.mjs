// Formato di content/*.txt: vedi README.
export const slugify = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const SEZIONI = { '[tutti]': 'tutti', '[iPhone]': 'iphone', '[Android]': 'android' };

export function parseCategoria(testo, file = '') {
  const cat = { guide: [] };
  let g, blocco;
  testo.split('\n').forEach((riga, i) => {
    const errore = m => { throw new Error(`${file}:${i + 1}: ${m}: ${riga}`); };
    if (!riga.trim()) return;
    if (riga.startsWith('@ ')) {
      const [id, emoji, nome] = riga.slice(2).split('|').map(s => s.trim());
      Object.assign(cat, { id, emoji, nome });
    } else if (riga.startsWith('# ')) {
      const titolo = riga.slice(2).trim();
      g = { slug: slugify(titolo), titolo, parole: '', blocchi: [], note: [], disegni: {} };
      blocco = null;
      cat.guide.push(g);
    } else if (!g) errore('riga fuori da una guida');
    else if (riga.startsWith('? ')) g.parole = riga.slice(2);
    else if (riga.startsWith('! ')) g.note.push(riga.slice(2));
    else if (SEZIONI[riga]) g.blocchi.push(blocco = { per: SEZIONI[riga], passi: [] });
    else if (riga.startsWith('- ')) {
      if (!blocco) g.blocchi.push(blocco = { per: 'tutti', passi: [] });
      const [, passo, imposto] = riga.slice(2).match(/^(.*?)(?: \{([^}]*)\})?$/);
      if (imposto) g.disegni[passo] = imposto;
      blocco.passi.push(passo);
    } else errore('riga non riconosciuta');
  });
  return cat;
}
