// Versione unica · scelta dell'utente del 02/12/2026: «J base + I e A dentro» (docs/super-shot-ui/scelte-percorso.md).
// Stile e stadio di J su tutto il percorso; impaginazioni di I per Sfida un amico (Stesso schermo) e Spogliatoio; in
// partita, pausa e fine partita una tendina nella barra confronta le varianti (tabellone di A, I o J; pausa e fine di J o
// di I) dentro lo stesso stadio. Sblocchi (traguardi + Palline) da docs/super-shot-ui/sblocchi.md.
// Parti in d/s/: progressi.js (sblocchi, monete, livelli), schermate.js, campo-mini.js (campo dei minigiochi), stile.js.
import J from './j.js';
import A from './a.js';
import I from './i.js';
import { ST, VISTE, mira } from './j/stadio.js';
import { extra } from './s/campo-mini.js';
import { css as cssS } from './s/stile.js';
import * as SCH from './s/schermate.js';
import { statoProgressi, libero, traguardo, dopoPartita, LIVELLI } from './s/progressi.js';
import { PERSONAGGI, CATEGORIE, COSMETICI, personaggio as pers } from '../dati.js';
import { STUDI } from './i/comune.js';

// le regole di A e I scritte per la loro TV (#tv.dir-a …) valgono dentro un contenitore .dir-a / .dir-i
const dentro = (css, d) => css.replace(new RegExp(`#tv\\.dir-${d}((?:[.\\[][^\\s,{]*)?)`, 'g'), `#tv$1 .dir-${d}`);
const studioI = id => STUDI[id] || STUDI.aura;
const conI = (id, html) => { const s = studioI(id); return `<div class="dir-i s-var" style="--c:${s.c};--n:${s.n};--studio:${s.c}">${html}</div>`; };
const conA = html => `<div class="dir-a s-var">${html}</div>`;

const V = () => ST.S?.varianti || globalThis.__ssp?.VAR || {};
const scenaJ = J.scena.schermate;

// inquadrature: quelle di J, più lo Spogliatoio largo come in I e la Sfida nei due modi
// (VISTE è di J: la versione unica cambia due viste solo mentre è lei in uso; J le ritrova com'erano)
const OFF_FINE_J = VISTE.fine.off.slice(), SP_J = VISTE.spogliatoio;
const CAM_SPOGLIA = { pos: [1.15, 1.2, 17.5], look: [-0.9, 1.0, 12.9], fov: 31 };
// Stesso schermo: i due giocatori uno accanto all'altro davanti alla camera (le due metà di «In due qui» di I)
const CAM_DUE = { pos: [0, 1.35, 19.6], look: [0, 1.05, 13.2], fov: 34 };
const VISTA_DUE = { camera: CAM_DUE, off: [0, -40], orbita: 0, durata: 1100 };
const SP_S = { ...SP_J, camera: CAM_SPOGLIA, off: [470, 80] };
const SF_J = VISTE.sfida;
function viste(mie){
  VISTE.spogliatoio = mie ? SP_S : SP_J; VISTE.fine.off = mie && V().fine === 'i' ? [460, 40] : OFF_FINE_J;
  VISTE.sfida = mie && ST.S?.sfidaModo !== 'online' ? VISTA_DUE : SF_J;
}
const fondoJ = J.fondo;
J.fondo = (n, S) => { viste(false); return fondoJ(n, S); };
const fondo = (n, S) => { viste(true); return fondoJ(n, S); };
const mie = {
  get spogliatoio(){ return { camera: CAM_SPOGLIA, durata: 1100, p0: { x: -0.9, z: 12.9, ry: 0.35, stato: 'eroe' } }; },
  get sfida(){
    const S = ST.S || {};
    if (S.sfidaModo === 'online') return scenaJ.sfida;
    return { camera: CAM_DUE, durata: 1100, p0: { x: -1.75, z: 13.2, ry: 0.12, stato: 'saluto' }, p1: { x: 1.75, z: 13.2, ry: -0.12, stato: 'saluto', vis: S.p2 === 'pronto' } };
  },
};
const inquadrature = new Proxy(scenaJ, { get: (t, k) => (k in mie ? mie[k] : t[k]) });
const VISTE_SFIDA = { stesso: VISTA_DUE, online: VISTE.sfida };

