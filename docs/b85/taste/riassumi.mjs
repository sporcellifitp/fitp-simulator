// riassumi.mjs · mette in fila quello che i controlli hanno trovato (sonde vive, inspect.mjs, consistency.mjs, shoot.mjs,
// copy-lint.mjs) per scrivere controlli.md. Uso: node riassumi.mjs [lavoro] > lavoro/riassunto.txt
import fs from 'node:fs';
import path from 'node:path';
const OUT = path.resolve(process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), 'lavoro'));
const J = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const corto = (s, n = 150) => String(s || '').replace(/\s+/g, ' ').slice(0, n);
const conta = {};
const nota = (tool, lvl, id) => { const k = `${tool} ${lvl} ${id}`; conta[k] = (conta[k] || 0) + 1; };

console.log('# SONDE VIVE (regole di inspect.mjs --app 2.1.5 alla misura vera)');
for (const f of fs.readdirSync(path.join(OUT, 'sonde')).filter(f => !f.startsWith('riepilogo')).sort()){
  const r = J(path.join(OUT, 'sonde', f)); if (!r) continue;
  console.log(`\n## ${r.stato}  (rami nascosti staccati: ${r.ramiNascostiStaccati})`);
  for (const x of r.inspectApp){ console.log(`  ${x.level} ${x.id} | ${corto(x.message)}`); nota('sonda', x.level, x.id); }
  for (const x of r.regoleDaPagina) console.log(`  (pagina) ${x.level} ${x.id} | ${corto(x.message, 110)}`);
  for (const x of r.falsiAllarmiDalDomNascosto) { console.log(`  (solo col DOM nascosto) ${x.level} ${x.id} | ${corto(x.message, 110)}`); nota('dom-nascosto', x.level, x.id); }
  console.log(`  taglie: ${JSON.stringify(r.misure.taglie)} · corpo: ${JSON.stringify(r.misure.corpo)} · piccoli<13: ${r.misure.piccoli}`);
  console.log(`  titoli: ${r.misure.titoli?.slice(0, 8).map(t => `${t.tag}:${t.testo}@${t.px}`).join(' | ')}`);
}
const cli = path.join(OUT, 'cli');
console.log('\n\n# inspect.mjs --app (CLI sulle istantanee; altezza 800/768 decisa dallo script)');
for (const d of fs.readdirSync(cli).filter(d => d.startsWith('inspect-') && fs.statSync(path.join(cli, d)).isDirectory()).sort()){
  const r = J(path.join(cli, d, 'report.json')); if (!r) { console.log(`\n## ${d}: nessun report`); continue; }
  console.log(`\n## ${d}`); for (const x of r.findings){ console.log(`  ${x.level} ${x.id} | ${corto(x.message)}`); nota('inspect', x.level, x.id); }
}
console.log('\n\n# consistency.mjs --quick (2.5.1, sulle istantanee, misura vera)');
for (const d of fs.readdirSync(cli).filter(d => d.startsWith('consistency-') && fs.statSync(path.join(cli, d)).isDirectory()).sort()){
  const r = J(path.join(cli, d, 'report.json')); if (!r) { console.log(`\n## ${d}: nessun report`); continue; }
  console.log(`\n## ${d}  ${JSON.stringify(r.counts)}`);
  for (const w of r.widths || []) for (const x of w.findings || []){ console.log(`  ${x.sev} ${x.check} · ${corto(x.sel, 70)} "${corto(x.text, 40)}" | ${corto(x.msg, 170)}${x.crop ? ' [' + x.crop + ']' : ''}`); nota('consistency', x.sev, x.check); }
  const extra = JSON.stringify(r.hidden || {}).slice(0, 300);
  if (extra.length > 4) console.log('  hidden: ' + extra);
  if (r.sweep) console.log('  sweep: ' + JSON.stringify(r.sweep).slice(0, 300));
}
console.log('\n\n# shoot.mjs');
for (const f of fs.readdirSync(cli).filter(f => /^shoot-.*\.txt$/.test(f)).sort()){ const t = fs.readFileSync(path.join(cli, f), 'utf8'); console.log(`\n## ${f}\n` + t.split('\n').slice(2, 14).map(l => '  ' + l).join('\n')); }
console.log('\n\n# copy-lint.mjs');
for (const f of fs.readdirSync(cli).filter(f => /^copylint-.*\.txt$/.test(f)).sort()){ const t = fs.readFileSync(path.join(cli, f), 'utf8'); console.log(`\n## ${f}\n` + t.split('\n').slice(2, 30).map(l => '  ' + l).join('\n')); }
console.log('\n\n# CONTEGGIO (strumento livello id: quante schermate)');
for (const [k, n] of Object.entries(conta).sort()) console.log(`  ${k}: ${n}`);
