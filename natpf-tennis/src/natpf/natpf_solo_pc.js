// B96.6 · Super Shot aperto dal telefono (revisione UX del 29/11: «un utente che apre il sito da mobile non dovrebbe
// poter giocare: il telefono serve solo come controller, il gioco va aperto sul pc, sulla smart TV o nel web desktop»).
// Nel generico, nel browser di un telefono, una schermata che copre il gioco: dove si gioca, che il telefono sarà la
// racchetta, e il link da copiare o condividere per aprirlo sul computer (con l'invito di un amico: lo stesso link).
// Le smart TV (anche Android TV) e i computer non sono telefoni; i tablet nemmeno (schermo grande: si può giocare).
// Funzioni pure in cima (test/natpf-b96-ux.test.mjs), poi la schermata.
import { edizione } from './natpf_edition.js';

// è il browser di un telefono? ua: userAgent; coarse: puntatore «grossolano» (tocco), se si sa
export function eTelefono({ ua = '', coarse = null } = {}){
  const u = String(ua || '');
  if (/Smart-?TV|\bTV\b|AFT[A-Z]|BRAVIA|Tizen|Web0S|webOS|CrKey|GoogleTV|Android TV|HbbTV|NetCast|VIDAA/i.test(u)) return false;
  const mobile = /iPhone|iPod|Windows Phone/i.test(u) || (/Android/i.test(u) && /Mobile/i.test(u));
  return mobile && coarse !== false;
}
// link da aprire sul computer: con l'invito di un amico tutto l'indirizzo, altrimenti la pagina del gioco
export function linkPerComputer(href = ''){
  try {
    const u = new URL(href);
    const invito = u.searchParams.get('room') && u.searchParams.get('role') === 'p2';
    return invito ? u.href : `${u.origin}${u.pathname}`;
  } catch { return String(href || ''); }
}
export const SOLO_PC = Object.freeze({
  titolo: 'Si gioca sul computer o sulla smart TV',
  testo: 'Questo telefono sarà la tua racchetta. Apri il gioco nel browser di un computer o di una TV: lì comparirà un codice da inquadrare con questo telefono.',
  invito: 'Hai ricevuto un invito? Apri lo stesso link sul computer per entrare nella partita.',
  nota: 'Copia il link e mandalo a te stesso, per esempio via email o in chat, poi aprilo sul computer.',
  copiato: 'Link copiato ✓',
});

// La schermata (solo nel generico, nel browser vero e su un telefono). Restituisce l'elemento o null
export function avviaSoloPc({ doc = globalThis.document, nav = globalThis.navigator, mm = globalThis.matchMedia, href = globalThis.location?.href || '', ed = edizione(), desktop = globalThis.natpfDesktop } = {}){
  if (ed?.id !== 'generico' || desktop || !doc?.body || nav?.webdriver) return null;
  let coarse = null; try { coarse = mm ? !!mm('(pointer: coarse)')?.matches : null; } catch {}
  if (!eTelefono({ ua: nav?.userAgent, coarse })) return null;
  const link = linkPerComputer(href), invito = link === href && /[?&]room=/.test(href);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const share = typeof nav?.share === 'function';
  const el = doc.createElement('div');
  el.id = 'ss-solo-pc'; el.className = 'ss-solo-pc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'ss-solo-pc-titolo');
  el.innerHTML = `<div class="ss-solo-pc-carta">
      <p class="ss-solo-pc-marchio"><i aria-hidden="true"></i>${esc(ed?.nome || 'Super Shot')}</p>
      <h1 id="ss-solo-pc-titolo">${SOLO_PC.titolo}</h1>
      <p>${SOLO_PC.testo}</p>
      ${invito ? `<p class="ss-solo-pc-invito">${SOLO_PC.invito}</p>` : ''}
      <input class="ss-solo-pc-link" readonly value="${esc(link)}" aria-label="Link da aprire sul computer">
      <div class="ss-solo-pc-azioni"><button type="button" class="ss-solo-pc-copia" data-copia>Copia il link</button>${share ? '<button type="button" class="ss-solo-pc-condividi" data-condividi>Condividi</button>' : ''}</div>
      <p class="ss-solo-pc-nota">${SOLO_PC.nota}</p>
    </div>`;
  doc.body.appendChild(el);
  doc.documentElement.classList.add('ss-solo-pc-su');
  const campo = el.querySelector('.ss-solo-pc-link'), copia = el.querySelector('[data-copia]');
  copia?.addEventListener('click', () => {
    const ok = () => { copia.textContent = SOLO_PC.copiato; setTimeout(() => { copia.textContent = 'Copia il link'; }, 2500); };
    const aMano = () => { try { campo.focus(); campo.select(); } catch {} };
    try { const p = nav?.clipboard?.writeText?.(link); p ? p.then(ok, aMano) : aMano(); } catch { aMano(); }
  });
  el.querySelector('[data-condividi]')?.addEventListener('click', () => {
    try { nav.share({ title: ed?.nome || 'Super Shot', text: `${ed?.nome || 'Super Shot'}: aprilo sul computer o sulla smart TV, il telefono sarà la racchetta.`, url: link })?.catch?.(() => {}); } catch {}
  });
  campo?.addEventListener('focus', () => { try { campo.select(); } catch {} });
  // i tasti e i tocchi non arrivano al gioco dietro
  for (const t of ['keydown', 'pointerdown', 'touchstart']) el.addEventListener(t, e => e.stopPropagation());
  return el;
}