// varianti
function hud(S, c){ const v = V().partita || 'a'; return v === 'a' ? conA(A.hud(S, c)) : v === 'i' ? conI(S.io, I.hud(S, c)) : J.hud(S, c); }
function messaggio(t, tipo, c){ const v = V().partita || 'a'; return v === 'a' ? conA(A.messaggio(t, tipo, c)) : v === 'i' ? conI(ST.S?.io, I.messaggio(t, tipo, c)) : J.messaggio(t, tipo, c); }
function pausa(S, c){ return (V().pausa || 'j') === 'i' ? conI(S.io, I.schermate.pausa(S, c)) : J.schermate.pausa(S, c); }
function fine(S, c){
  const u = S.ultima || {};
  if (u && !u.contato){ u.contato = true; dopoPartita(S, u); }
  if ((V().fine || 'j') === 'i'){
    const id = u.modo === 'lezione' || u.vinta !== false ? (u.io || S.io) : (u.avversario || S.avversario);
    return conI(id, `<div class="i-pannello s-pann-fine"><div class="i-pn-nome">${pers(id).nome.toUpperCase()}</div></div>${I.schermate.fine(S, c)}`) + `<div class="dir-j s-premio-i">${SCH.premio(S)}</div>`;
  }
  return J.schermate.fine(S, c).replace(/<\/div>\s*$/, `${SCH.premio(S)}</div>`);
}
function alVariante(k){
  if (k === 'fine'){ viste(true); if (ST.nome === 'fine') mira(VISTE.fine.off, VISTE.fine.camera.look, VISTE.fine.orbita, 900); }
}

