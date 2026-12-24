/**
 * Vérifie que chaque texte anglais du site a sa traduction en espagnol, allemand et italien.
 * À lancer après `npm run build` : node tools/verifier_langues.mjs   (--liste : affiche tous les textes)
 */
import { readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'vite';

const attendus = new Set();
const entites = { amp: '&', quot: '"', lt: '<', gt: '>', nbsp: '\u00a0' };
const lireHtml = (t) => t.replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10))).replace(/&(amp|quot|lt|gt|nbsp);/g, (_, n) => entites[n]);

for (const page of readdirSync('dist').filter((f) => f.endsWith('.html'))) {
  for (const [, texte] of readFileSync(`dist/${page}`, 'utf8').matchAll(/\sdata-en(?:-[a-z-]+)?="([^"]*)"/g)) attendus.add(lireHtml(texte));
}
// Les deux libellés écrits dans preferences.js.
attendus.add('Switch to dark theme').add('Switch to light theme');

// Textes des composants React : tout ce qui se trouve sous une clé `en`.
const vite = await createServer({ configFile: false, logLevel: 'error', server: { middlewareMode: true }, optimizeDeps: { noDiscovery: true } });
const ramasser = (v, dedans) => {
  if (typeof v === 'string') { if (dedans) attendus.add(v); return; }
  if (v && typeof v === 'object') for (const [c, x] of Object.entries(v)) if (!(c === 'fr' && 'en' in v)) ramasser(x, dedans || (c === 'en' && 'fr' in v));
};
for (const module of ['/src/lib/textes.ts', '/src/scenes/materiel/contenu.ts']) ramasser(await vite.ssrLoadModule(module), false);
await vite.close();
attendus.delete('');

if (process.argv.includes('--liste')) console.log(JSON.stringify([...attendus], null, 0).replaceAll('","', '",\n"'));
let manque = 0;
for (const code of ['es', 'de', 'it']) {
  const dico = JSON.parse(readFileSync(`site/assets/data/langues/${code}.json`, 'utf8'));
  const absents = [...attendus].filter((t) => !dico[t]);
  const inutiles = Object.keys(dico).filter((t) => !attendus.has(t));
  const balises = [...attendus].filter((t) => dico[t] && (t.match(/<[^>]+>|\{[ab]\}/g) ?? []).sort().join() !== (dico[t].match(/<[^>]+>|\{[ab]\}/g) ?? []).sort().join());
  manque += absents.length + balises.length;
  console.log(`${code} : ${attendus.size - absents.length}/${attendus.size} traduits, ${inutiles.length} en trop`);
  for (const t of absents) console.log('  manque :', t);
  for (const t of balises) console.log('  balises différentes :', t);
  for (const t of inutiles) console.log('  en trop :', t);
}
process.exitCode = manque ? 1 : 0;
