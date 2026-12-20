// Lit les prix avec demi-tarif sur les deux sites officiels et met à jour prix.json
import fs from 'node:fs';
import { chromium } from 'playwright-core';
const SITES = {
  com: { url: process.env.URL_COM || 'https://www.cartejournaliere-commune.ch/fr', js: 'com.js', c: ['g2', 'g1'] },
  cff: { url: process.env.URL_CFF || 'https://www.sbb.ch/fr/offres/carte-journaliere-degriffee', js: 'cff.js', c: ['s2', 's1'] },
};
const d = fs.existsSync('prix.json') ? JSON.parse(fs.readFileSync('prix.json', 'utf8')) : { days: {} };
const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: 'chrome' });
let reussis = 0;
for (const [k, s] of Object.entries(SITES)) {
  for (let essai = 1; essai <= 2; essai++) {
    const ctx = await nav.newContext({ locale: 'fr-CH', timezoneId: 'Europe/Zurich', viewport: { width: 1100, height: 900 } });
    try {
      const p = await ctx.newPage();
      await p.goto(s.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      const lecture = p.evaluate(c => new Promise(f => { window.completion = f; (0, eval)(c); }), fs.readFileSync(s.js, 'utf8'));
      const r = JSON.parse(await Promise.race([lecture, new Promise((_, x) => setTimeout(() => x(new Error('trop long')), 90000))]));
      const jours = Object.keys(r.out);
      if (!r.ok || jours.length < 20) throw new Error(`${r.e || 'incomplet'} (${jours.length} jours)`);
      for (const v of Object.values(r.out).flat()) if (v !== null && !(v >= 20 && v <= 250)) throw new Error('prix invraisemblable ' + v);
      if (Object.values(r.out).every(v => v[0] === null && v[1] === null)) throw new Error('tout épuisé : page non chargée');
      for (const j of Object.values(d.days)) for (const c of s.c) delete j[c];
      for (const j of jours) { d.days[j] ??= {}; s.c.forEach((c, i) => { d.days[j][c] = r.out[j][i]; }); }
      d[k] = new Date().toISOString(); reussis++;
      console.log(k, jours.length, 'jours'); break;
    } catch (e) { console.log(`::warning::${k}, essai ${essai} : ${e.message}`); } finally { await ctx.close(); }
  }
}
await nav.close();
const hier = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
for (const j of Object.keys(d.days)) if (j < hier || !Object.keys(d.days[j]).length) delete d.days[j];
if (!reussis) { console.log('::error::Aucun site lisible, prix.json inchangé'); process.exit(1); }
d.days = Object.fromEntries(Object.entries(d.days).sort());
fs.writeFileSync('prix.json', JSON.stringify(d) + '\n');
