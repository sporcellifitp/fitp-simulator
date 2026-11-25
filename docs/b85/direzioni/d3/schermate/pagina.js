// B85 · d3 «Pittogrammi»: un solo set di pittogrammi (tratto pieno, angoli vivi), segni dei giocatori, QR vero su bianco,
// segnale «pronto» per lo script delle foto. Non è codice del gioco.
window.__pronto = false;
const P = 'fill="currentColor"', T = 'fill="none" stroke="currentColor" stroke-linecap="square" stroke-linejoin="miter"';
const ICONE = `
<symbol id="tri" viewBox="0 0 24 24"><path d="M12 3l10 18H2z" fill="#fff"/></symbol>
<symbol id="cer" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#fff"/></symbol>
<symbol id="rom" viewBox="0 0 24 24"><path d="M12 1.5L22.5 12 12 22.5 1.5 12z" fill="#fff"/></symbol>
<symbol id="qua" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" fill="#fff"/></symbol>
<symbol id="logo" viewBox="0 0 48 48"><ellipse cx="24" cy="15" rx="11" ry="12" ${T} stroke-width="4"/><path d="M24 4v22M14 15h20" ${T} stroke-width="2"/><rect x="18.5" y="27" width="11" height="19" ${P}/><rect x="20.5" y="29.5" width="7" height="11" fill="#1457E6"/></symbol>
<symbol id="tel" viewBox="0 0 24 24"><rect x="6.5" y="2" width="11" height="20" ${P}/><rect x="8.5" y="4.5" width="7" height="12" fill="#1457E6"/></symbol>
<symbol id="tennista" viewBox="0 0 24 24"><circle cx="9" cy="4" r="2.3" ${P}/><path d="M9 7.5l-1.2 7L5 22M7.8 14.5L12 18l1 4M9 8.5l5 2.5 3.5-2.5" ${T} stroke-width="2.4"/><ellipse cx="19.5" cy="5.5" rx="2.6" ry="3.4" transform="rotate(35 19.5 5.5)" ${T} stroke-width="1.6"/><circle cx="4" cy="10" r="1.4" ${P}/></symbol>
<symbol id="rovescio" viewBox="0 0 24 24"><circle cx="15" cy="4" r="2.3" ${P}/><path d="M15 7.5l1.2 7L19 22M16.2 14.5L12 18l-1 4M15 8.5l-5 2.5-3.5-2.5" ${T} stroke-width="2.4"/><ellipse cx="4.5" cy="5.5" rx="2.6" ry="3.4" transform="rotate(-35 4.5 5.5)" ${T} stroke-width="1.6"/></symbol>
<symbol id="palla" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" ${P}/></symbol>
<symbol id="fuori" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" ${T} stroke-width="3.4"/></symbol>
<symbol id="ok" viewBox="0 0 24 24"><path d="M4.5 12.5l5 5L19.5 7" ${T} stroke-width="3.4"/></symbol>
<symbol id="pausa" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" ${P}/><rect x="14" y="4" width="4" height="16" ${P}/></symbol>
<symbol id="rivincita" viewBox="0 0 24 24"><path d="M5 9h11l-3-3M19 15H8l3 3" ${T} stroke-width="2.8"/></symbol>
<symbol id="campo" viewBox="0 0 24 24"><path d="M4 3h16v18H4zM4 12h16M8 3v18M16 3v18M8 7.5h8M8 16.5h8" ${T} stroke-width="1.8"/></symbol>
<symbol id="freccia" viewBox="0 0 24 24"><path d="M4 12h14M13 6l6 6-6 6" ${T} stroke-width="3"/></symbol>
<symbol id="mouse" viewBox="0 0 24 24"><rect x="6.5" y="3" width="11" height="18" ${T} stroke-width="2.4"/><path d="M12 6v4" ${T} stroke-width="2.4"/></symbol>
<symbol id="webcam" viewBox="0 0 24 24"><circle cx="12" cy="10" r="6.5" ${T} stroke-width="2.4"/><circle cx="12" cy="10" r="2.4" ${P}/><path d="M7 21h10M12 16.5V21" ${T} stroke-width="2.4"/></symbol>
<symbol id="persona" viewBox="0 0 24 24"><circle cx="12" cy="6.5" r="3.6" ${P}/><path d="M4.5 21v-3.5L8 13h8l3.5 4.5V21z" ${P}/></symbol>
<symbol id="piu" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" ${T} stroke-width="3.4"/></symbol>
<symbol id="velocita" viewBox="0 0 24 24"><path d="M3 18a9 9 0 0118 0" ${T} stroke-width="2.6"/><path d="M12 18l5-7" ${T} stroke-width="2.6"/><rect x="10.5" y="16.5" width="3" height="3" ${P}/></symbol>
<symbol id="mira" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" ${T} stroke-width="2.4"/><circle cx="12" cy="12" r="2.6" ${P}/><path d="M12 1v5M12 18v5M1 12h5M18 12h5" ${T} stroke-width="2.4"/></symbol>
<symbol id="scambio" viewBox="0 0 24 24"><path d="M3 8h15M14 4l4 4-4 4M21 16H6M10 12l-4 4 4 4" ${T} stroke-width="2.4"/></symbol>
<symbol id="coppa" viewBox="0 0 24 24"><path d="M6 3h12v5a6 6 0 01-12 0zM10 14h4v4h3v3H7v-3h3z" ${P}/><path d="M6 5H3v2a4 4 0 004 4M18 5h3v2a4 4 0 01-4 4" ${T} stroke-width="2"/></symbol>
<symbol id="tempo" viewBox="0 0 24 24"><path d="M3 20h18" ${T} stroke-width="2.4"/><path d="M5 17c3-11 11-11 14 0" ${T} stroke-width="2.2" stroke-dasharray="2.6 2.4"/><circle cx="15.5" cy="9.5" r="2.6" ${P}/></symbol>
<symbol id="voce" viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z" ${P}/><path d="M16 8.5a5 5 0 010 7M18.8 6a8.6 8.6 0 010 12" ${T} stroke-width="2.2"/></symbol>
<symbol id="fila" viewBox="0 0 24 24"><circle cx="5" cy="7" r="2.4" ${P}/><circle cx="12" cy="7" r="2.4" ${P}/><circle cx="19" cy="7" r="2.4" ${P}/><path d="M2 20v-6h6v6zM9 20v-6h6v6zM16 20v-6h6v6z" ${P}/></symbol>`;
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute">${ICONE}</svg>`);
// <span class="segno s-tri" data-s="tri"></span> → forma bianca nel quadrato del colore
for (const s of document.querySelectorAll('.segno[data-s]')) s.innerHTML = `<svg viewBox="0 0 24 24"><use href="#${s.dataset.s}"/></svg>`;
for (const q of document.querySelectorAll('.qr[data-url]')){
  const c = window.qrcode(0, 'M'); c.addData(q.dataset.url); c.make();
  const n = c.getModuleCount(), cv = document.createElement('canvas'), s = 8; cv.width = cv.height = n*s;
  const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n*s, n*s); x.fillStyle = '#14161B';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (c.isDark(r, k)) x.fillRect(k*s, r*s, s, s);
  q.prepend(cv);
}
document.fonts.ready.then(() => setTimeout(() => { window.__pronto = true; }, 150));
