import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const S = path.dirname(new URL(import.meta.url).pathname), REPO = '/home/user/foro-italico-world';
const DIR = REPO + '/docs/b85/direzioni', THREE = REPO + '/natpf-tennis/node_modules/three';
const tipi = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
export function avvia(port){ return new Promise(res => { const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u.startsWith('/three/') ? path.join(THREE, u.slice(7)) : u.startsWith('/dir/') ? path.join(DIR, u.slice(5)) : path.join(S, u);
  fs.readFile(f, (e, b) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipi[path.extname(f)] || 'application/octet-stream', 'access-control-allow-origin': '*' }); r.end(b); }); }).listen(port, '127.0.0.1', () => res(srv)); }); }
