// Riuso di NATPF Simulator dentro natpf-tennis, senza copiarne il codice nel progetto.
// - Il desktop importa i moduli NATPF (arena, collegamento del telefono, camera) con l'alias «@natpf» → ../site/js.
// - La pagina del telefono (site/tennis/racchetta.html) resta quella di NATPF, servita così com'è sotto /natpf/:
//   in sviluppo da questo middleware, nella build copiata in dist/natpf/ con le sole dipendenze transitive.
// - Le grafiche dell'arena vanno anche in dist/assets/arena/, dove le cerca arena.js una volta incluso nel bundle.
import fs from 'node:fs';
import path from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8', '.LICENSE': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json',
};
// Solo ciò che serve al telefono e all'arena: nient'altro del sito entra nel gioco.
// B27: anche la pagina del telecomando dello staff (telecomando.html con il suo modulo, il manifest per l'icona sulla
// schermata Home e le due icone)
const ENTRIES = ['tennis/racchetta.html', 'js/tennis/racchetta.js', 'js/vendor/peerjs.min.js', 'js/vendor/peerjs.LICENSE', 'js/vendor/qrcode.js',
  'tennis/telecomando.html', 'js/tennis/telecomando.js', 'tennis/telecomando.webmanifest', 'tennis/telecomando-192.png', 'tennis/telecomando-512.png',
  // B98.12: la presa in 3D della pagina del telefono (striscia di fotogrammi, scripts/presa3d-fotogrammi.mjs)
  'tennis/presa-3d.webp',
  // Super Shot · telefono come telecamera: la pagina del telefono che manda il video al gioco (camera-link.js)
  'tennis/telecamera.html', 'js/tennis/telecamera.js'];
export const ALLOWED = /^(tennis\/(racchetta|telecomando|telecamera)\.html|tennis\/telecomando\.webmanifest|tennis\/telecomando-(192|512)\.png|tennis\/presa-3d\.webp|js\/tennis\/[\w.-]+\.js|js\/match\/[\w.-]+\.js|js\/vendor\/(peerjs\.min\.js|peerjs\.LICENSE|qrcode\.js)|assets\/(arena|brand)\/[\w.-]+\.png)$/;

