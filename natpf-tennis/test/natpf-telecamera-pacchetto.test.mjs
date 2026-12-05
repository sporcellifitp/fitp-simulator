// Super Shot · telefono come telecamera: la pagina del telefono (site/tennis/telecamera.html) è nella build (dist/natpf/),
// servita sotto /natpf/ dal server di sviluppo, dal server LAN e dal programma Windows (stessa build), e nel pacchetto
// Cloudflare (PAGES: niente intestazioni che le impediscano TURN o fotocamera).
import test from 'node:test';
import assert from 'node:assert/strict';

test('telecamera: la pagina del telefono è nella build, servita sotto /natpf/ (anche dal programma Windows) e nel pacchetto Cloudflare', async () => {
  const fs = await import('node:fs');
  const { phoneFiles, ALLOWED } = await import('../scripts/natpf-site-plugin.mjs');
  const { PAGES, CAMERA_PAGE, headersProblems } = await import('../scripts/pacchetto-cloudflare.mjs');
  const SITE = new URL('../../site/', import.meta.url).pathname;
  const files = phoneFiles(SITE);
  for (const f of ['tennis/telecamera.html', 'js/tennis/telecamera.js', 'js/tennis/camera-phone.js', 'js/tennis/pairing.js', 'js/tennis/link.js', 'js/tennis/link-life.js', 'js/tennis/phone-keep.js', 'js/tennis/version.js']){
    assert.ok(files.includes(f), `nella build: ${f}`);
    assert.ok(ALLOWED.test(f), `servito sotto /natpf/: ${f}`);
  }
  // il modulo del gioco (camera-link.js) entra nel bundle con «@natpf»; servito anche lui come gli altri di js/tennis
  assert.ok(ALLOWED.test('js/tennis/camera-link.js'));
  assert.ok(!ALLOWED.test('tennis/telecamera.js') && !ALLOWED.test('tennis/telecamera2.html'));
  assert.ok(PAGES.includes('/natpf/tennis/telecamera.html')); assert.equal(CAMERA_PAGE, '/natpf/tennis/telecamera.html');
  // _headers di oggi non spegne la fotocamera; una Permissions-Policy che la spegne sì
  const headers = new URL('../../site/_headers', import.meta.url).pathname;
  assert.deepEqual(headersProblems(fs.readFileSync(headers, 'utf8')), []);
  assert.equal(headersProblems('/natpf/*\n  Permissions-Policy: camera=()\n').length, 1);
  assert.equal(headersProblems('/natpf/*\n  Permissions-Policy: camera=(self), microphone=()\n').length, 0);
  assert.equal(headersProblems('/*\n  Permissions-Policy: geolocation=(), camera=*\n').length, 0);
  assert.equal(headersProblems("/*\n  Feature-Policy: camera 'none'\n").length, 1);
  // il server LAN rifà la build se la pagina cambia
  const prep = fs.readFileSync(new URL('../lan/prepare.mjs', import.meta.url), 'utf8');
  assert.match(prep, /'\.\.\/site\/tennis\/telecamera\.html'/);
});
