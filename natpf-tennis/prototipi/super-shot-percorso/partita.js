// Partita giocabile del prototipo: tennis a tempismo. Il proprio giocatore (attore 0) corre da solo verso la palla;
// si colpisce con Spazio, Invio o il clic quando l'anello a terra si chiude. Il punteggio è quello del tennis
// (15, 30, 40, vantaggi) con la durata scelta; i colpi perfetti caricano l'Aura shot. NON è il gioco vero: serve a
// vedere l'interfaccia in partita (tabellone, messaggi, pausa, fine). Nel gioco si colpisce con il telefono.
// Modi: 'partita' (contro l'avversario) e 'lezione' (il lanciapalle manda palle da colpire: obiettivo della lezione).
import { personaggio } from './dati.js';

const Z = 11.0;                       // linea di fondo dei giocatori (me a +Z, avversario a -Z)
const FINESTRA = { perfetto: 0.10, buono: 0.22, presto: 0.40 };
const DURATA = { Lenta: 1.5, Media: 1.18, Veloce: 0.95 };
const RITORNO = { Lenta: 0.72, Media: 0.8, Veloce: 0.87 };
const PUNTI = ['0', '15', '30', '40'];
// Modo «potenza» (versione unica, scelta dell'utente del 02/12: niente Aura shot, energia e power shot in basso come in
// NATPF Simulator, stesse dinamiche). REGOLA DELL'UTENTE (02/12): le fondamenta sono quelle del gioco, niente copie né
// riscritture: soglia, tempi e stati vengono dai moduli del gioco. Barra della potenza dopo ogni colpo con la tacca della
// soglia del colpo super (SUPER.power, natpf_stroke_outcome.js; powerView di natpf_power_hud.js), visibile POWER_HUD.showS,
// il super POWER_HUD.superS; energia = 1 − stanchezza con gli stati di energyView (ENERGY: «affaticato», «stanco»).
// Qui la potenza viene dal tempismo e la stanchezza dalla corsa del prototipo: nel gioco dal telefono e da fatigueStep.
// Il nome sul super («POWER SHOT!») è la scelta dell'utente per Super Shot (nel gioco generico oggi è «Aura shot»).
import { POWER_HUD, powerView, energyView } from '../../src/natpf/natpf_power_hud.js';
import { SUPER } from '../../src/natpf/natpf_stroke_outcome.js';
export const SOGLIA_SUPER = SUPER.power, MOSTRA = { colpo: POWER_HUD.showS, super: POWER_HUD.superS };
export function vistaPotenza(potenza, sup){
  const v = powerView({ superRel: potenza/SUPER.power, super: sup, intent: {} });
  return { ...v, label: sup ? 'POWER SHOT!' : v.label };
}
export function statoEnergia(e){ return energyView(1 - e).state; }