// Dipendenze relative di un modulo ES, come tools/package-natpf.py.
export function phoneFiles(siteDir){
  const files = new Set();
  const visit = relative => {
    const source = path.resolve(siteDir, relative);
    const rel = path.relative(siteDir, source).split(path.sep).join('/');
    if (rel.startsWith('..') || files.has(rel)) return;
    if (!fs.statSync(source, { throwIfNoEntry: false })?.isFile()) throw new Error(`[natpf] dipendenza mancante: ${rel}`);
    files.add(rel);
    if (rel.endsWith('.js') && !rel.startsWith('js/vendor/')){
      const code = fs.readFileSync(source, 'utf8');
      for (const [, , spec] of code.matchAll(/(?:from\s*|import\s*\()(['"])([^'"]+)\1/g)){
        if (spec.startsWith('.')) visit(path.relative(siteDir, path.resolve(path.dirname(source), spec)));
        else throw new Error(`[natpf] import esterno inatteso nella pagina del telefono: ${spec} (${rel})`);
      }
    }
  };
  for (const entry of ENTRIES) visit(entry);
  return [...files].sort();
}
// loghi ufficiali ad alta risoluzione per l'interfaccia (intro, menu): serviti sotto /natpf/assets/brand/.
// B8 (04/11, zip Cloudflare sotto i 25 MB): nella build solo quelli che il gioco o la pagina del telefono nominano
// (oggi index.html: esports-fitp-neg e nitto-atp-finals-white), non tutta la cartella (gli altri 7, 0,5 MB, li usa
// solo il sito). Si cercano i riferimenti «assets/brand/<nome>.png» (brandSources); un logo nominato ma assente ferma
// la build. Il server LAN serve /natpf/ da site/: lì ci sono tutti.
// I loghi vanno nominati per intero, con il nome scritto nel codice: un «assets/brand/» seguito da altro (un nome
// composto come `assets/brand/${logo}.png` o 'assets/brand/' + nome) funzionerebbe in sviluppo e in LAN ma darebbe
// 404 nella build e nel pacchetto Cloudflare, quindi ferma la build (BRAND_LOOSE).
const BRAND_REF = /assets\/brand\/([\w.-]+\.png)/g;
const BRAND_LOOSE = /assets\/brand\/(?![\w.-]+\.png)/g;
const SOURCE_EXT = /\.(html|css|js|mjs|jsx|ts|tsx)$/;
// file di testo in cui cercare i loghi: gioco (index.html e css in cima, src/, public/), moduli di site/js/tennis e
// site/js/match (quelli che il gioco importa con «@natpf» e quelli della pagina del telefono) e pagina del telefono
function brandSources(siteDir, gameRoot){
  const out = new Set();
  const walk = dir => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })){
      const file = path.join(dir, e.name);
      if (e.isDirectory()) walk(file); else if (SOURCE_EXT.test(e.name)) out.add(file);
    }
  };
  for (const e of fs.readdirSync(gameRoot, { withFileTypes: true })) if (e.isFile() && /\.(html|css)$/.test(e.name)) out.add(path.join(gameRoot, e.name));
  for (const dir of ['src', 'public']) walk(path.join(gameRoot, dir));
  for (const dir of ['js/tennis', 'js/match']) walk(path.join(siteDir, dir));
  for (const f of phoneFiles(siteDir)) if (SOURCE_EXT.test(f)) out.add(path.join(siteDir, f));
  return [...out];
}
export function brandFiles(siteDir, gameRoot){
  const used = new Set();
  for (const file of brandSources(siteDir, gameRoot)){
    const text = fs.readFileSync(file, 'utf8');
    for (const m of text.matchAll(BRAND_LOOSE)){
      const where = `${path.relative(path.dirname(gameRoot), file).split(path.sep).join('/')}:${text.slice(0, m.index).split('\n').length}`;
      throw new Error(`[natpf] logo senza il nome scritto per intero in ${where} («${text.slice(m.index, m.index + 40).split('\n')[0]}»): scrivere «assets/brand/<nome>.png», altrimenti la build non lo copia`);
    }
    for (const [, name] of text.matchAll(BRAND_REF)) used.add(name);
  }
  return [...used].sort().map(name => {
    if (!fs.statSync(path.join(siteDir, 'assets/brand', name), { throwIfNoEntry: false })?.isFile()) throw new Error(`[natpf] logo mancante: site/assets/brand/${name}`);
    return `assets/brand/${name}`;
  });
}
export const arenaFiles = siteDir => fs.readdirSync(path.join(siteDir, 'assets/arena')).filter(f => f.endsWith('.png')).map(f => `assets/arena/${f}`);

export function natpfSitePlugin({ siteDir }){
  let outDir = null, gameRoot = null;
  return {
    name: 'natpf-site',
    configureServer(server){
      server.middlewares.use((req, res, next) => {
        let url = null;
        try { url = new URL((req.url || '/').replace(/^\/{2,}/, '/'), 'http://localhost'); } catch { return next(); }
        if (!url.pathname.startsWith('/natpf/')) return next();
        const rel = decodeURIComponent(url.pathname.slice('/natpf/'.length));
        if (!ALLOWED.test(rel)) { res.statusCode = 404; res.end('Not found'); return; }
        const file = path.join(siteDir, rel);
        fs.readFile(file, (err, body) => {
          if (err) { res.statusCode = 404; res.end('Not found'); return; }
          res.setHeader('Content-Type', MIME[path.extname(file)] || 'application/octet-stream');
          res.setHeader('Cache-Control', 'no-cache');
          res.end(body);
        });
      });
    },
    configResolved(config){ if (config.command === 'build'){ outDir = path.resolve(config.root, config.build.outDir); gameRoot = path.resolve(config.root); } },
    closeBundle(){
      if (!outDir || !fs.existsSync(outDir)) return;
      const copy = (rel, dest) => { const target = path.join(outDir, dest); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.copyFileSync(path.join(siteDir, rel), target); };
      for (const rel of phoneFiles(siteDir)) copy(rel, `natpf/${rel}`);
      for (const rel of arenaFiles(siteDir)) copy(rel, rel);
      for (const rel of brandFiles(siteDir, gameRoot)) copy(rel, `natpf/${rel}`);
    },
  };
}