export default {
  id: 's', nome: 'Versione unica', classe: 'dir-j dir-s',
  font: `${J.font}&${I.font}&${A.font}`,
  css: J.css + dentro(A.css, 'a') + dentro(I.css, 'i') + cssS,
  logo: J.logo, colori: J.colori, fondo, cursore: J.cursore, transizione: J.transizione, telefono: J.telefono,
  scena: { base: { ...J.scena.base, extra }, schermate: inquadrature },
  schermate: { ...J.schermate, menu: SCH.menu, personaggio: SCH.personaggio, sfida: SCH.sfida, allenamento: SCH.allenamento, spogliatoio: SCH.spogliatoio, pausa, fine },
  hud, messaggio,
  varianti: [
    { chiave: 'partita', nome: 'Partita', opzioni: [['a', 'Tabellone A · Diretta'], ['i', 'Tabellone I · Studio'], ['j', 'Tabellone J · Stadio']] },
    { chiave: 'pausa', nome: 'Pausa', opzioni: [['j', 'Pausa J · Stadio'], ['i', 'Pausa I · Studio']] },
    { chiave: 'fine', nome: 'Fine', opzioni: [['j', 'Fine J · Stadio'], ['i', 'Fine I · Studio']] },
  ],
  alVariante,
  statoIniziale: statoProgressi,
  alFuoco(el, x){
    J.alFuoco(el, x);
    if (x.S?.schermata !== 'menu') return;
    const v = el?.dataset.voce, box = x.tv.querySelector('.j-info'); if (!box) return;
    const d = { 'Sfida un amico': 'Sullo stesso schermo o online', 'Spogliatoio': `Il tuo personaggio · ${pers(x.S.io).nome.toUpperCase()}` }[v];
    if (d){ box.classList.remove('via'); box.querySelector('.v').textContent = v; box.querySelector('.d').textContent = d; }
  },
  alPersonaggio(S, x){ J.alPersonaggio(S, x); SCH.aggiornaRichiesta(S, x.tv); },
  // azioni nuove (sfida-modo, livello, salva) e quelle del motore che qui cambiano
  azione(k, v, w, api){
    const { S, vai, disegna, avvisa, sc } = api;
    switch (k){
      case 'modo': if (v !== 'sfida') return false; S.modo = S.sfidaModo === 'online' ? 'sfida' : 'indue'; vai('sfida'); return true;
      case 'sfida-modo': {
        S.sfidaModo = v; S.modo = v === 'online' ? 'sfida' : 'indue'; disegna();
        const vi = VISTE_SFIDA[v === 'online' ? 'online' : 'stesso'], q = inquadrature.sfida;
        sc.camera(q.camera, 900); mira(vi.off, vi.camera.look, vi.orbita, 900);
        if (q.p0) { sc.sposta(0, q.p0.x, q.p0.z, 650, q.p0.ry); sc.stato(0, q.p0.stato); }
        if (q.p1) { sc.sposta(1, q.p1.x, q.p1.z, 0, q.p1.ry); sc.stato(1, q.p1.stato); sc.mostra(1, q.p1.vis !== false); } else sc.mostra(1, false);
        return true;
      }
      case 'p2': S.p2 = 'pronto'; if (S.schermata === 'sfida'){ sc.mostra(1, true); sc.stato(1, 'saluto'); } disegna(); return true;
      case 'scegli': {
        const id = v || S.anteprima; if (libero(S, id)) return false;
        const t = traguardo(S, id); avvisa(`${pers(id).nome} si sblocca: ${t.testo} (${t.n}/${t.ob})`); return true;
      }
      case 'livello': {
        const L = LIVELLI.find(l => l.id === v) || LIVELLI[0]; S.livello = L.id;
        S.lezione = L.lezioni.find(i => i >= S.lezioniFatte) ?? L.lezioni[0]; disegna(); return true;
      }
      case 'lezione': S.lezione = +v; S.livello = (LIVELLI.find(l => l.lezioni.includes(+v)) || LIVELLI[0]).id; return false;
      case 'pers': {   // nello Spogliatoio cambia solo l'anteprima: diventa il tuo personaggio con «Salva»
        if (S.schermata !== 'spogliatoio') return false;
        const ids = PERSONAGGI.map(p => p.id); const i = ids.indexOf(S.anteprima);
        S.anteprima = v === 'prec' ? ids[(i + ids.length - 1) % ids.length] : ids[(i + 1) % ids.length];
        sc.cambia(0, S.anteprima); disegna(); return true;
      }
      case 'salva': {
        const c = SCH.contoProva(S);
        if (c.bloccato){ avvisa(`${pers(S.anteprima).nome} si sblocca: ${c.bloccato.testo} (${c.bloccato.n}/${c.bloccato.ob})`); return true; }
        if (c.speciali.length){ avvisa(`Si ottiene con un traguardo: ${c.speciali[0]}`); return true; }
        if (c.totale > S.monete){ avvisa(`Ti mancano ${c.totale - S.monete} Palline: si guadagnano giocando`); return true; }
        S.monete -= c.totale;
        for (const x of c.daComprare) S.posseduti[x.cat].push(x.id);
        S.io = S.anteprima; S.salvato = { io: S.io, cosmetici: { ...S.cosmetici } };
        avvisa(c.totale ? `Comprato e salvato: ora giochi con ${pers(S.io).nome}` : `Salvato: ora giochi con ${pers(S.io).nome}`);
        disegna(); return true;
      }
      case 'indietro': {   // uscendo dallo Spogliatoio senza salvare torna quello salvato
        if (S.schermata === 'spogliatoio' && S.salvato){ S.io = S.salvato.io; S.cosmetici = { ...S.salvato.cosmetici }; const col = COSMETICI.racchetta.find(x => x.id === S.cosmetici.racchetta)?.colore; sc.racchettaColore(0, col || '#e9e9e9'); }
        return false;
      }
      case 'vai': if (v === 'spogliatoio' && S.salvato){ S.io = S.salvato.io; S.cosmetici = { ...S.salvato.cosmetici }; } return false;
      case 'gioca-mini': avvisa(`Nel prototipo i minigiochi non partono: qui si vede il campo di ${S.minigioco === 'rush' ? 'Target Rush' : 'questo minigioco'}`); return true;
      default: return false;
    }
  },
};
export { CATEGORIE };
