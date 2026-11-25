// icone (un solo set a tratto, inchiostro), QR vero su fondo bianco, segnale «pronto» per lo script delle foto
window.__pronto = false;
const ICONE = `
<symbol id="logo" viewBox="0 0 48 48"><ellipse cx="24" cy="16" rx="12.5" ry="13" fill="#FFF4E0" stroke="#24160F" stroke-width="3.6"/>
<path d="M17 9v14M24 4v24M31 9v14M12.5 12h23M12 18h24M14 24h20" stroke="#24160F" stroke-width="1.6"/>
<path d="M20 28.5l2 3.5h4l2-3.5" fill="none" stroke="#24160F" stroke-width="3"/>
<rect x="17" y="31" width="14" height="16" rx="2.6" fill="#24160F"/><rect x="19.6" y="33.4" width="8.8" height="9.2" rx="1" fill="#1A5BCF"/></symbol>
<symbol id="tel" viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M10 18.5h4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
<symbol id="pausa" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></symbol>
<symbol id="voce" viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.8 6a8.6 8.6 0 010 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></symbol>
<symbol id="ok" viewBox="0 0 24 24"><path d="M4.5 12.5l5 5 10-11" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="rivedi" viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2.2-5.1" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M4 3.5v5h5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="mouse" viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 6.5v4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
<symbol id="batteria" viewBox="0 0 24 24"><rect x="2.5" y="7" width="17" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="5" y="9.5" width="10" height="5" fill="currentColor"/><path d="M21.5 10.5v3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></symbol>
<symbol id="freccia" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="su" viewBox="0 0 24 24"><path d="M12 19V6M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="giu" viewBox="0 0 24 24"><path d="M12 5v13M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="piu" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></symbol>`;
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute">${ICONE}</svg>`);
for (const q of document.querySelectorAll('.qr[data-url]')){
  const c = window.qrcode(0, 'M'); c.addData(q.dataset.url); c.make();
  const n = c.getModuleCount(), cv = document.createElement('canvas'), s = 8; cv.width = cv.height = n*s;
  const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n*s, n*s); x.fillStyle = '#24160F';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (c.isDark(r, k)) x.fillRect(k*s, r*s, s, s);
  q.prepend(cv);
}
document.fonts.ready.then(() => setTimeout(() => { window.__pronto = true; }, 150));