export function creaPartita(opts){
  const { sc, S, hud, messaggio, fine } = opts;
  const colori = new Proxy({}, { get: (_, k) => (opts.colori || {})[k] });   // colori della direzione attuale, letti ogni volta
  let P = null, volo = null, raf = 0, ultimo = 0, attesa = 0, prossimo = null, pausa = false;
  const rnd = (a, b) => a + Math.random()*(b - a);
  const potenzaModo = () => opts.colpi?.() === 'potenza';
  const nomi = () => [personaggio(S.io).nome.toUpperCase(), S.modo === 'lezione' ? 'LANCIAPALLE' : personaggio(S.avversario).nome.toUpperCase()];

  function nuova(modo = 'partita', lezione = null){
    P = S.partita = { modo, lezione, punti: [0, 0], game: [0, 0], servizio: 0, aura: 0, auraPronto: false, scambio: 0, fatti: 0, palle: 0,
      stats: { perfetti: 0, kmh: 0, scambioMax: 0, colpi: 0, super: 0, punti: 0, puntiAvv: 0, energiaMin: 1, perScambio: [] }, nomi: nomi(), finita: false, testoPunti: ['0', '0'], suggerimento: '',
      potenzaModo: potenzaModo(), potenza: null, potenzaFino: 0, energia: 1, statoEnergia: 'ok' };
    sc.metti(0, 0, Z, Math.PI); sc.metti(1, 0, -Z, 0); sc.stato(0, 'pronto'); sc.stato(1, 'pronto'); sc.mostra(0, true); sc.mostra(1, modo !== 'lezione');
    sc.nascondiPartita(); volo = null; pausa = false;
    aggiornaTesti(); hud();
    attendi(0.9, servizio);
    ultimo = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }

  function aggiornaTesti(){
    const [a, b] = P.punti;
    if (a >= 3 && b >= 3){
      P.testoPunti = a === b ? ['40', '40'] : a > b ? ['V', '40'] : ['40', 'V'];
      P.stato = a === b ? 'Parità' : 'Vantaggio ' + (a > b ? P.nomi[0] : P.nomi[1]);
    } else { P.testoPunti = [PUNTI[Math.min(a, 3)], PUNTI[Math.min(b, 3)]]; P.stato = ''; }
  }

  function attendi(s, fn){ attesa = s; prossimo = fn; }

  // ---- traiettoria: da `da` a `a` passando per il rimbalzo, in `t` secondi ----
  function lancia(chi, qualita){
    const verso = chi === 0 ? -1 : 1;           // 0 tira verso l'avversario (z negativo)
    const da = chi === 0 ? sc.attore(0) : sc.attore(1);
    const start = { x: da.x + 0.5*(chi === 0 ? -1 : 1), y: 1.0, z: da.z + 0.3*verso*-1 };
    const xArrivo = rnd(-3.4, 3.4);
    const fuori = qualita === 'buono' && Math.random() < 0.06;
    const rimb = { x: fuori ? xArrivo*1.7 : xArrivo*0.9, z: verso*(fuori ? 12.8 : rnd(6.5, 10)) };
    const arrivo = { x: xArrivo, y: 1.0, z: chi === 0 ? -Z + 0.3 : Z - 0.3 };   // all'altezza del colpo dell'altro
    const aura = qualita === 'aura';
    let t = DURATA[S.velocita] || 1.18;
    if (qualita === 'perfetto') t *= 0.9;
    if (aura) t *= 0.62;
    volo = { chi, start, rimb, arrivo, t, k: 0, fuori, aura, qualitaPerfetta: qualita === 'perfetto', quota: aura ? 0.9 : rnd(2.2, 2.9), premuto: false };
    sc.palla(start.x, start.y, start.z, true, aura ? (colori.aura || '#ff7a1f') : (colori.palla || '#dff24a'));
  }

  function posizionePalla(v){
    const u1 = 0.62;
    if (v.k < u1){ const u = v.k/u1; return { x: v.start.x + (v.rimb.x - v.start.x)*u, y: v.start.y*(1 - u) + Math.sin(u*Math.PI)*v.quota, z: v.start.z + (v.rimb.z - v.start.z)*u }; }
    const u = (v.k - u1)/(1 - u1);
    return { x: v.rimb.x + (v.arrivo.x - v.rimb.x)*u, y: v.arrivo.y*u + Math.sin(u*Math.PI)*0.85, z: v.rimb.z + (v.arrivo.z - v.rimb.z)*u };
  }

  // ---- servizio ----
  function servizio(){
    P.scambio = 0;
    if (P.modo === 'lezione'){ P.palle++; lancia(1, 'buono'); sc.swing(1); return; }
    if (P.servizio === 0){ P.suggerimento = 'Servi: Spazio, Invio o clic'; hud(); attesaServizio = true; sc.palla(sc.attore(0).x + 0.45, 1.1, Z - 0.3, true); }
    else { P.suggerimento = ''; hud(); sc.swing(1); lancia(1, 'buono'); }
  }
  let attesaServizio = false;

  // ---- input del giocatore ----
  function premi(){
    if (!P || P.finita || pausa) return;
    if (attesaServizio){ attesaServizio = false; P.suggerimento = ''; sc.swing(0); colpisci('buono'); return; }
    if (!volo || volo.chi !== 1 || volo.premuto || volo.fuori) return;
    const resto = (1 - volo.k)*volo.t;          // secondi all'arrivo
    if (resto > FINESTRA.presto) return;        // troppo presto: non conta
    volo.premuto = true;
    const err = Math.abs(resto);
    if (err <= FINESTRA.perfetto) colpisci('perfetto');
    else if (err <= FINESTRA.buono) colpisci('buono');
    else { messaggio('Presto', 'errore'); volo.mancato = true; }
  }

  function colpisci(q){
    const io = sc.attore(0);
    const dir = volo && volo.arrivo.x < io.x ? -1 : 1;
    sc.swing(0, dir);
    let qual = q;
    if (P.potenzaModo){
      // potenza dal tempismo (nel gioco: forza del gesto); la stanchezza la toglie un po', come nel gioco la rende meno precisa
      const pot = Math.max(0, Math.min(1, (q === 'perfetto' ? rnd(0.76, 1.0) : rnd(0.42, 0.82)) - (P.statoEnergia === 'stanco' ? 0.12 : 0)));
      const sup = pot >= SOGLIA_SUPER && P.modo !== 'lezione';
      P.potenza = vistaPotenza(pot, sup); P.potenzaFino = performance.now() + 1000*(sup ? MOSTRA.super : MOSTRA.colpo);
      if (q === 'perfetto') P.stats.perfetti++;
      if (sup){ qual = 'aura'; P.stats.super++; sc.aura(0, colori.aura); messaggio('Power shot!', 'aura'); }
      else if (q === 'perfetto'){ messaggio('Perfetto', 'perfetto'); sc.lampo(io.x + 0.5, 1, io.z - 0.3, colori.palla || '#ffffff'); }
      P.energia = Math.max(0, P.energia - (sup ? 0.05 : 0.025));
    }
    else if (P.auraPronto && P.modo !== 'lezione'){ qual = 'aura'; P.auraPronto = false; P.aura = 0; sc.aura(0, colori.aura); messaggio('Aura shot!', 'aura'); }
    else if (q === 'perfetto'){ P.stats.perfetti++; messaggio('Perfetto', 'perfetto'); sc.lampo(io.x + 0.5, 1, io.z - 0.3, colori.palla || '#ffffff'); }
    if (!P.potenzaModo && P.modo !== 'lezione' && qual !== 'aura'){ P.aura = Math.min(100, P.aura + (q === 'perfetto' ? 34 : 12)); if (P.aura >= 100){ P.auraPronto = true; messaggio('Aura shot pronto', 'info'); } }
    const kmh = Math.round(qual === 'aura' ? rnd(150, 168) : q === 'perfetto' ? rnd(118, 136) : rnd(92, 116));
    P.stats.kmh = Math.max(P.stats.kmh, kmh); P.stats.colpi++;
    P.scambio++; P.stats.scambioMax = Math.max(P.stats.scambioMax, P.scambio);
    if (P.modo === 'lezione'){ P.fatti++; hud(); volo = null; sc.nascondiPartita(); if (P.fatti >= P.lezione.obiettivo) { attendi(0.8, () => chiudi(true)); } else attendi(0.9, servizio); return; }
    hud();
    lancia(0, qual);
  }

  // ---- punti ----
  function punto(chi, motivo){
    volo = null; sc.anello(0, 0, 1, false);
    if (P.modo === 'lezione'){ messaggio(motivo || 'Mancata', 'errore'); if (P.palle >= P.lezione.obiettivo + 5) attendi(1.0, () => chiudi(false)); else attendi(1.2, servizio); return; }
    P.punti[chi]++; P.stats[chi === 0 ? 'punti' : 'puntiAvv']++; P.stats.perScambio.push(P.scambio);
    const [a, b] = P.punti;
    const vinto = (a >= 4 || b >= 4) && Math.abs(a - b) >= 2;
    if (vinto){
      P.game[chi]++; P.punti = [0, 0]; P.servizio = 1 - P.servizio;
      const obiettivo = S.durata || 2;
      aggiornaTesti();
      if (P.game[chi] >= obiettivo){ messaggio(chi === 0 ? 'Partita!' : 'Partita persa', chi === 0 ? 'game' : 'errore'); hud(); sc.stato(chi, 'esulta'); attendi(2.0, () => chiudi(chi === 0)); return; }
      messaggio(`Game ${P.nomi[chi]}`, 'game');
    } else { aggiornaTesti(); messaggio(motivo || (chi === 0 ? 'Punto' : 'Punto per ' + P.nomi[1]), chi === 0 ? 'punto' : 'errore'); }
    hud();
    attendi(1.5, () => { sc.metti(0, 0, Z, Math.PI); sc.metti(1, 0, -Z, 0); servizio(); });
  }

  function chiudi(vinta){
    P.finita = true; cancelAnimationFrame(raf); sc.nascondiPartita();
    S.ultima = { vinta, io: S.io, avversario: S.avversario, game: P.game.slice(), stats: { ...P.stats }, modo: P.modo, lezione: P.lezione, fatti: P.fatti, nomi: P.nomi };
    fine(S.ultima);
  }

  // ---- ciclo ----
  function loop(ora){
    const dt = Math.min(0.05, (ora - ultimo)/1000); ultimo = ora;
    if (!pausa && P && !P.finita){
      if (P.potenzaModo){
        // energia: cala correndo durante lo scambio, torna tra un punto e l'altro; la barra della potenza sparisce da sola
        if (!volo) P.energia = Math.min(1, P.energia + dt*0.12);
        const st = statoEnergia(P.energia); P.stats.energiaMin = Math.min(P.stats.energiaMin, P.energia);
        const scade = P.potenza && performance.now() > P.potenzaFino;
        if (scade) P.potenza = null;
        if (st !== P.statoEnergia || scade || Math.abs((P._eMostrata ?? 1) - P.energia) > 0.04){ P.statoEnergia = st; P._eMostrata = P.energia; hud(); }
      }
      if (prossimo){ attesa -= dt; if (attesa <= 0){ const f = prossimo; prossimo = null; f(); } }
      if (attesaServizio && opts.auto?.()) premi();
      if (volo){
        volo.k = Math.min(1, volo.k + dt/volo.t);
        const p = posizionePalla(volo); sc.palla(p.x, p.y, p.z, true);
        const ricevente = volo.chi === 0 ? 1 : 0;
        const r = sc.attore(ricevente);
        // chi riceve corre verso la palla (resta indietro nell'ultimo tratto se la palla è fuori)
        if (r && !volo.fuori){ const tx = volo.arrivo.x - 0.5*(ricevente === 0 ? 1 : -1), passo = (tx - r.x)*Math.min(1, dt*4); sc.metti(ricevente, r.x + passo, r.z); if (ricevente === 0 && P.potenzaModo) P.energia = Math.max(0, P.energia - Math.abs(passo)*0.02); }
        if (ricevente === 0 && !volo.fuori){
          const resto = (1 - volo.k)*volo.t;
          if (opts.auto?.() && !volo.premuto && resto <= 0.04){ premi(); if (!volo){ raf = requestAnimationFrame(loop); return; } }   // gioco automatico per le prove (in lezione il colpo chiude il volo)
          sc.anello(volo.arrivo.x, volo.arrivo.z, 1 + resto*1.6, resto < 1.2, resto <= FINESTRA.buono ? (colori.anelloOk || '#C8F031') : (colori.anello || '#ffffff'));
        } else sc.anello(0, 0, 1, false);
        if (volo.k >= 1){
          const v = volo;
          if (v.fuori){ punto(v.chi === 0 ? 1 : 0, 'Fuori'); }
          else if (ricevente === 0){ if (!v.premuto || v.mancato) punto(1, v.mancato ? 'Presto' : 'Tardi'); }
          else {
            // l'avversario risponde o sbaglia
            const pRit = (RITORNO[S.velocita] || 0.8) - (v.aura ? 0.72 : 0) - (v.qualitaPerfetta ? 0.18 : 0);
            if (Math.random() < pRit){ sc.swing(1, v.arrivo.x > r.x ? 1 : -1); lancia(1, 'buono'); }
            else punto(0, v.aura ? (P.potenzaModo ? 'Punto Power shot' : 'Punto Aura shot') : 'Punto');
          }
        }
      }
    }
    raf = requestAnimationFrame(loop);
  }

  return {
    nuova, premi,
    pausa(v){ pausa = !!v; },
    ferma(){ cancelAnimationFrame(raf); P = null; volo = null; sc.nascondiPartita(); },
    get attiva(){ return !!P && !P.finita; },
  };
}
