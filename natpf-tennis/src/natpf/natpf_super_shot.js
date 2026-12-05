// B86 · SUPER SHOT, l'interfaccia del gioco per casa (edizione generica; richiesta e scelte dell'utente del 26/11).
// Navigazione progressiva in tre schermate, una domanda per schermata (ricerca B86 su giochi sportivi e arcade):
//   MENU             «Cosa faccio?»       un grande «Gioca» con l'ultima partita in una riga, due modi più piccoli,
//                                         le funzioni secondarie in fila (Allenamento, Minigiochi, Classifiche, Spogliatoio)
//   CHI GIOCA        «Con chi giochi?»    tu contro l'avversario nella scena vera, nastro dei personaggi, livello
//                                         sulla scheda dell'avversario
//   PRONTI A GIOCARE «Quanto dura?»      la racchetta (QR, telefono pronto, webcam) e le tre durate: scegliere la
//                                         durata fa partire, come «Sono pronto» sul telefono
// Poi il campo una volta sola (lezione la prima volta, scambi di prova, conto alla rovescia, partita): B90, durata scelta e
// «Sono pronto» sono la stessa richiesta e dopo gli scambi di prova la partita parte da sola (natpf_ui._bindStart non
// riporta a questa pagina quando Super Shot è in vista). Misure dall'area del gioco (viewport() di natpf_screen.js: la
// finestra o l'area del ledwall), come la camera e il foglio di stile (@container natpf). Le scelte passano
// dai controlli della lobby di sempre (natpf_lobby.js): una sola fonte, niente doppioni di logica. Le pagine secondarie
// (Minigiochi, Classifiche, Impostazioni, Collega) restano quelle della lobby, ridisegnate da natpf-super-shot.css.
// Solo nell'edizione generica; la fiera resta con la sua pagina dello stand (scelta dell'utente del 26/11).
import { precaricaModelli, loadMascotModel } from './natpf_mascot_models.js';
import { p2pStatusText, parolePartita } from './natpf_versus.js';   // B96.4
import { ROOM_WAIT_MS } from './natpf_lobby.js';   // B96.4
import { cueLivelliDiBase } from './natpf_timing_cue.js';   // B95.4
import { webcamPerTutti } from './natpf_edition.js';   // B95.8
import { PERSONAGGI_3D, ID_PERSONAGGI_3D, ritratto3d, getPersonaggio3d, setPersonaggio3d, listaPersonaggi3d, persone3dDisponibili, setPersonaggi3d, getAvversario3d, setAvversario3d, avversario3dDi } from './natpf_personaggi3d.js';
import { edizione, gesti3D } from './natpf_edition.js';
import { getPresa3D } from './natpf_presa3d.js';   // B98.10: presa e colpo in 3D vero nel riquadro «La tua racchetta»
import { PERSONAGGI_GENERICI, getPersonaggio, nomePersonaggio, personaggiAccesi, getAvversario, setAvversario, avversarioDi } from './natpf_personaggi_generici.js';
import { natpfPortraitSVG } from './natpf_portrait.js';
import { OPPONENT_NAME } from './natpf_who.js';
import { CATALOGO, PARTI, NOMI_PARTI, cosmeticiSalvati, mostraAnteprima, confermaCosmetici, annullaAnteprima, uguali } from './natpf_cosmetici.js';
import { rimettiVersoDiGioco } from './natpf_verso_di_gioco.js';
import { viewport } from './natpf_screen.js';
// B93 · stile «Minimal premium» (prototipo, solo con ?menu=premium nel generico): natpf_ss_premium.js, natpf_ingresso.js,
// natpf-super-shot-premium.css. Senza ?menu=premium niente di quello che segue cambia
import { stileDaIndirizzo, fasciaOraria, campoDaUsare, MARCA_CAMPO, VOCI, ICONE, POSE_PREMIUM, ANTEPRIME, movimentoConsentito, TEMPI, lentezza, facilita, interpolaPosa, posaDaCamera, posaPallina, arcoSalto } from './natpf_ss_premium.js';
import { creaIngresso } from './natpf_ingresso.js';
// B97 · «Stadio» (solo con ?menu=stadio): stemma, icone, scelta del modo di «Sfida un amico» e inquadratura del menu di J
import { creaFine3d } from './natpf_ss_fine3d.js';
import { creaVitaMenu } from './natpf_ss_vita.js';   // B98.8: personaggi del menu vivi, che guardano la telecamera
import { telefonoViaInternet } from '@natpf/tennis/lan-transport.js';   // B98.15: telefono via internet nel programma Windows
import { LIVELLI_ALLENAMENTO, drillsDelLivello } from './natpf_training.js';
import { VISIBLE_MODES as MINIGIOCHI } from './natpf_arcade.js';
import * as PR from './natpf_progressi.js';   // B97.11: sblocchi e SuperCoin (solo con lo Stadio)   // B97.10: gli stessi di natpf_events.CHALLENGES
import { markupStadio, vestiMenu, vestiFine, livelliHtml, minisHtml, schedaMiniHtml, anteprimaMini, saldoHtml, reqHtml, etichettaOggetto, premioHtml, LUCCHETTO, POSE_STADIO, NOMI_MODI as NOMI_MODI_STADIO } from './natpf_ss_stadio.js';
import { CAMPO_KEY, campiDaScegliere, salvaCampo } from './natpf_campi.js';

export const SS_PARAM = 'menu';
export const SS_CHIAVE = 'supershot.partita';

// Acceso nell'edizione generica, salvo ?menu=vecchio; nel browser comandato dalle prove automatiche (navigator.webdriver)
// solo con ?menu=nuovo, perché le prove di oggi passano dal menu della lobby (le pagine dietro sono le stesse)
export function superShotDaIndirizzo(search = '', { auto = false, ed = edizione() } = {}){
  try {
    if (ed?.id !== 'generico') return false;
    const v = String(new URLSearchParams(search || '').get(SS_PARAM) || '').toLowerCase();
    if (v === 'vecchio' || v.startsWith('campobase')) return false;
    if (!v && auto) return false;
    return true;
  } catch { return false; }
}

// ?personaggi3d=0 (o no, codice): i personaggi disegnati nel codice anche dove ci sono i 3D (prove, confronto con il web)
export const personaggi3dSpenti = (search = '') => { try { return /^(0|no|codice)$/i.test(new URLSearchParams(search || '').get('personaggi3d') || ''); } catch { return false; } };

export const MODI = Object.freeze({
  cpu: Object.freeze({ nome: 'Contro il computer', sotto: 'Tu contro l’avversario del gioco' }),
  split: Object.freeze({ nome: 'In due qui', sotto: 'Due telefoni, una TV' }),
  friend: Object.freeze({ nome: 'Sfida un amico', sotto: 'Ognuno a casa sua' }),
});
// un vocabolario solo per il livello (prima: Bambino, Ragazzo, Adulto, Esperto, Leggenda, Lenta, Media, Veloce…)
export const LIVELLI = Object.freeze([
  Object.freeze({ id: 'bambini', nome: 'Lenta', sotto: 'Palla lenta, tanto tempo per colpire' }),
  Object.freeze({ id: 'casual', nome: 'Media', sotto: 'Avversario facile, per prendere confidenza' }),
  Object.freeze({ id: 'evento', nome: 'Su misura', sotto: 'Si regola su come giochi' }),
  Object.freeze({ id: 'pro', nome: 'Esperto', sotto: 'Avversario forte e veloce' }),
  Object.freeze({ id: 'leggenda', nome: 'Leggenda', sotto: 'Il più forte che c’è' }),
]);
export const DURATE = Object.freeze([['1', '1 game'], ['3', 'Al meglio di 3'], ['5', 'Al meglio di 5']]);
// durata di base «Al meglio di 3» (scelta dell'utente del 05/12, proposta dell'audit per il lancio: a casa un game solo
// dura uno o due minuti); chi ha già giocato ritrova la durata salvata (leggiScelte)
export const SCELTE_BASE = Object.freeze({ modo: 'cpu', livello: 'evento', durata: '3' });

// memoria delle ultime scelte (solo l'aspetto del menu: modalità, livello, durata; niente del gioco)
export function leggiScelte(storage = globalThis.localStorage){
  let x = null;
  try { x = JSON.parse(storage?.getItem?.(SS_CHIAVE) || 'null'); } catch { x = null; }
  const ok = (v, l) => (l.includes(v) ? v : null);
  return {
    modo: ok(x?.modo, Object.keys(MODI)) || SCELTE_BASE.modo,
    livello: ok(x?.livello, LIVELLI.map(l => l.id)) || SCELTE_BASE.livello,
    durata: ok(String(x?.durata ?? ''), DURATE.map(d => d[0])) || SCELTE_BASE.durata,
  };
}
export function salvaScelte(s, storage = globalThis.localStorage){
  try { storage?.setItem?.(SS_CHIAVE, JSON.stringify({ modo: s.modo, livello: s.livello, durata: s.durata })); return true; } catch { return false; }
}
// B90 (D2 della verifica di Super Shot): proporzioni sotto le quali le schermate vanno in colonna, con le pose «-v» al
// centro. La stessa soglia nel foglio di stile (natpf-super-shot.css: «not (min-aspect-ratio: 21/20)» per la colonna,
// «(min-aspect-ratio: 21/20) and (max-aspect-ratio: 3/2)» per il 4:3): prima a 1:1 (Ledwall 2×2) valevano insieme le due
// regole del foglio e il pannello del menu restava a sinistra sopra il personaggio messo al centro
export const SOGLIA_VERTICALE = 21 / 20;
export const verticale = (W, H) => W / H < SOGLIA_VERTICALE;
export const nomeLivello = id => LIVELLI.find(l => l.id === id)?.nome || 'Su misura';
export const nomeDurata = id => DURATE.find(d => d[0] === String(id))?.[1] || '1 game';
// riga sotto «Gioca»: l'ultima partita, così chi torna sa cosa parte
export function riassunto(s){
  const k = MODI[s?.modo] ? s.modo : 'cpu', m = MODI[k];
  return k === 'cpu' ? `${m.nome} · ${nomeLivello(s.livello)} · ${nomeDurata(s.durata)}` : `${m.nome} · ${nomeDurata(s.durata)}`;
}
// B90 (D4): riga sotto le durate di «Pronti a giocare», cosa manca per partire. Nella sfida un amico chi invita gioca con il
// suo telefono: prima diceva «Aspetta che il tuo amico entri» anche con l'amico entrato e il telefono da collegare
// telefono: si gioca con il telefono; telefonoPronto: sensori attivi; amico: il Player 2 è entrato; amicoPronto: ha la racchetta
export function motivoPronti({ modo = 'cpu', pronta = false, telefono = true, telefonoPronto = false, amico = false, amicoPronto = true, durata = '1' } = {}){
  if (pronta) return 'Scegli quanto dura e si parte.';
  const d = nomeDurata(durata), manca = telefono && !telefonoPronto;
  if (modo === 'split') return 'Collega i due telefoni: quando sono pronti si parte con la durata scelta.';
  if (modo === 'friend'){
    if (!amico) return manca ? `Manda l'invito al tuo amico e collega il tuo telefono: poi si parte con ${d}.` : `Aspetta che il tuo amico entri: poi si parte con ${d}.`;
    if (manca) return `Il tuo amico è entrato: collega il tuo telefono e si parte con ${d}.`;
    return amicoPronto ? `Si parte con ${d}.` : `Il tuo amico sta preparando la racchetta: poi si parte con ${d}.`;
  }
  return telefono ? `Collega la racchetta: dopo «Sono pronto» sul telefono si parte con ${d}.` : 'Si parte con la durata scelta.';
}
// B96.3 (revisione UX del 29/11): i tre passi del telefono come li vede chi gioca, con lo stato vero di ciascuno (prima:
// «tocca «Collega»», un pulsante che sul telefono non c'è, e «Telefono pronto» già a sensori accesi). Funzione pura:
// { passi: [{ testo, stato: 'fatto'|'ora'|'dopo' }], riga } dagli stati del collegamento (connesso, sensori, pronto)
// B98.3: la riga dice anche che cosa non va, con parole di tutti i giorni (prima restava «In attesa del telefono…» per
// sempre): problema 'perso' | 'errore' | 'denied' | 'nomotion' | 'insecure' (stati di natpf_phone_racket), e dopo
// ATTESA_TELEFONO_MS senza telefono il consiglio giusto per come è collegato il gioco (lan: rete di casa; altrimenti internet)
export const ATTESA_TELEFONO_MS = 25000;
export const PROBLEMI_TELEFONO = Object.freeze({
  perso: 'Telefono scollegato: riapri la pagina sul telefono, si ricollega da solo.',
  errore: 'Il collegamento non è pronto su questo computer: controlla che sia connesso alla rete, poi torna indietro e riprova.',
  denied: 'Il telefono non ha dato i sensori. iPhone: ricarica la pagina e tocca «Consenti». Android: tocca il lucchetto accanto all\'indirizzo e consenti i sensori.',
  nomotion: 'Questo browser non dà i sensori. Usa Chrome su Android o Safari su iPhone e inquadra di nuovo il codice.',
  insecure: 'Il telefono ha aperto la pagina in modo non protetto e non può dare i sensori: inquadra di nuovo il codice.',
  attesaLan: 'Il telefono non si collega? Mettilo sulla stessa Wi-Fi di questo computer e inquadra di nuovo il codice.',
  attesaRete: 'Il telefono non si collega? Controlla che abbia internet e inquadra di nuovo il codice.',
});
export function problemaTelefono({ stato = '', telefono = '', connesso = false, attesaMs = 0, lan = false } = {}){
  if (PROBLEMI_TELEFONO[telefono] && telefono !== 'perso' && telefono !== 'errore') return { tipo: telefono, testo: PROBLEMI_TELEFONO[telefono] };
  if (stato === 'lost') return { tipo: 'perso', testo: PROBLEMI_TELEFONO.perso };
  if (stato === 'error') return { tipo: 'errore', testo: PROBLEMI_TELEFONO.errore };
  if (!connesso && attesaMs >= ATTESA_TELEFONO_MS) return { tipo: 'attesa', testo: lan ? PROBLEMI_TELEFONO.attesaLan : PROBLEMI_TELEFONO.attesaRete };
  return null;
}
export function passiTelefono({ connesso = false, sensori = false, pronto = false, problema = null } = {}){
  const fatto = [connesso || sensori || pronto, sensori || pronto, pronto];
  const ora = fatto.indexOf(false);
  // (B98.11: tre righe corte, richiesta dell'utente del 03/12 «testi grandi e sintetici»)
  const testi = ['Inquadra il codice con il telefono', 'Tocca «Attiva i sensori»', 'Impugnalo come una racchetta'];
  const riga = pronto ? 'Telefono pronto' : sensori ? 'Sensori attivi: la racchetta si sta preparando…' : connesso ? 'Collegato ✓ Ora tocca «Attiva i sensori»' : 'In attesa del telefono…';
  return { passi: testi.map((testo, i) => ({ testo, stato: fatto[i] ? 'fatto' : i === ora ? 'ora' : 'dopo' })), riga: !pronto && problema?.testo ? problema.testo : riga, avviso: !pronto && !!problema?.testo };
}
// B96.4: stato dell'invito per chi ospita (funzione pura): { stato: 'attesa'|'ok'|'errore', testo, riprova }. Le parole sono
// quelle di chi gioca (partita, amico), non room, host o Player 2
export function statoInvito({ url = '', dentro = false, pronto = false, nome = '', errore = null, rete = null, fallita = false } = {}){
  const chi = String(nome || '').trim() && !/^player\s*2$/i.test(String(nome).trim()) ? String(nome).trim() : 'Il tuo amico';
  if (fallita && !url && !dentro) return { stato: 'errore', testo: 'La partita non è stata creata: controlla la connessione a internet e riprova.', riprova: true };
  if (errore && !dentro) return { stato: 'errore', testo: parolePartita(p2pStatusText('host', rete, errore)), riprova: false };
  if (dentro && pronto) return { stato: 'ok', testo: `${chi} è pronto ✓`, riprova: false };
  if (dentro) return { stato: 'ok', testo: `${chi} è entrato ✓ Sta collegando il suo telefono`, riprova: false };
  if (!url) return { stato: 'attesa', testo: 'Preparo la partita…', riprova: false };
  return { stato: 'attesa', testo: 'In attesa del tuo amico: mandagli il link, lo apre sul suo computer o sulla sua TV.', riprova: false };
}
export const TESTO_COPIATO = 'Link copiato! Invialo al tuo amico per farlo entrare nella partita.';
const passiHtml = P => `<ol class="ss-passo">${P.passi.map(p => `<li class="${p.stato === 'fatto' ? 'fatto' : p.stato === 'ora' ? 'ora' : ''}"${p.stato === 'ora' ? ' aria-current="step"' : ''}>${p.testo}</li>`).join('')}</ol><p class="ss-tel-riga${P.avviso ? ' avviso' : ''}" role="status">${P.riga}</p>`;
// quale schermata del Super Shot corrisponde al passo della lobby (null: non si vede, c'è la pagina della lobby)
export function schermataDaPasso(step, interna = 'menu'){
  // (B97.9: «allenamento», la scelta del livello di Super Shot «Stadio», sopra il menu della lobby)
  // (B97.10: «minigiochi», la scelta del minigioco con l'anteprima nel campo, anche lei sopra il menu della lobby)
  if (step === 'menu') return ['spogliatoio', 'allenamento', 'minigiochi'].includes(interna) ? interna : 'menu';
  if (step === 'match') return interna === 'giocatore' ? 'giocatore' : 'pronti';
  return null;
}
export function superShotInVista(ui){
  const L = ui?.lobby;
  return !!L && !!ui.menuBackdrop?.() && (L.step === 'menu' || L.step === 'match');
}

// campione di colore di una voce dei cosmetici (solo disegno, nel pulsante)
export function campione(parte, v){
  if (!v || v.id === 'base') return 'conic-gradient(#FFF6E0 0 25%, #262626 0 50%, #FFF6E0 0 75%, #262626 0)';
  if (parte === 'racchetta') return `radial-gradient(circle at 50% 50%, ${v.corde} 0 34%, ${v.colore} 35% 62%, ${v.accento} 63% 70%, ${v.colore} 71%)`;
  if (parte === 'scarpe') return `linear-gradient(180deg, ${v.colore} 0 68%, ${v.suola} 68%)`;
  return `linear-gradient(180deg, ${v.maglia} 0 58%, ${v.rifiniture} 58% 64%, ${v.basso} 64%)`;
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ── frecce: il fuoco va al pulsante più vicino in quella direzione (come un joypad o un telecomando) ──
export function vicinoInDirezione(rects, da, dir){
  const c = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }), a = c(rects[da]);
  let best = -1, bestD = Infinity;
  rects.forEach((r, i) => {
    if (i === da) return;
    const b = c(r), dx = b.x - a.x, dy = b.y - a.y;
    const avanti = dir === 'ArrowRight' ? dx : dir === 'ArrowLeft' ? -dx : dir === 'ArrowDown' ? dy : -dy;
    const lato = dir === 'ArrowRight' || dir === 'ArrowLeft' ? Math.abs(dy) : Math.abs(dx);
    if (avanti <= 4) return;
    const d = avanti + lato * 2.2;
    if (d < bestD){ bestD = d; best = i; }
  });
  return best;
}

// B95.6: tempi della striscia premium (ms): apertura con il mouse fermo sopra, chiusura dopo l'uscita, anteprima della voce
// nella scena (la telecamera si muove solo se il mouse resta su una voce; prima 90 ms, a ogni voce sfiorata)
export const STRISCIA = Object.freeze({ apri: 250, chiudi: 350, anteprima: 400 });
// B98.1 · «Chi gioca» a due posti (revisione del 03/12/2026). Funzioni pure, provate in test/natpf-b98-posti.test.mjs.
// Parole dei due posti secondo il modo: titolo sopra il nastro ed etichetta corta sul volto dell'altro posto
export function etichettePosti(modo = 'cpu'){
  const due = modo === 'split';
  return {
    io: { nome: due ? 'Player 1' : 'Tu', corta: due ? 'P1' : 'Tu', titolo: due ? 'Player 1 · scegli il personaggio' : 'Scegli il tuo personaggio' },
    lui: { nome: due ? 'Player 2' : modo === 'friend' ? 'A distanza' : 'Avversario', corta: due ? 'P2' : 'Avv.', titolo: due ? 'Player 2 · scegli il personaggio' : 'Scegli l’avversario' },
  };
}
// il lucchetto vale per chi gioca; per il secondo giocatore dello stesso schermo sì, per l'avversario del computer no
// (contro un personaggio ancora chiuso si può sempre giocare)
export const lucchettoVale = (modo, posto) => posto === 'io' || modo === 'split';
// Un volto scelto per un posto: { io, lui } nuovi, oppure null se non si può (personaggio chiuso per quel posto, o lo
// scambio darebbe a chi gioca un personaggio chiuso). Scegliere il personaggio dell'altro posto li scambia.
export function sceltaPosto({ posto = 'io', id, io, lui, chiusoIo = () => false, chiusoLui = () => false } = {}){
  if (!id) return null;
  if (posto === 'io'){
    if (chiusoIo(id)) return null;
    if (id === lui) return chiusoLui(io) ? null : { io: id, lui: io };
    return { io: id, lui };
  }
  if (chiusoLui(id)) return null;
  if (id === io) return chiusoIo(lui) ? null : { io: lui, lui: id };
  return { io, lui: id };
}
export function avviaSuperShot(engine, { doc = globalThis.document } = {}){
  if (!doc?.body) return null;
  const ui = engine.natpfUi, L = ui?.lobby, $ = id => doc.getElementById(id);
  const p3 = persone3dDisponibili({ evento: true }) && !personaggi3dSpenti(globalThis.location?.search), gen = !p3 && personaggiAccesi();
  // B95 (audit del 29/11): con i personaggi 3D la lista in campo vale da subito (prima arrivava solo al primo disegno del
  // menu e intanto si vedevano i tennisti del codice) e i modelli si precaricano tutti, prima i due in campo
  // B98.1: l'avversario è una scelta sua. La prima volta si fissa quello di sempre, così cambiare il proprio personaggio
  // non lo sposta più
  if (p3 && !getAvversario3d()) setAvversario3d(avversario3dDi(getPersonaggio3d(), null));
  if (gen && !getAvversario()) setAvversario(avversarioDi(getPersonaggio(), null));
  if (p3){
    const P = listaPersonaggi3d(getPersonaggio3d());
    setPersonaggi3d([...P]);
    precaricaModelli([...P, ...ID_PERSONAGGI_3D], () => { engine.natpfBackdropDirty = true; });
    // i due in campo (stesse promesse del precaricamento): la copertura del primo avvio li aspetta (natpf_ui, B95.3)
    engine.natpfPrimiPersonaggi = Promise.all(P.slice(0, 2).map(k => loadMascotModel(k)));
  }
  const ed = edizione(), titolo = ed?.titolo || { forte: 'Super', leggero: 'Shot' };
  let scelte = leggiScelte(), interna = 'menu', miniScelto = null, miniMostrato = null, visto = null, posato = '', codiceAperto = false, regoleAperte = false;
  let parteCos = 'racchetta', bozza = null, schermoPrima = null;
  // B98.1 · «Chi gioca» a due posti: 'io' (chi gioca, Player 1) o 'lui' (avversario, Player 2). Il nastro cambia il posto attivo
  let posto = 'io';
  // B93 · «Minimal premium»: stile, fascia dell'ora e movimento (telecamera, pallina, ingresso) solo dove il disegno ce la fa
  const cerca = globalThis.location?.search || '';
  const stile = stileDaIndirizzo(cerca, { ed }), premium = stile === 'premium';
  // B97 · «Stadio» (docs/b97/LEGGIMI.md): per ora solo l'aspetto (natpf-ss-stadio.css: caratteri e colori di J · Stadio)
  const stadio = stile === 'stadio';
  try { if (stadio) document.documentElement.dataset.ssStile = 'stadio'; } catch {}
  // B97.11 · progressi (natpf_progressi, salvati su questo computer): solo con lo Stadio, cioè solo nell'edizione generica.
  // Al primo avvio chi aveva già scelto un personaggio o un oggetto che ora si sblocca lo tiene (niente da perdere)
  let P = null, reqId = null, premiato = null;
  // (i lucchetti valgono per gli 11 personaggi 3D del programma Windows; con i personaggi generici del browser restano
  // tutti liberi, monete e oggetti valgono lo stesso)
  if (stadio){
    let primo = false; try { primo = !globalThis.localStorage?.getItem?.(PR.PROGRESSI_KEY); } catch {}
    P = PR.leggi();
    if (primo){
      const io = p3 ? getPersonaggio3d() : null; if (io && !PR.liberoPers(P, io)) P.sbloccati.push(io);
      const c = cosmeticiSalvati(); for (const k of PARTI) if (c[k] && PR.statoOggetto(P, k, c[k]).stato !== 'tuo') P.posseduti[k].push(c[k]);
      PR.salva(P);
    }
  }
  const nomePers = id => PERSONAGGI_3D[id]?.nome || id;
  const nomiPers = () => Object.fromEntries(ID_PERSONAGGI_3D.map(id => [id, nomePers(id)]));
  let fascia = premium ? fasciaOraria(new Date(), cerca) : null;
  const ridotto = () => { try { return !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches; } catch { return false; } };
  const moto = () => premium && movimentoConsentito({ livello: engine.natpfArena?.qualita?.livello ?? null, ridotto: ridotto(), search: cerca });
  const lento = lentezza(cerca);   // ?movimento=lento: movimenti rallentati, solo per le prove e i video

  const el = doc.createElement('div');
  el.id = 'natpf-ss'; el.className = premium ? 'ss ss-premium' : stadio ? 'ss ss-stadio' : 'ss'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', ed?.nome || 'Super Shot');
  if (premium){ el.dataset.fascia = fascia; el.classList.toggle('vetro', moto()); }
  // (B98.6, Stadio: in «Pronti» i due personaggi restano in vista tra i due riquadri, con le loro targhe)
  const vistaLui = premium ? 'menu giocatore' : stadio ? 'giocatore pronti' : 'giocatore';
  const vistaIo = stadio ? 'menu giocatore pronti' : 'menu giocatore';
  // la striscia di vetro con le voci (si apre passandoci sopra o con il fuoco), il VS tra i personaggi e la pallina
  const extraPremium = !premium ? '' : `
    <div class="ssp-vs display" data-ssp-vs data-ss-vista="menu" aria-hidden="true"><span>VS</span></div>
    <nav class="ssp-striscia" data-ssp-striscia data-ss-vista="menu" aria-label="Altre attività">
      <ol class="ssp-voci">${VOCI.map((v, i) => `<li><button type="button" class="ssp-voce" data-ssp-voce="${esc(v.id)}" ${v.attr} aria-label="${esc(`${v.nome}: ${v.sotto}`)}"><span class="ssp-ico">${ICONE[v.id]}</span><span class="ssp-testo"><i>${String(i + 1).padStart(2, '0')}</i><b>${esc(v.nome)}</b><small>${esc(v.sotto)}</small></span></button></li>`).join('')}</ol>
      <div class="ssp-piede" data-ssp-piede></div>
    </nav>
    <div class="ssp-pallina" data-ssp-pallina aria-hidden="true"><i></i></div>`;
  const facce = p3
    ? ID_PERSONAGGI_3D.map(id => `<button type="button" class="ss-faccia" data-ss-pers3d="${esc(id)}" role="radio" aria-label="${esc(PERSONAGGI_3D[id].nome)}"><img src="${esc(ritratto3d(id))}" alt="" draggable="false"></button>`).join('')
    : gen ? PERSONAGGI_GENERICI.map(p => `<button type="button" class="ss-faccia" data-ss-pers="${esc(p.id)}" role="radio" aria-label="${esc(p.nome)}">${natpfPortraitSVG(p.id, { uid: `ss-${p.id}`, className: 'ss-faccia-svg' })}</button>`).join('') : '';
  el.innerHTML = `
    <div class="ss-fascia" data-ss-vista="menu spogliatoio" aria-hidden="true"></div>
    <div class="ss-velo" data-ss-vista="pronti" aria-hidden="true"></div>
    <div class="ss-fondo-basso" data-ss-vista="giocatore" aria-hidden="true"></div>
    <header class="ss-alto">
      <div class="ss-marchio display" data-ss-vista="menu"><b>${esc(titolo.forte)}</b><span>${esc(titolo.leggero)}</span></div>
      <div class="ss-titolo" data-ss-vista="giocatore pronti spogliatoio"><small data-ss-kicker></small><h1 class="display" data-ss-h1></h1></div>
      <nav class="ss-strumenti" aria-label="Strumenti">
        <ol class="ss-passi" data-ss-vista="giocatore pronti" aria-label="Passi"><li data-ss-passo="giocatore">Chi gioca</li><li data-ss-passo="pronti">Pronti</li></ol>
        <button type="button" class="ss-stato" data-ss-racchetta><i aria-hidden="true"></i><span data-ss-racchetta-testo></span></button>
        <button type="button" class="ss-tondo" data-ss-guida aria-label="Come si gioca" title="Come si gioca (H)">?</button>
        <button type="button" class="ss-tondo" data-ss-opzioni aria-label="Impostazioni" title="Impostazioni">⚙</button>
      </nav>
    </header>

    <main class="ss-menu" data-ss-vista="menu">
      <button type="button" class="ss-gioca" data-ss-gioca>${premium ? `<span class="ssp-play">${ICONE.gioca}</span>` : ''}<span class="display">Gioca</span><small data-ss-riassunto></small><span class="freccia" aria-hidden="true">›</span></button>
      <div class="ss-modi">
        <button type="button" class="ss-modo" data-ss-modo="split"><b>${esc(MODI.split.nome)}</b><small>${esc(MODI.split.sotto)}</small></button>
        <button type="button" class="ss-modo" data-ss-modo="friend"><b>${esc(MODI.friend.nome)}</b><small>${esc(MODI.friend.sotto)}</small></button>
      </div>
      <form class="ss-codice" data-ss-codice-form hidden>
        <label for="ss-codice-in">Codice ricevuto da un amico</label>
        <div><input id="ss-codice-in" maxlength="8" placeholder="AT-K3ZQ" spellcheck="false" autocapitalize="characters" autocomplete="off"><button type="submit" class="ss-pieno">Entra</button></div>
        <small class="ss-errore" data-ss-codice-errore role="alert"></small>
      </form>
      <button type="button" class="ss-link" data-ss-codice>Hai ricevuto un codice? Entra nella sfida</button>
      <nav class="ss-altro" aria-label="Altre attività">
        <button type="button" data-ss-allenamento><b>Allenamento</b><small>Impara presa e colpi</small></button>
        <button type="button" data-ss-minigiochi><b>Minigiochi</b><small>Bersagli e combo</small></button>
        <button type="button" data-ss-classifiche><b>Classifiche</b><small>I migliori di oggi</small></button>
        <button type="button" data-ss-spogliatoio><b>Spogliatoio</b><small>Racchetta e vestiti</small></button>
      </nav>
      <p class="ss-esito" data-ss-esito hidden></p>
    </main>

    <section class="ss-scelta" data-ss-vista="giocatore" aria-label="Chi gioca">
      <div class="ss-nastro-zona${facce ? '' : ' ss-nascosto'}">
        <small class="ss-posto-titolo" data-ss-posto-titolo></small>
        <div class="ss-nastro" role="radiogroup" data-ss-nastro aria-label="Il tuo personaggio">${facce}</div>
      </div>
      <div class="ss-livello" data-ss-livello>
        <small>Livello dell'avversario<span class="ss-sel-desc" data-ss-liv-desc></span></small>
        <div class="ss-sel"><button type="button" class="f" data-ss-liv="-1" aria-label="Più facile">‹</button><b class="display" data-ss-liv-nome></b><button type="button" class="f" data-ss-liv="1" aria-label="Più difficile">›</button></div>
      </div>
    </section>

    <section class="ss-pronto" data-ss-vista="pronti" aria-label="Pronti a giocare">
      <div class="ss-racchetta" data-ss-racc-pannello>
        <h2 class="display" data-ss-racc-titolo>La tua racchetta</h2>
        <div class="ss-racc-corpo" data-ss-racc-corpo></div>
      </div>
      <div class="ss-durate">
        <div data-ss-durate-scelta>
          <h2 class="display">Quanto dura la partita?</h2>
          <div class="ss-durata-lista" role="radiogroup" aria-label="Durata">${DURATE.map(([v, t]) => `<button type="button" class="ss-durata" data-ss-durata="${v}" role="radio"><b class="display">${esc(t)}</b><span data-ss-durata-azione></span></button>`).join('')}</div>
          <p class="ss-motivo" data-ss-motivo></p>
          <div class="ss-regole"><span data-ss-regole-testo></span><button type="button" class="ss-link" data-ss-regole>Cambia regole</button></div>
        </div>
        <div class="ss-regole-pannello" data-ss-regole-pannello hidden>
          <h2 class="display">Regole della partita</h2>
          <div class="ss-righe" data-ss-righe></div>
          <button type="button" class="ss-pieno" data-ss-regole-fatto>Fatto</button>
        </div>
      </div>
    </section>

    <section class="ss-spogliatoio" data-ss-vista="spogliatoio" aria-label="Spogliatoio">
      <div class="ss-parti" role="tablist" aria-label="Cosa cambi">${PARTI.map(k => `<button type="button" role="tab" data-ss-parte="${k}">${esc(NOMI_PARTI[k])}</button>`).join('')}</div>
      <p class="ss-cos-nota" data-ss-cos-nota hidden></p>
      <div class="ss-campioni" role="radiogroup" data-ss-campioni></div>
      <div class="ss-cos-azioni"><span class="ss-cos-stato" data-ss-cos-stato role="status"></span><button type="button" class="ss-secondario" data-ss-cos-annulla>Annulla</button><button type="button" class="ss-pieno" data-ss-cos-salva>Salva</button></div>
    </section>

    <button type="button" class="ss-nome io" data-ss-nome-io data-ss-posto="io" data-ss-vista="${vistaIo}"><small data-ss-chi-io></small><b class="display" data-ss-io></b></button>
    <button type="button" class="ss-nome lui" data-ss-nome-lui data-ss-posto="lui" data-ss-vista="${vistaLui}"><small data-ss-chi-lui></small><b class="display" data-ss-lui></b></button>

    <footer class="ss-basso">
      <button type="button" class="ss-indietro" data-ss-indietro data-ss-vista="giocatore pronti spogliatoio">‹ Indietro</button>
      <p class="ss-legenda" data-ss-vista="menu"><kbd>↑ ↓</kbd> scegli · <kbd>Invio</kbd> conferma · <kbd>H</kbd> come si gioca</p>
      <div class="ss-azioni">
        <button type="button" class="ss-secondario" data-ss-personalizza data-ss-vista="giocatore">Personalizza</button>
        <button type="button" class="ss-avanti display" data-ss-avanti data-ss-vista="giocatore">Avanti ›</button>
      </div>
    </footer>${extraPremium}${stadio ? markupStadio() : ''}`;
  doc.body.appendChild(el);
  const q = s => el.querySelector(s), qa = s => [...el.querySelectorAll(s)];
  // premium: il codice ricevuto da un amico sta in fondo al menu che si apre (stessi elementi, stessi gestori)
  if (stadio) vestiMenu(el);   // B97.2: grafica di J sui pulsanti di oggi
  if (premium){ const piede = q('[data-ssp-piede]'); for (const s of ['[data-ss-codice]', '[data-ss-codice-form]']){ const n = q(s); if (n && piede) piede.appendChild(n); } }
  const testo = (s, t) => { const n = q(s); if (n && n.textContent !== t) n.textContent = t; };
  const clicca = sel => { const b = doc.querySelector(sel); if (b){ b.click(); return true; } return false; };

  // ── stato letto dal gioco (una sola fonte: la lobby e l'HUD) ──
  const modo = () => (L?.mode === 'split' || L?.mode === 'friend' ? L.mode : 'cpu');
  const livello = () => { const d = engine.hud?.selectedDifficulty; return LIVELLI.some(l => l.id === d) ? d : scelte.livello; };
  const durata = () => doc.querySelector('#match-length-group .selected')?.dataset?.games || scelte.durata;
  const telefono = () => ui?.controller === 'phone' || !ui?.controller;
  const st = () => L?.state?.() || {};
  const amicoDentro = () => !!engine.roomStatus?.p2Online;
  const amicoPronto = () => !ui?.versus?.hostActive || ui.versus.canStart?.() !== false;
  function racchettaPronta(){
    const m = modo();
    if (m === 'split') return !!ui?.split?.bothReady?.();
    if (m === 'friend') return amicoDentro() && amicoPronto() && (!telefono() || !!st().phoneLinked);
    return !telefono() || !!st().phoneLinked;
  }
  // B96.3: racchetta davvero pronta (stato «pronto», o profilo semplice in arrivo da solo), non solo sensori accesi
  const telefonoPronto = () => !!st().phoneReady || !!ui?.phone?.soonReady;
  // applica alla lobby le scelte ricordate (modalità, livello, durata)
  function applica(){
    if (L?.mode !== scelte.modo && L?.setMode) L.setMode(scelte.modo);
    if (scelte.modo === 'cpu'){
      const d = scelte.livello;
      if (engine.hud?.selectedDifficulty !== d){
        if (d === 'pro' || d === 'leggenda') clicca(`[data-natpf-level="${d}"]`);
        else clicca(`#difficulty-mode-group [data-difficulty="${d}"]`);
      }
    }
    if (durata() !== scelte.durata) clicca(`#match-length-group [data-games="${scelte.durata}"]`);
  }
  const ricorda = () => salvaScelte(scelte);

  // ── navigazione interna ──
  function vai(s){
    if (['menu', 'spogliatoio', 'allenamento', 'minigiochi'].includes(s)){ interna = s; if (L?.step !== 'menu') L?.go?.('menu'); }
    else { interna = s; applica(); if (L?.step !== 'match') L?.go?.('match'); }
    if (s === 'giocatore') posto = 'io';
    regoleAperte = false; posato = ''; visto = null; sincronizza(); fuocoIniziale();
  }
  function indietro(){
    const s = schermataDaPasso(L?.step, interna);
    if (regoleAperte){ regoleAperte = false; dipingi(); return true; }
    if (s === 'pronti') vai('giocatore');
    else if (s === 'giocatore' || s === 'spogliatoio') vai(interna === 'spogliatoio' && tornaA === 'giocatore' ? 'giocatore' : 'menu');
    else if (s === 'allenamento' || s === 'minigiochi') vai('menu');
    else return false;
    return true;
  }
  let tornaA = 'menu';
  // il minigioco parte come dalla pagina della lobby; i bersagli dell'anteprima li toglie natpf_events.start (field.clear)
  function giocaMini(){ if (!miniScelto) return; interna = 'menu'; miniMostrato = null; ui?.events?.field?.clear?.(); L?.pickChallenge?.(miniScelto, { diretto: true }); }
  function fuocoIniziale(){
    const s = schermataDaPasso(L?.step, interna);
    const b = s === 'allenamento' ? q('[data-st-livello]:not([disabled])') : s === 'minigiochi' ? q('.st-mini.scelto') || q('[data-st-mini]') : s === 'menu' ? q('[data-ss-gioca]') : s === 'giocatore' ? q('[data-ss-avanti]') : s === 'pronti' ? q('.ss-durata.primaria') || q('[data-ss-durata]') : s === 'spogliatoio' ? q('.ss-campione.scelta') || q('[data-ss-parte]') : q('[data-ss-indietro]');
    try { b?.focus?.({ preventScroll: true }); } catch {}
  }
  // la durata scelta fa partire (come «Sono pronto» sul telefono): lo stesso «Gioca» della pagina; gli scambi di prova, se
  // servono, li fa natpf_ui._bindStart e poi parte la partita (B90: prima si tornava qui e ripartiva un clic da sincronizza)
  function avvia(d){
    scelte.durata = String(d); ricorda(); applica(); dipingi();
    if (!racchettaPronta()){
      // B96.3: la durata è scelta ma non si può ancora partire: il motivo lampeggia (prima il clic sembrava non fare niente)
      const mot = q('[data-ss-motivo]'); if (mot){ mot.classList.remove('avviso'); void mot.offsetWidth; mot.classList.add('avviso'); }
      return false;
    }
    if (L?.step !== 'match') L?.go?.('match');
    setTimeout(() => clicca('#btn-start-match'), 60);
    return true;
  }

  // B98.1 · i due posti di «Chi gioca»
  const postoAttivo = () => (modo() === 'friend' || !(p3 || gen) ? 'io' : posto);
  const postiScelti = () => (p3 ? { io: getPersonaggio3d(), lui: avversario3dDi(getPersonaggio3d()) } : gen ? { io: getPersonaggio(), lui: avversarioDi(getPersonaggio()) } : null);

  // ── pittura ──
  function nomi(){
    const m = modo(), versus = m !== 'cpu';
    let io, lui;
    if (p3){ const P = listaPersonaggi3d(getPersonaggio3d()); setPersonaggi3d([...P]); io = PERSONAGGI_3D[P[0]]?.nome; lui = m === 'friend' ? 'Amico' : PERSONAGGI_3D[P[1]]?.nome; }
    else if (gen){ const id = getPersonaggio(); io = nomePersonaggio(id); lui = m === 'friend' ? 'Amico' : nomePersonaggio(avversarioDi(id)); }
    else { io = ui?.events?.nickname || 'Tu'; lui = versus ? (m === 'friend' ? 'Amico' : 'Player 2') : OPPONENT_NAME; }
    testo('[data-ss-io]', io || 'Tu'); testo('[data-ss-lui]', lui || OPPONENT_NAME);
    testo('[data-ss-chi-io]', interna === 'menu' && !premium ? 'Il tuo giocatore' : versus ? 'Player 1' : 'Tu');
    testo('[data-ss-chi-lui]', m === 'cpu' ? 'Avversario' : m === 'friend' ? 'A distanza' : 'Player 2');
    return { io, lui };
  }
  let attesaDa = 0;   // B98.3: da quando «Pronti» aspetta un telefono che non arriva
  // B98.10: la dimostrazione 3D del riquadro (solo dove l'edizione la chiede e WebGL c'è; altrimenti null: resta com'era)
  let mostra3D = null;
  const tre3D = () => { if (!gesti3D() || typeof document === 'undefined') return null; const d = getPresa3D('pronti'); return d.available ? d : null; };
  function dipingiRacchetta(){
    const m = modo(), corpo = q('[data-ss-racc-corpo]'), pronta = racchettaPronta();
    // B90 (D4): nella sfida un amico chi invita con il telefono ha anche il QR del suo telefono finché non è collegato
    const telAmico = m === 'friend' && telefono() && !st().phoneLinked;
    const telPronto = telefonoPronto();
    // B98.3: che cosa non va, se qualcosa non va (stato del collegamento, sensori negati, attesa lunga senza telefono)
    const PL = ui?.phone?.state || {};
    if (st().phoneConnected || schermataDaPasso(L?.step, interna) !== 'pronti' || !telefono()) attesaDa = 0; else if (!attesaDa) attesaDa = performance.now();
    const guaio = problemaTelefono({ stato: PL.state, telefono: PL.phone, connesso: !!st().phoneConnected, attesaMs: attesaDa ? performance.now() - attesaDa : 0,
      lan: !telefonoViaInternet() && (!!ui?.phone?.lanOrigin || /[?&]lan=1(&|$)/.test(globalThis.location?.search || '')) });   // B98.15
    const P = passiTelefono({ connesso: !!st().phoneConnected, sensori: !!st().phoneLinked, pronto: telPronto, problema: guaio });
    let chiave = `${m}|${ui?.controller}|${pronta}|${st().phoneConnected}|${st().phoneLinked}|${telPronto}|${ui?.inviteUrl}|${amicoDentro()}|${guaio?.tipo || ''}|${ui?.telecamera?.chiave?.() || ''}`;
    testo('[data-ss-racc-titolo]', m === 'split' ? 'Le due racchette' : m === 'friend' ? 'Invita il tuo amico' : 'La tua racchetta');
    if (corpo && corpo.dataset.k !== chiave){
      corpo.dataset.k = chiave;
      if (m === 'split'){
        corpo.innerHTML = `<div class="ss-due">${['p1', 'p2'].map(id => `<div class="ss-uno"><b>${id === 'p1' ? 'Player 1' : 'Player 2'}</b><div class="ss-qr ss-qr-piccolo" data-ss-qr-${id}></div><span data-ss-stato-${id}></span></div>`).join('')}</div>
          <button type="button" class="ss-link" data-ss-collega>Nomi, mani e aiuto</button>`;
      } else if (m === 'friend'){
        // B96.4: invito per primo (link leggibile, Copia link, Condividi, codice, stato dell'amico); sotto, finché non è
        // collegato, il telefono di chi ospita con i suoi passi. Niente QR dell'invito: inquadrato con il telefono apriva
        // la partita dell'amico sul telefono
        const share = typeof globalThis.navigator?.share === 'function';
        corpo.innerHTML = `<div class="ss-invita">
            <input class="ss-invita-link" data-ss-link readonly value="${esc(ui?.inviteUrl || '')}" aria-label="Link della partita da mandare al tuo amico" placeholder="Preparo il link…">
            <div class="ss-invita-azioni"><button type="button" class="ss-invita-copia" data-ss-copia ${ui?.inviteUrl ? '' : 'disabled'}>Copia link</button>${share ? `<button type="button" class="ss-secondario" data-ss-condividi ${ui?.inviteUrl ? '' : 'disabled'}>Condividi</button>` : ''}</div>
            <p class="ss-invita-codice">Oppure detta il codice <b class="display" data-ss-codice-stanza>…</b></p>
            <p class="ss-invita-stato" role="status" data-ss-invito-stato></p>
            <button type="button" class="ss-link" data-ss-riprova hidden>Riprova</button>
          </div>${telAmico ? `<div class="ss-tel-amico"><b>Il tuo telefono</b><div class="ss-tel-amico-riga"><div class="ss-qr ss-qr-piccolo" data-ss-qr></div>${passiHtml(P)}</div></div>` : ''}`;
      } else if (!telefono() && ui?.telecamera?.inUso){
        // telefono come telecamera (natpf_telecamera.js): QR della pagina della telecamera, anteprima e riga di stato
        corpo.innerHTML = `${ui.telecamera.html()}<button type="button" class="ss-link" data-ss-usa-telefono>Usa il telefono come racchetta</button>`;
      } else if (!telefono()){
        corpo.innerHTML = `<p class="ss-istruzione">${ui?.controller === 'webcam' ? 'Webcam: mettiti tra 1 e 4 m, mano e avambraccio ben visibili' : 'Mouse e tastiera: Spazio colpisce, Q ed E mirano, ↑ lancia la palla'}</p><button type="button" class="ss-link" data-ss-usa-telefono>Usa il telefono</button>`;
      } else if (pronta && telPronto){
        // B98.10: con il telefono pronto, il colpo in 3D («muovilo così») accanto alla conferma
        corpo.innerHTML = `${tre3D() ? '<div class="ss-presa3d" data-ss-presa3d="forehand"><b>Muovilo così</b></div>' : ''}<p class="ss-pronto-ok"><i aria-hidden="true">✓</i> Telefono pronto</p><p class="ss-nota">Puoi partire anche dal telefono con «Sono pronto».</p><button type="button" class="ss-link" data-ss-telefono-pannello>Ricalibra o cambia telefono</button>`;
      } else {
        // B98.10: collegato il telefono il codice non serve più: al suo posto la presa in 3D (mano, dita, verso della punta)
        corpo.innerHTML = `${st().phoneConnected && tre3D() ? '<div class="ss-presa3d" data-ss-presa3d="grip"></div>' : '<div class="ss-qr" data-ss-qr></div>'}
          ${passiHtml(P)}
          ${webcamPerTutti() ? '<button type="button" class="ss-link ss-alternativa" data-ss-webcam>Non hai il telefono? Gioca con la webcam</button>' : ''}
          ${ui?.telecamera ? '<button type="button" class="ss-link ss-alternativa" data-ss-telecamera>Gioca a mano libera: telefono come telecamera</button>' : ''}`;
      }
    }
    {
      const box = q('[data-ss-presa3d]'), d = box && tre3D();
      if (d){ d.mount(box); d.play(box.dataset.ssPresa3d, { hand: ui?.hand?.hand || 'right', speed: box.dataset.ssPresa3d === 'grip' ? 1 : 'auto' }); mostra3D = d; }
      else if (mostra3D){ mostra3D.stop(); mostra3D = null; }
    }
    if (m === 'split'){
      ui?.split?.paint?.();
      for (const id of ['p1', 'p2']){ const ph = ui?.split?.phone?.(id); if (ph && !ui.split.webcam) ui.renderQr?.(q(`[data-ss-qr-${id}]`), null, null, ph); testo(`[data-ss-stato-${id}]`, ui?.split?.status?.(id)?.title || ''); }
    } else if (m === 'friend'){
      const url = ui?.inviteUrl || '', net = engine.natpfP2p || null;
      const I = statoInvito({ url, dentro: amicoDentro(), pronto: !!engine.roomStatus?.p2Ready, nome: engine.roomStatus?.guestName,
        errore: net?.error || null, rete: net?.status || null, fallita: !url && performance.now() - (L?.roomAskedAt || 0) > ROOM_WAIT_MS });
      const link = q('[data-ss-link]'); if (link && link.value !== url) link.value = url;
      testo('[data-ss-codice-stanza]', engine.roomId && engine.roomId !== 'default' ? engine.roomId : '…');
      testo('[data-ss-invito-stato]', I.testo);
      const st8 = q('[data-ss-invito-stato]'); if (st8) st8.dataset.stato = I.stato;
      const rp = q('[data-ss-riprova]'); if (rp) rp.hidden = !I.riprova;
      if (telAmico) ui?.renderQr?.(q('[data-ss-qr]'), null);
    } else if (telefono() && !(pronta && telPronto)) ui?.renderQr?.(q('[data-ss-qr]'), null);
    else if (!telefono() && ui?.telecamera?.inUso) ui.telecamera.paintInto(corpo);
    return pronta;
  }
  function dipingiRegole(){
    const righe = q('[data-ss-righe]'); if (!righe) return;
    // le righe sono quelle della pagina della lobby che il gioco supporta già: si clicca il controllo di sempre
    const leggi = (sel, attr) => doc.querySelector(`${sel}.selected, ${sel}[aria-checked="true"]`)?.getAttribute(attr) || '';
    const R = [];
    if (modo() === 'cpu') R.push({ nome: 'Formato', sel: '[data-natpf-format]', attr: 'data-natpf-format', voci: [['singles', 'Singolare'], ['doubles', 'Doppio']] });
    if (doc.querySelector('#match-court-row:not(.hidden) [data-campo]')) R.push({ nome: 'Campo', sel: '#match-court-row [data-campo]', attr: 'data-campo', voci: [...doc.querySelectorAll('#match-court-row [data-campo]')].map(b => [b.dataset.campo, b.querySelector('.court-name')?.textContent.trim() || b.dataset.campo]) });
    if (doc.querySelector('#serve-first-section:not(.hidden)')) R.push({ nome: 'Batte per primo', sel: '[data-natpf-serve]', attr: 'data-natpf-serve', voci: [['player', 'Tu'], ['opponent', 'Avversario'], ['random', 'Sorteggio']] });
    R.push({ nome: 'Visuale', sel: '#match-more [data-natpf-view]', attr: 'data-natpf-view', voci: [['third', 'Da dietro'], ['first', 'In prima persona']] });
    const html = R.map(r => { const cur = leggi(r.sel, r.attr); return `<div class="ss-riga"><span>${esc(r.nome)}</span><div class="ss-seg" role="radiogroup" aria-label="${esc(r.nome)}">${r.voci.map(([v, t]) => `<button type="button" role="radio" aria-checked="${v === cur}" class="${v === cur ? 'scelta' : ''}" data-ss-regola="${esc(r.sel)}" data-ss-regola-attr="${esc(r.attr)}" data-ss-regola-v="${esc(v)}">${esc(t)}</button>`).join('')}</div></div>`; }).join('')
      + `<div class="ss-riga"><span>Riscaldamento</span><div class="ss-seg"><button type="button" data-ss-riscalda>Riscaldati prima della partita</button></div></div>`;
    if (righe.dataset.h !== html){ righe.dataset.h = html; righe.innerHTML = html; }
    const sommario = R.map(r => r.voci.find(v => v[0] === leggi(r.sel, r.attr))?.[1]).filter(Boolean).join(' · ');
    testo('[data-ss-regole-testo]', sommario);
  }
  function dipingi(){
    const s = schermataDaPasso(L?.step, interna);
    el.dataset.schermo = s || '';
    if (P){ const sd = q('[data-st-saldo]'), h = saldoHtml(P.monete, PR.MONETA); if (sd && sd.dataset.h !== h){ sd.dataset.h = h; sd.innerHTML = h; sd.setAttribute('aria-label', `${P.monete} ${PR.MONETA}`); } }
    for (const n of qa('[data-ss-vista]')) n.hidden = !n.dataset.ssVista.split(' ').includes(s);
    const m = modo(), { io, lui } = nomi();
    // barra in alto
    const pronta = racchettaPronta();
    const stato = m === 'split' ? (pronta ? 'Due telefoni pronti' : 'Telefoni da collegare') : !telefono() ? (ui?.controller === 'webcam' ? (ui?.telecamera?.inUso ? 'Telefono come telecamera' : 'Webcam') : 'Mouse e tastiera') : st().phoneLinked ? 'Telefono pronto' : st().phoneConnected ? 'Telefono collegato' : 'Telefono da collegare';
    testo('[data-ss-racchetta-testo]', stato);
    const okR = m === 'split' ? pronta : !telefono() || !!st().phoneLinked;
    q('[data-ss-racchetta]')?.classList.toggle('ok', okR);
    // B86: telefono collegato ma non ancora «Sono pronto»: pallino giallo, non rosso (rosso solo «da collegare»)
    q('[data-ss-racchetta]')?.classList.toggle('mezzo', !okR && m !== 'split' && telefono() && !!st().phoneConnected);
    for (const li of qa('[data-ss-passo]')) li.classList.toggle('on', li.dataset.ssPasso === s);
    // (B97.4 «Stadio»: «In due qui» e «Sfida un amico» si chiamano Sfida un amico · Stesso schermo / · Online)
    const nomeModo = (stadio && NOMI_MODI_STADIO[m]) || (MODI[m] || MODI.cpu).nome;
    if (s === 'giocatore'){ testo('[data-ss-kicker]', nomeModo.toUpperCase()); testo('[data-ss-h1]', 'Chi gioca?'); }
    if (s === 'pronti'){ testo('[data-ss-kicker]', kickerPronti({ modo: stadio && NOMI_MODI_STADIO[m] ? nomeModo.split(' · ')[1] : nomeModo, io, lui, corto: stadio })); testo('[data-ss-h1]', 'Pronti a giocare'); }
    if (s === 'spogliatoio'){ testo('[data-ss-kicker]', 'IL TUO GIOCATORE'); testo('[data-ss-h1]', 'Spogliatoio'); }
    if (s === 'allenamento'){
      testo('[data-ss-kicker]', 'ALLENAMENTO'); testo('[data-ss-h1]', 'Scegli il livello');
      const box = q('[data-st-livelli]'), html = livelliHtml(LIVELLI_ALLENAMENTO.map(l => ({ ...l, voci: drillsDelLivello(l.id, ui?.controller).map(d => d.label) })));
      if (box && box.dataset.h !== html){ const f = doc.activeElement?.dataset?.stLivello; box.dataset.h = html; box.innerHTML = html; if (f) q(`[data-st-livello="${f}"]`)?.focus(); }
    }
    if (s === 'minigiochi'){
      testo('[data-ss-kicker]', 'MINIGIOCHI'); testo('[data-ss-h1]', 'Scegli il gioco');
      if (!MINIGIOCHI.some(c => c.id === miniScelto)) miniScelto = (MINIGIOCHI.find(c => c.id === L?.challenge) || MINIGIOCHI[0])?.id;
      const c = MINIGIOCHI.find(x => x.id === miniScelto);
      const box = q('[data-st-minis]'), html = minisHtml(MINIGIOCHI, miniScelto);
      if (box && box.dataset.h !== html){ const f = doc.activeElement?.dataset?.stMini; box.dataset.h = html; box.innerHTML = html; if (f) q(`[data-st-mini="${f}"]`)?.focus(); }
      const sch = q('[data-st-mini-scheda]'), hs = schedaMiniHtml(c, ui?.events?.record?.(miniScelto));
      if (sch && sch.dataset.h !== hs){ sch.dataset.h = hs; sch.innerHTML = hs; }
      if (miniMostrato !== miniScelto){ miniMostrato = miniScelto; anteprimaMini(ui?.events?.field, miniScelto); engine.natpfBackdropDirty = true; }
    } else if (miniMostrato){ miniMostrato = null; ui?.events?.field?.clear?.(); engine.natpfBackdropDirty = true; }
    // menu
    testo('[data-ss-riassunto]', riassunto({ modo: 'cpu', livello: scelte.livello, durata: scelte.durata }));
    q('[data-ss-codice-form]').hidden = !codiceAperto; q('[data-ss-codice]').hidden = codiceAperto;
    const esito = $('lobby-menu-result'), esitoQ = q('[data-ss-esito]');
    if (esitoQ){ const t = esito && !esito.classList.contains('hidden') ? esito.textContent.trim() : ''; esitoQ.hidden = !t; if (t && esitoQ.textContent !== t) esitoQ.textContent = t; }
    // chi gioca
    // B98.1: due posti. Il nastro segna il personaggio del posto attivo (✓) e, con un'etichetta, quello dell'altro posto
    const dueP = postiScelti(), attivo = postoAttivo(), mioId = dueP?.[attivo], altroId = dueP?.[attivo === 'io' ? 'lui' : 'io'];
    const segna = (b, id) => { const on = id === mioId, alt = !!dueP && m !== 'friend' && id === altroId; b.classList.toggle('scelta', on); b.setAttribute('aria-checked', String(on)); b.classList.toggle('altro', alt); if (alt) b.dataset.ssTag = etichettePosti(m)[attivo === 'io' ? 'lui' : 'io'].corta; else delete b.dataset.ssTag; };
    if (p3) for (const b of qa('[data-ss-pers3d]')) segna(b, b.dataset.ssPers3d);
    el.dataset.posto = attivo;
    for (const k of ['io', 'lui']){ const n = q(`[data-ss-nome-${k}]`); if (n){ const scegli = s === 'giocatore' && !!dueP && !(k === 'lui' && m === 'friend'); n.classList.toggle('attivo', scegli && attivo === k); n.classList.toggle('fisso', !scegli); n.tabIndex = scegli ? 0 : -1; n.setAttribute('aria-pressed', String(scegli && attivo === k)); } }
    testo('[data-ss-posto-titolo]', etichettePosti(m)[attivo].titolo);
    q('[data-ss-nastro]')?.setAttribute('aria-label', etichettePosti(m)[attivo].titolo);
    // B97.11: personaggi chiusi col lucchetto (si guardano, non si scelgono) e il requisito di quello guardato
    if (P){
      for (const b of qa('[data-ss-pers3d]')){
        const id = b.dataset.ssPers3d, chiuso = lucchettoVale(m, attivo) && !PR.liberoPers(P, id);
        if (b.classList.contains('st-chiuso') !== chiuso){ b.classList.toggle('st-chiuso', chiuso); b.querySelector('.st-lucch')?.remove(); if (chiuso) b.insertAdjacentHTML('beforeend', LUCCHETTO); }
        b.setAttribute('aria-label', chiuso ? `${nomePers(id)} · ${PR.traguardoPers(P, id)?.riga || 'da sbloccare'}` : nomePers(id));
      }
      const rq = q('[data-st-req]'), h = s === 'giocatore' && reqId ? reqHtml(PR.traguardoPers(P, reqId), nomePers(reqId)) : '';
      if (rq && rq.dataset.h !== h){ rq.dataset.h = h; rq.innerHTML = h; }
    }
    if (gen) for (const b of qa('[data-ss-pers]')) segna(b, b.dataset.ssPers);
    const lv = LIVELLI.find(l => l.id === livello()) || LIVELLI[2];
    q('[data-ss-livello]').hidden = m !== 'cpu';
    testo('[data-ss-liv-nome]', lv.nome); testo('[data-ss-liv-desc]', lv.sotto ? ` · ${lv.sotto}` : '');
    q('[data-ss-liv="-1"]').disabled = LIVELLI.indexOf(lv) <= 0; q('[data-ss-liv="1"]').disabled = LIVELLI.indexOf(lv) >= LIVELLI.length - 1;
    // pronti
    if (s === 'pronti'){
      dipingiRacchetta();
      const d = durata();
      for (const b of qa('[data-ss-durata]')){
        const on = b.dataset.ssDurata === d; b.classList.toggle('primaria', on); b.setAttribute('aria-checked', String(on));
        b.setAttribute('aria-disabled', String(!pronta)); b.querySelector('[data-ss-durata-azione]').textContent = pronta ? 'Gioca ›' : on ? 'Scelta ✓' : 'Scegli';
      }
      testo('[data-ss-motivo]', motivoPronti({ modo: m, pronta, telefono: telefono(), telefonoPronto: !!st().phoneLinked, amico: amicoDentro(), amicoPronto: amicoPronto(), durata: d }));
      q('[data-ss-durate-scelta]').hidden = regoleAperte; q('[data-ss-regole-pannello]').hidden = !regoleAperte;
      dipingiRegole();
    }
    if (s === 'spogliatoio') dipingiSpogliatoio();
    // uscendo dallo Spogliatoio senza salvare l'anteprima si annulla (il personaggio torna com'era)
    if (schermoPrima === 'spogliatoio' && s !== 'spogliatoio' && bozza){ const cambiato = !uguali(bozza, cosmeticiSalvati()); bozza = null; annullaAnteprima(); engine.natpfBackdropDirty = true; if (cambiato) ui?.toast?.('Modifiche non salvate: annullate'); }
    schermoPrima = s;
    // nomi nella scena, sotto i personaggi
    posizionaNomi(s);
  }
  // B97.11: quanto costa la bozza dello Spogliatoio (oggetti non ancora tuoi), se c'è un oggetto speciale e quanto manca
  function contoBozza(){
    const c = { totale: 0, speciale: '', mancano: 0 }; if (!P || !bozza) return c;
    for (const k of PARTI){ const o = PR.statoOggetto(P, k, bozza[k]); if (o.stato === 'compra') c.totale += o.prezzo; else if (o.stato === 'speciale') c.speciale ||= o.riga; }
    c.mancano = Math.max(0, c.totale - P.monete); return c;
  }
  // ── Spogliatoio: racchetta, scarpe, abbigliamento con l'anteprima sul personaggio; Salva o Annulla ──
  function dipingiSpogliatoio(){
    if (!bozza) bozza = { ...cosmeticiSalvati() };
    const solo3d = !!engine.player?.natpfPersona3d;   // personaggi 3D: già vestiti, si cambia la racchetta
    if (solo3d && parteCos !== 'racchetta') parteCos = 'racchetta';
    for (const b of qa('[data-ss-parte]')){
      const k = b.dataset.ssParte, on = k === parteCos, off = solo3d && k !== 'racchetta';
      b.classList.toggle('scelta', on); b.setAttribute('aria-selected', String(on)); b.disabled = off;
    }
    const nota = q('[data-ss-cos-nota]');
    nota.hidden = !solo3d; if (solo3d) testo('[data-ss-cos-nota]', 'Questo personaggio ha già i suoi vestiti: qui cambi la racchetta.');
    const box = q('[data-ss-campioni]'), k = `${parteCos}|${bozza[parteCos]}`;
    if (box.dataset.k !== k){
      box.dataset.k = k; box.setAttribute('aria-label', NOMI_PARTI[parteCos]);
      // (B97.11: prezzo in SuperCoin o lucchetto degli oggetti non ancora tuoi; si provano lo stesso sul personaggio)
      box.innerHTML = CATALOGO[parteCos].map(v => { const on = v.id === bozza[parteCos], o = P ? PR.statoOggetto(P, parteCos, v.id) : null; return `<button type="button" role="radio" aria-checked="${on}" class="ss-campione${on ? ' scelta' : ''}${o && o.stato !== 'tuo' ? ' st-da-avere' : ''}" data-ss-cos="${esc(v.id)}"><i style="background:${campione(parteCos, v)}" aria-hidden="true"></i><span>${esc(v.nome)}</span>${etichettaOggetto(o)}</button>`; }).join('');
    }
    const salvato = uguali(bozza, cosmeticiSalvati());
    // B97.11: con gli oggetti da comprare «Salva» diventa «Compra e salva · N»; un oggetto speciale o le SuperCoin che
    // mancano lo spengono, e la riga dice perché
    const conto = contoBozza();
    const statoTesto = salvato ? 'Salvato ✓' : conto.speciale ? `Si sblocca con un traguardo: ${conto.speciale}` : conto.mancano ? `Ti mancano ${conto.mancano} ${PR.MONETA}` : conto.totale ? `In prova · costa ${conto.totale} ${PR.MONETA}` : 'Anteprima: non ancora salvata';
    testo('[data-ss-cos-stato]', statoTesto);
    q('[data-ss-cos-stato]').classList.toggle('ok', salvato);
    q('[data-ss-cos-stato]').classList.toggle('no', !salvato && !!(conto.speciale || conto.mancano));
    const sv = q('[data-ss-cos-salva]'), svT = conto.totale && !salvato ? `Compra e salva · ${conto.totale}` : 'Salva';
    if (sv.textContent !== svT) sv.textContent = svT;
    sv.disabled = salvato || !!conto.speciale || !!conto.mancano; q('[data-ss-cos-annulla]').disabled = salvato;
  }
  // le etichette dei nomi seguono i personaggi in scena (proiezione dei piedi sullo schermo)
  function posizionaNomi(s){
    // (B90, D1: misure dell'area del gioco, non della finestra: in un'area di ledwall i nomi uscivano dall'area)
    const cam = engine.camera, A = viewport(), W = A.w || 1, H = A.h || 1;
    // menu: sotto i piedi; chi gioca: appoggiati sopra il nastro dei personaggi (targhette, come nella scelta dei
    // lottatori), alla x del personaggio
    const sopra = s === 'giocatore', nastro = sopra ? q('.ss-scelta')?.getBoundingClientRect?.() : null;
    const metti = (sel, a) => {
      const n = q(sel); if (!n || !a?.root || !cam) return;
      const v = a.root.position.clone ? a.root.position.clone() : null; if (!v) return;
      v.y = 0; v.project(cam);
      const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
      n.classList.toggle('sopra', sopra);
      const lato = Math.min(W - 70, Math.max(70, x));
      // (il riquadro del nastro è nelle coordinate della finestra; le etichette in quelle dell'area: si toglie il suo angolo)
      n.style.left = `${Math.round(lato)}px`; n.style.top = `${Math.round(sopra && nastro?.top ? nastro.top - (A.y || 0) - 4 : Math.min(H * 0.86, y + 8))}px`;
    };
    // premium, menu: targhette sopra la testa dei due personaggi (TU · nome, AVVERSARIO · nome) e il VS tra loro
    if (premium && s === 'menu'){
      cam?.updateMatrixWorld?.();
      const proietta = (a, y) => { const v = a?.root?.position?.clone?.(); if (!v) return null; v.y = y; v.project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; };
      const testa = (sel, a) => { const n = q(sel), p = proietta(a, 2.08); if (!n || !p) return; n.classList.add('sopra'); n.style.left = `${Math.round(Math.min(W - 70, Math.max(70, p.x)))}px`; n.style.top = `${Math.round(Math.max(H * 0.14, p.y))}px`; };
      testa('[data-ss-nome-io]', engine.player); testa('[data-ss-nome-lui]', engine.opponent);
      const a = proietta(engine.player, 1.2), b = proietta(engine.opponent, 1.2), vs = q('[data-ssp-vs]');
      if (a && b && vs){ vs.style.left = `${Math.round((a.x + b.x) / 2)}px`; vs.style.top = `${Math.round((a.y + b.y) / 2)}px`; }
      return;
    }
    const due = s === 'giocatore' || (stadio && s === 'pronti');
    if (s === 'menu' || due) metti('[data-ss-nome-io]', engine.player);
    if (due) metti('[data-ss-nome-lui]', engine.opponent);
  }

  // ── la scena: i personaggi in posa e la camera, secondo la schermata e le proporzioni dello schermo ──
  function posa(s){
    // (B90, D1: proporzioni dell'area del gioco, quelle della camera; prima la finestra: in un'area 1:1 di una finestra 16:9
    // la posa larga con la camera quadrata tagliava il personaggio)
    const E = engine, A = viewport(), W = A.w || 16, H = A.h || 9, vert = verticale(W, H);
    const k = `${s}|${vert}|${Math.round(W / H * 20)}`; if (posato === k) return; posato = k;
    const metti = (a, p, ry) => { if (!a?.root) return; a.pos?.set(p[0], p[1], p[2]); a.root.position.set(p[0], p[1], p[2]); a.root.rotation.y = ry; a.swingTimer = 0; if (a.racketKinematics) a.racketKinematics.swingActive = false; };
    const P = premium ? posaPremium(s, vert) : (stadio && (POSE_STADIO[vert ? `${s}-v` : s] || POSE_STADIO[s])) || POSE[vert ? `${s}-v` : s] || POSE[s] || POSE.menu;
    metti(E.player, P.io, P.ryIo); metti(E.opponent, P.lui, P.ryLui);
    if (E.ball){ E.ball.inPlay = false; E.ball.pos?.set(0, -5, 0); }
    // premium: i personaggi restano dove sono e la telecamera scorre fino all'inquadratura della schermata
    // (anche il disegno della palla e la sua ombra sotto il campo: il menu non fa avanzare il gioco, che li sposterebbe, e con
    // l'inquadratura larga la palla si vedeva ferma in aria accanto al logo)
    // B97.2 «Stadio»: come il premium, niente palla ferma in aria né effetti rimasti nel menu (la camera resta quella del motore)
    if (stadio){ E.ball?.mesh?.position?.set(0, -5, 0); E.ballShadowBlob?.position?.set?.(0, -5, 0); pulisciEffetti(); }
    if (premium){ E.ball?.mesh?.position?.set(0, -5, 0); E.ballShadowBlob?.position?.set?.(0, -5, 0); pulisciEffetti(); anteprimaId = null; el.classList.remove('anteprima'); vaiCamera(P, TEMPI.camera * lento); return; }
    const c = E.camera; if (c){ c.position.set(...P.camera); c.lookAt(...P.guarda); c.fov = P.fov; c.updateProjectionMatrix(); }
    if (E.natpfAura){ E.natpfAura.ferma = null; }
    E.natpfBackdropDirty = true;
  }

  // ── B93 · premium: telecamera che scorre, anteprima delle voci, pallina che salta, luce dell'ora ──
  const posaPremium = (s, vert = verticale(viewport().w || 16, viewport().h || 9)) => POSE_PREMIUM[vert ? `${s}-v` : s] || POSE_PREMIUM[s] || POSE_PREMIUM.menu;
  // subito: dopo un ridimensionamento (il motore rimette la sua inquadratura) si torna a quella del menu di colpo, senza volo
  let guardaOra = [0, 1, 6.2], corsa = 0, subito = false;
  function mettiCamera(c, Q){ c.position.set(...Q.camera); c.lookAt(...Q.guarda); c.fov = Q.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); guardaOra = [...Q.guarda]; }
  // un movimento alla volta: quello nuovo parte da dove è arrivato il precedente. Senza movimento: inquadratura di colpo
  function vaiCamera(P, ms){
    const c = engine.camera; if (!c) return;
    const mio = ++corsa, A = posaDaCamera(c, guardaOra);
    if (engine.natpfAura) engine.natpfAura.ferma = null;
    const fine = () => { engine.natpfBackdropDirty = true; posizionaNomi(schermataDaPasso(L?.step, interna)); pallina(); };
    if (subito || !moto() || !A || !globalThis.requestAnimationFrame){ subito = false; mettiCamera(c, P); fine(); return; }
    const t0 = globalThis.performance?.now?.() ?? Date.now();
    const passo = now => {
      if (mio !== corsa || !visto) return;            // un altro movimento è partito, o il menu non si vede più
      const t = Math.min(1, (now - t0) / ms);
      mettiCamera(c, interpolaPosa(A, P, facilita(t))); fine();
      if (t < 1) globalThis.requestAnimationFrame(passo);
    };
    globalThis.requestAnimationFrame(passo);
  }
  // anteprima nella scena passando su una voce del menu che si apre (null: si torna all'inquadratura del menu)
  let anteprimaId = null, anteprimaTimer = 0;
  function anteprima(id){
    if (!premium || !moto() || schermataDaPasso(L?.step, interna) !== 'menu') return;
    clearTimeout(anteprimaTimer);
    anteprimaTimer = setTimeout(() => {
      const nuovo = ANTEPRIME[id] ? id : null;
      if (nuovo === anteprimaId) return;
      anteprimaId = nuovo; el.classList.toggle('anteprima', !!nuovo);
      vaiCamera(nuovo ? ANTEPRIME[nuovo] : posaPremium('menu'), TEMPI.anteprima * lento);
    }, STRISCIA.anteprima);
  }
  // pallina che salta sulla voce a fuoco (o su quella sotto il mouse)
  let pallinaSu = null, pallinaQui = null, sottoMouse = null;
  function bersaglio(){
    const a = doc.activeElement, ok = b => b && el.contains(b) && b.tagName === 'BUTTON' && b.offsetParent !== null && !b.closest('[hidden]');
    return ok(sottoMouse) ? sottoMouse : ok(a) ? a : null;
  }
  function pallina(){
    if (!premium) return;
    const p = q('[data-ssp-pallina]'), b = visto ? bersaglio() : null;
    if (!p) return;
    p.classList.toggle('on', !!b);
    if (!b) return;
    const d = p.offsetWidth || 20, base = el.getBoundingClientRect(), r = b.getBoundingClientRect();
    const dove = posaPallina({ left: r.left - base.left, top: r.top - base.top, width: r.width, height: r.height }, d);
    if (!dove) return;
    if (pallinaSu === b && pallinaQui && Math.hypot(dove.x - pallinaQui.x, dove.y - pallinaQui.y) < 2) return;
    const tr = k => `translate(${(k.x - d / 2).toFixed(1)}px, ${(k.y - d / 2).toFixed(1)}px) scale(${k.sx}, ${k.sy})`;
    const salto = pallinaSu !== b && pallinaQui && moto() && p.animate;
    if (salto){
      const kf = arcoSalto(pallinaQui, dove, d);
      p.animate(kf.map(k => ({ transform: tr(k), offset: k.offset })), { duration: TEMPI.salto * lento, easing: 'cubic-bezier(0.3, 0.7, 0.4, 1)' });
    }
    p.style.transform = tr({ ...dove, sx: 1, sy: 1 });
    pallinaSu = b; pallinaQui = dove;
  }
  // premium: le stelline e i lampi dei colpi restano fermi nella scena dietro il menu (il menu non fa avanzare il gioco): con
  // l'inquadratura larga si vedevano a mezz'aria. Entrando nel menu si spengono (al primo colpo il gioco li riaccende)
  function pulisciEffetti(){
    for (const s of engine.starParticles || []){ s.active = false; if (s.mesh) s.mesh.visible = false; }
    // stelline e gocce delle emozioni dei personaggi (player_facial_fx.js: festa dopo un punto, sudore)
    for (const s of [...(engine.facialFX?.emoteParticles || []), ...(engine.facialFX?.sweatDrops || [])]){ s.active = false; if (s.mesh) s.mesh.visible = false; }
    // B98.6: e la scia della racchetta. update(30) da solo aggiungeva un campione nella posa nuova del menu: restava un nastro
    // traslucido dalla posizione di gioco a quella del menu (visto in «Chi gioca», «Pronti», Spogliatoio, Allenamento)
    try { engine.swingVfx?.update?.(30); engine.swingVfx?.clearAllTrails?.(); } catch {}
    // anche l'aura (fiammelle e scintille della card, anello a terra) messa in posa ferma da un menu di prima
    const S = engine.natpfAura;
    if (S){ S.ferma = null; for (const k of Object.keys(S.t || {})) delete S.t[k]; for (const fx of Object.values(S.fx || {})) if (fx?.group) fx.group.visible = false; for (const a of Object.values(S.anello || {})) if (a) a.visible = false; }
    engine.natpfBackdropDirty = true;
  }
  // effetti accesi a menu già aperto (per esempio cambiando comando): si spengono al controllo dopo (ogni 250 ms), e solo
  // allora si ridisegna (un disegno costa: niente ridisegni quando non c'è niente da spegnere)
  const effettiAccesi = () => [...(engine.starParticles || []), ...(engine.facialFX?.emoteParticles || []), ...(engine.facialFX?.sweatDrops || [])].some(s => s.active || s.mesh?.visible)
    || Object.values(engine.natpfAura?.fx || {}).some(fx => fx?.group?.visible) || Object.values(engine.natpfAura?.anello || {}).some(a => a?.visible);
  // la luce dell'ora: colori del vetro e, finché chi gioca non ne ha scelto uno, il campo (terra rossa di giorno, cemento la sera)
  function applicaOra(){
    if (!premium) return;
    el.dataset.fascia = fascia;
    let salvato = null, marca = null;
    try { salvato = globalThis.localStorage?.getItem(CAMPO_KEY) ?? null; marca = globalThis.localStorage?.getItem(MARCA_CAMPO) ?? null; } catch {}
    const c = campoDaUsare({ fascia, salvato, marca, lista: campiDaScegliere(ed) });
    if (!c) return;
    salvaCampo(c, { ed }); try { globalThis.localStorage?.setItem(MARCA_CAMPO, '1'); } catch {}
    if (engine.natpfArena?.ambiente !== c && engine.natpfArena?.cambiaAmbiente?.(c)) engine.natpfBackdropDirty = true;
    L?.paint?.();
  }
  let oraTimer = 0;
  if (premium){
    applicaOra();
    // ogni minuto: se cambia la fascia (le 7, le 18) e si è nel menu, cambiano luce e campo
    oraTimer = setInterval(() => { const f = fasciaOraria(new Date(), cerca); if (f !== fascia && visto){ fascia = f; applicaOra(); } }, 60000);
    // ingresso in campo senza stacchi: il motore lo chiama uscendo dal menu e nei primi fotogrammi del gioco
    const ing = creaIngresso({ durata: TEMPI.ingresso * lento, facilita });
    // (il menu esce di vista proprio ora: le schermate si tolgono subito, senza aspettare il controllo ogni 250 ms, se no
    // coprivano il volo della telecamera; il controllo dopo arriva alla stessa conclusione)
    engine.natpfIngresso = { parti: (c, now) => { el.classList.add('ss-via'); return moto() ? ing.parti(c, now) : false; }, applica: (c, now) => ing.applica(c, now), get attivo(){ return ing.attivo; } };
  }

  // ── sincronizzazione con il passo della lobby (si vede solo con il menu della lobby o la sua pagina «Partita») ──
  function sincronizza(){
    const v = superShotInVista(ui);
    // si entra dal passo «match» per una strada della lobby (scambi di prova finiti, Nuovo giocatore, rivincita con
    // altre scelte): la schermata è «Pronti a giocare»
    if (v && L?.step === 'match' && interna === 'menu') interna = 'pronti';
    if (v && L?.step === 'menu' && (interna === 'giocatore' || interna === 'pronti')) interna = 'menu';
    if (v !== visto){
      visto = v; el.classList.toggle('ss-via', !v); $('title-modal')?.classList.toggle('ss-coperto', v);
      // uscendo dal menu i personaggi tornano nel verso di gioco (la posa li gira verso la camera)
      if (v){ posato = ''; setTimeout(fuocoIniziale, 30); if (premium) pulisciEffetti(); } else rimettiVersoDiGioco(engine);
    }
    // B98.8 (Stadio): l'attesa del motore e lo sguardo verso la telecamera mentre il menu è in vista
    if (vita){ if (v) vita.avvia({ moto: movimentoConsentito({ livello: engine.natpfArena?.qualita?.livello ?? null, ridotto: ridotto(), search: cerca }) }); else vita.ferma(); }
    if (!v) return;
    dipingi(); posa(schermataDaPasso(L?.step, interna));
    const foglio = doc.querySelector('.natpf-sheet-backdrop:not(.hidden)');
    if (!foglio && !el.contains(doc.activeElement) && !/INPUT|TEXTAREA|SELECT/.test(doc.activeElement?.tagName || '')) fuocoIniziale();
    el.dataset.codice = codiceAperto ? '1' : '';
    if (premium){ q('[data-ssp-striscia]')?.classList.toggle('aperta', codiceAperto); el.classList.toggle('vetro', moto()); pallina(); if (effettiAccesi()) pulisciEffetti(); }
  }
  const vita = stadio ? creaVitaMenu(engine) : null;
  const timer = setInterval(sincronizza, 250);

  // B97.10: con le frecce (telecomando, tastiera) il minigioco col fuoco è quello scelto: scheda e campo cambiano subito
  el.addEventListener('focusin', e => { const pf = P && e.target.closest?.('[data-ss-pers3d]'); if (pf){ const r = PR.liberoPers(P, pf.dataset.ssPers3d) ? null : pf.dataset.ssPers3d; if (r !== reqId){ reqId = r; dipingi(); } } });
  el.addEventListener('focusin', e => { const mn = stadio && e.target.closest?.('[data-st-mini]'); if (mn && miniScelto !== mn.dataset.stMini){ miniScelto = mn.dataset.stMini; dipingi(); } });
  // ── clic ──
  el.addEventListener('click', e => {
    const t = e.target, on = s => t.closest?.(s);
    if (on('[data-ss-gioca]')){ scelte.modo = 'cpu'; ricorda(); vai('giocatore'); return; }
    const md = on('[data-ss-modo]'); if (md){ scelte.modo = md.dataset.ssModo; ricorda(); vai('giocatore'); return; }
    if (on('[data-ss-codice]')){ codiceAperto = true; dipingi(); setTimeout(() => q('#ss-codice-in')?.focus(), 30); return; }
    // B97.9 «Stadio»: prima la scelta del livello (Base, Medio, Avanzato), poi l'allenamento di sempre con quegli esercizi
    if (on('[data-ss-allenamento]')){ if (stadio){ vai('allenamento'); return; } L?.startPractice?.(); return; }
    const lvA = on('[data-st-livello]'); if (lvA){ if (!lvA.disabled){ interna = 'menu'; L?.startPractice?.(drillsDelLivello(lvA.dataset.stLivello, ui?.controller)); } return; }
    // B97.10 «Stadio»: la scelta del minigioco con l'anteprima nel campo, poi il percorso di sempre (pickChallenge: nome,
    // racchetta, collega, in campo); senza Stadio la pagina dei minigiochi della lobby
    if (on('[data-ss-minigiochi]')){ if (stadio){ vai('minigiochi'); return; } L?.go?.('challenges'); return; }
    const mn = on('[data-st-mini]'); if (mn){ if (miniScelto === mn.dataset.stMini && e.detail === 0) giocaMini(); else { miniScelto = mn.dataset.stMini; dipingi(); } return; }
    if (on('[data-st-mini-gioca]')){ giocaMini(); return; }
    if (on('[data-ss-classifiche]')){ L?.go?.('ranking'); return; }
    if (on('[data-ss-spogliatoio]')){ tornaA = 'menu'; vai('spogliatoio'); return; }
    if (on('[data-ss-personalizza]')){ tornaA = 'giocatore'; interna = 'spogliatoio'; L?.go?.('menu'); posato = ''; sincronizza(); return; }
    if (on('[data-ss-guida]')){ clicca('#lobby-help'); return; }
    if (on('[data-ss-opzioni]')){ L?.go?.('options'); return; }
    // pillola del telefono: da collegare → «Pronti a giocare» (lì c'è il QR); già lì, o telefono pronto → foglio del telefono
    // (B90, D4: nella sfida un amico portava sempre a «Pronti», dove si era già, e non succedeva niente)
    if (on('[data-ss-racchetta]')){ if (modo() === 'split') L?.go?.('connect'); else if (telefono() && !st().phoneLinked && schermataDaPasso(L?.step, interna) !== 'pronti') vai('pronti'); else ui?.openPhone?.(); return; }
    if (on('[data-ss-indietro]')){ indietro(); return; }
    if (on('[data-ss-avanti]')){ vai('pronti'); return; }
    const pn = on('[data-ss-posto]'); if (pn && !pn.classList.contains('fisso')){ posto = pn.dataset.ssPosto; reqId = null; dipingi(); return; }
    const p = on('[data-ss-pers3d]') || on('[data-ss-pers]');
    if (p){
      // B98.1: il volto va al posto attivo. Chi sceglie il personaggio dell'altro posto li scambia (in campo sempre due diversi)
      const id = p.dataset.ssPers3d || p.dataset.ssPers, m = modo(), k = postoAttivo(), due = postiScelti(), chiuso = x => !!P && p3 && !PR.liberoPers(P, x);
      const mossa = sceltaPosto({ posto: k, id, io: due.io, lui: due.lui, chiusoIo: chiuso, chiusoLui: lucchettoVale(m, 'lui') ? chiuso : () => false });
      if (!mossa){ reqId = p3 ? id : null; dipingi(); return; }
      reqId = null;
      if (p3){ if (mossa.lui !== due.lui) setAvversario3d(mossa.lui); if (mossa.io !== due.io) setPersonaggio3d(mossa.io); posato = ''; }
      else { if (mossa.lui !== due.lui) setAvversario(mossa.lui); if (mossa.io !== due.io) L?.setPersonaggio?.(mossa.io); else L?.aggiornaPersonaggi?.(); }
      dipingi(); return;
    }
    const lv = on('[data-ss-liv]'); if (lv){ const i = LIVELLI.findIndex(l => l.id === livello()) + Number(lv.dataset.ssLiv); const n = LIVELLI[Math.max(0, Math.min(LIVELLI.length - 1, i))]; scelte.livello = n.id; ricorda(); applica(); dipingi(); return; }
    const d = on('[data-ss-durata]'); if (d){ avvia(d.dataset.ssDurata); return; }
    if (on('[data-ss-regole]')){ regoleAperte = true; dipingi(); setTimeout(() => q('[data-ss-righe] button')?.focus(), 30); return; }
    if (on('[data-ss-regole-fatto]')){ regoleAperte = false; dipingi(); fuocoIniziale(); return; }
    const r = on('[data-ss-regola]'); if (r){ const sel = r.dataset.ssRegola, v = r.dataset.ssRegolaV, a = r.dataset.ssRegolaAttr; if (sel.includes('data-natpf-view')) L?.ui?.engine?.setViewMode?.(v);
      // premium: chi sceglie un campo lo tiene (il campo non segue più l'ora)
      if (premium && a === 'data-campo') try { globalThis.localStorage?.removeItem(MARCA_CAMPO); } catch {} clicca(`${sel.replace(/\[[^\]]*\]$/, '')}[${a}="${v}"]`); delete q('[data-ss-righe]').dataset.h; dipingi(); return; }
    if (on('[data-ss-riscalda]')){ L?.warmupFirst?.(); return; }
    if (on('[data-ss-collega]')){ L?.go?.('connect'); return; }
    if (on('[data-ss-webcam]')){ ui?.selectController?.('webcam', { open: false }); L?.go?.('connect'); return; }
    // telefono come telecamera (natpf_telecamera.js): «Gioca a mano libera» e la scelta della sorgente nel pannello
    if (on('[data-ss-telecamera]')){ ui?.telecamera?.usaTelefono?.(); delete q('[data-ss-racc-corpo]').dataset.k; dipingi(); return; }
    const tc = on('[data-natpf-tc]'); if (tc){ ui?.telecamera?.scegli?.(tc.dataset.natpfTc); delete q('[data-ss-racc-corpo]').dataset.k; dipingi(); return; }
    if (on('[data-ss-usa-telefono]')){ ui?.selectController?.('phone', { open: false }); delete q('[data-ss-racc-corpo]').dataset.k; dipingi(); return; }
    if (on('[data-ss-telefono-pannello]')){ ui?.openPhone?.(); return; }
    const pc = on('[data-ss-parte]'); if (pc && !pc.disabled){ parteCos = pc.dataset.ssParte; dipingi(); return; }
    const cs = on('[data-ss-cos]'); if (cs){ bozza = { ...(bozza || cosmeticiSalvati()), [parteCos]: cs.dataset.ssCos }; mostraAnteprima(bozza); engine.natpfBackdropDirty = true; dipingi(); return; }
    if (on('[data-ss-cos-salva]')){ if (bozza){ if (P){ const cb = contoBozza(); if (cb.speciale || cb.mancano) return; for (const k of PARTI) PR.compra(P, k, bozza[k]); PR.salva(P); delete q('[data-ss-campioni]').dataset.k; } const ok = confermaCosmetici(bozza); ui?.toast?.(ok ? 'Salvato' : 'Non riesco a salvare: le scelte valgono fino alla chiusura'); bozza = { ...cosmeticiSalvati() }; engine.natpfBackdropDirty = true; dipingi(); } return; }
    if (on('[data-ss-cos-annulla]')){ bozza = { ...annullaAnteprima() }; engine.natpfBackdropDirty = true; dipingi(); return; }
    // B96.4: Copia link con conferma (se gli appunti non si possono usare, il link resta selezionato da copiare a mano)
    const cp = on('[data-ss-copia]');
    if (cp){
      const u = ui?.inviteUrl; if (!u) return;
      const fatto = () => { ui?.toast?.(TESTO_COPIATO); cp.textContent = 'Copiato ✓'; setTimeout(() => { cp.textContent = 'Copia link'; }, 2500); };
      const aMano = () => { const f = q('[data-ss-link]'); try { f?.focus(); f?.select(); } catch {} ui?.toast?.('Il link è selezionato: copialo con Ctrl+C (o tieni premuto e scegli Copia)'); };
      try { const p = globalThis.navigator?.clipboard?.writeText?.(u); p ? p.then(fatto, aMano) : aMano(); } catch { aMano(); }
      return;
    }
    if (on('[data-ss-condividi]')){
      const u = ui?.inviteUrl;
      if (u) globalThis.navigator?.share?.({ title: `${edizione()?.nome || 'Super Shot'} · Sfida a tennis`, text: `Ti sfido a ${edizione()?.nome || 'Super Shot'}! Apri il link sul computer o sulla smart TV: il telefono ti servirà come racchetta.`, url: u })?.catch?.(() => {});
      return;
    }
    if (on('[data-ss-riprova]')){ if (L) L.roomAskedAt = performance.now(); engine.createMultiplayerRoom?.(); dipingi(); return; }
    if (on('[data-ss-link]')){ try { q('[data-ss-link]')?.select(); } catch {} return; }
  });
  // codice d'invito: lo stesso modulo della lobby (che controlla il codice e apre la pagina del Player 2)
  q('[data-ss-codice-form]').addEventListener('submit', e => {
    e.preventDefault();
    const v = q('#ss-codice-in').value, inp = $('join-code'), form = $('join-form');
    if (!inp || !form){ testo('[data-ss-codice-errore]', 'Codice non disponibile in questa versione'); return; }
    inp.value = v; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    setTimeout(() => { const w = $('join-warn'); testo('[data-ss-codice-errore]', w && !w.classList.contains('hidden') ? w.textContent : ''); }, 80);
  });
  // premium: anteprima nella scena passando sulle voci (mouse o fuoco), la pallina segue il mouse e il fuoco
  if (premium){
    const striscia = q('[data-ssp-striscia]');
    // B95.6 (29/11, «troppa sensibilità del cursore»): la striscia si apre solo se il mouse resta sopra STRISCIA.apri ms e si
    // chiude STRISCIA.chiudi ms dopo che è uscito (prima: si apriva e chiudeva a ogni passaggio, con :hover)
    let sopraTimer = 0;
    const sopra = on => { clearTimeout(sopraTimer); sopraTimer = setTimeout(() => striscia.classList.toggle('sopra', on), on ? STRISCIA.apri : STRISCIA.chiudi); };
    striscia?.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') sopra(true); });
    striscia?.addEventListener('pointerleave', () => { sopra(false); if (!striscia.contains(doc.activeElement)) anteprima(null); });
    striscia?.addEventListener('pointerdown', () => { clearTimeout(sopraTimer); striscia.classList.add('sopra'); });
    striscia?.addEventListener('pointerover', e => { const v = e.target.closest?.('[data-ssp-voce]'); if (v && striscia.classList.contains('sopra')) anteprima(v.dataset.sspVoce); });
    el.addEventListener('focusin', e => { const v = e.target.closest?.('[data-ssp-voce]'); anteprima(v ? v.dataset.sspVoce : null); pallina(); setTimeout(pallina, 440); });
    el.addEventListener('pointerover', e => { const b = e.target.closest?.('button'); if (b && b !== sottoMouse){ sottoMouse = b; pallina(); setTimeout(pallina, 440); } });
    el.addEventListener('pointerout', e => { if (sottoMouse && !el.contains(e.relatedTarget)){ sottoMouse = null; pallina(); } });
    striscia?.addEventListener('transitionend', () => pallina());
  }
  q('.ss-nastro')?.addEventListener('wheel', e => { const n = e.currentTarget; if (Math.abs(e.deltaY) > Math.abs(e.deltaX)){ n.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  globalThis.addEventListener?.('resize', () => { posato = ''; subito = true; });
  // fine partita: «Rivincita» (o «Gioca ancora») già a fuoco, Invio o OK del telecomando la premono; Menu resta a sinistra
  const aFineMatch = () => setTimeout(() => { const b = $('btn-play-again'), m = $('victory-modal'); if (b && m && !m.classList.contains('hidden') && !b.classList.contains('hidden')) try { b.focus({ preventScroll: true }); } catch {} }, 600);
  globalThis.addEventListener?.('natpf:victory', aFineMatch);
  // B97.7 «Stadio»: la fine partita di J sugli stessi numeri (subito, prima che la schermata si veda); «Cambia personaggio»
  // torna al menu con il pulsante Menu del gioco e apre «Chi gioca» con il modo di prima
  // B97.11: premio della partita (una volta per partita), sotto i numeri della fine
  const premioPartita = w => {
    if (!P || !w?.stats?.cols?.length) return '';
    if (premiato?.w !== w){
      const v = w.stats, a = v.cols[0].sum || {}, m = v.mode === 'split' || v.mode === 'friend' ? v.mode : 'cpu';
      const r = PR.registra(P, 'partita', { modo: m, vinta: m === 'split' ? !!a.won : !!w.won, perfetti: a.timing?.perfetto | 0, aure: a.superOk | 0, livello: livello(), durata: durata() });
      PR.salva(P); premiato = { w, r };
    }
    return premioHtml(premiato.r, { saldo: P.monete, nomi: nomiPers(), moneta: PR.MONETA });
  };
  // minigiochi e allenamento: il premio nella pagina del risultato o in un avviso (stessi conti)
  const premioAttivita = (tipo, u) => {
    if (!P) return null;
    const r = PR.registra(P, tipo, u); PR.salva(P); dipingi();
    const nuovi = r.nuovi.map(nomePers).join(', ');
    if (tipo === 'minigioco'){ const b = $('result-badges'); b?.insertAdjacentHTML('beforeend', `<span class="rb rb-coin">+${r.monete} ${PR.MONETA}</span>${nuovi ? `<span class="rb rb-nuovo">Hai sbloccato ${esc(nuovi)}</span>` : ''}`); }
    else if (r.monete || nuovi) ui?.toast?.([r.monete ? `+${r.monete} ${PR.MONETA}` : '', nuovi ? `Hai sbloccato ${nuovi}!` : ''].filter(Boolean).join(' · '));
    return r;
  };
  const aMinigioco = e => premioAttivita('minigioco', { medal: e?.detail?.medal || null });
  const aAllenamento = e => { const ids = e?.detail?.ids || [], L = LIVELLI_ALLENAMENTO.find(l => l.ids.length === ids.length && l.ids.every(i => ids.includes(i))); premioAttivita('allenamento', { completed: !!e?.detail?.completed, livello: L?.id || null }); };
  if (P){ globalThis.addEventListener?.('natpf:minigioco-finito', aMinigioco); globalThis.addEventListener?.('natpf:allenamento-finito', aAllenamento); }
  const fineStadio = () => {
    const w = engine.hud?.lastVictory;
    vestiFine($('victory-modal'), w, w?.stats, { durata: Number(durata()) || 0, premio: premioPartita(w), cambia: () => { $('btn-return-title')?.click(); setTimeout(() => vai('giocatore'), 60); } });
    // B97.8: il personaggio in campo esulta o accusa la sconfitta con le mosse del gioco (nello stesso schermo dal lato del P1)
    try { engine.natpfFineScena?.ferma?.(); engine.natpfFineScena = creaFine3d(engine, { vinta: w?.stats?.mode === 'split' ? !!w.stats.cols?.[0]?.sum?.won : !!w?.won, area: viewport }); } catch {}
  };
  if (stadio) globalThis.addEventListener?.('natpf:victory', fineStadio);

  // ── tasti (li chiede la lobby prima dei suoi: natpf_lobby._key) ──
  function chiave(e){
    if (!visto) return false;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){ if (e.code === 'Escape'){ codiceAperto = false; dipingi(); fuocoIniziale(); return true; } return false; }
    // B97.2 «Stadio»: con la scelta «Stesso schermo / Online» aperta le frecce restano lì dentro ed Esc la chiude
    // (B98: e la conferma di «Esci»: Esc vale «Resta»)
    const sceltaSt = stadio ? [q('[data-st-sfida]'), q('[data-st-esci]')].find(d => d && !d.hidden) : null;
    if (sceltaSt){
      if (e.code === 'Escape' || e.code === 'Backspace'){ if (!e.repeat) sceltaSt.querySelector('[data-st-sfida-chiudi], [data-st-esci-no]')?.click(); return true; }
      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.code)){
        const bott = [...sceltaSt.querySelectorAll('button')], i = bott.indexOf(doc.activeElement);
        if (i < 0){ bott[0]?.focus(); return true; }
        const j = vicinoInDirezione(bott.map(b => b.getBoundingClientRect()), i, e.code); if (j >= 0) bott[j].focus();
        return true;
      }
    }
    if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.code)){
      const bott = qa('button, input').filter(b => !b.disabled && b.offsetParent !== null && !b.closest('[hidden]'));
      if (!bott.length) return true;
      const i = bott.indexOf(doc.activeElement);
      if (i < 0){ fuocoIniziale(); return true; }
      const j = vicinoInDirezione(bott.map(b => b.getBoundingClientRect()), i, e.code);
      if (j >= 0) bott[j].focus();
      return true;
    }
    // premium: Esc nel menu che si apre lo chiude e torna su «Gioca»
    if (premium && e.code === 'Escape' && q('[data-ssp-striscia]')?.contains(doc.activeElement)){ try { q('[data-ss-gioca]')?.focus({ preventScroll: true }); } catch {} return true; }
    if (e.code === 'Escape' || e.code === 'Backspace'){ if (!e.repeat) indietro(); return true; }
    if (e.code === 'Enter'){
      if (bottoneAFuoco()){ if (!e.repeat) doc.activeElement.click(); return true; }   // il pulsante a fuoco
      const s = schermataDaPasso(L?.step, interna);
      if (s === 'menu'){ scelte.modo = 'cpu'; ricorda(); vai('giocatore'); } else if (s === 'giocatore') vai('pronti'); else if (s === 'pronti') avvia(durata());
      return true;
    }
    return false;
  }
  const bottoneAFuoco = () => !!doc.activeElement && el.contains(doc.activeElement) && doc.activeElement.tagName === 'BUTTON';

  const chiudi = () => { vita?.ferma(); clearInterval(timer); clearInterval(oraTimer); corsa++; if (premium) engine.natpfIngresso = null; globalThis.removeEventListener?.('natpf:victory', aFineMatch); globalThis.removeEventListener?.('natpf:victory', fineStadio); globalThis.removeEventListener?.('natpf:minigioco-finito', aMinigioco); globalThis.removeEventListener?.('natpf:allenamento-finito', aAllenamento); el.remove(); $('title-modal')?.classList.remove('ss-coperto'); engine.natpfSuperShot = null; if (ui) ui.superShot = null; engine.natpfBackdropDirty = true; };
  const api = { el, chiave, sincronizza, vai, avvia, indietro, chiudi, inVista: () => !!visto, schermata: () => schermataDaPasso(L?.step, interna), scelte: () => ({ ...scelte }),
    premium, fascia: () => fascia, movimento: () => moto(), anteprima: id => anteprima(id) };
  engine.natpfSuperShot = api; if (ui) ui.superShot = api;
  doc.documentElement.classList.add('con-super-shot');
  testiSenzaFiera(doc);
  sincronizza();
  return api;
}

// B95.4 (audit del 29/11): testi delle pagine della lobby che parlano della fiera, riscritti per Super Shot (il resto lo
// nasconde natpf-super-shot.css sotto html.con-super-shot: area Ledwall, «Nuovo giocatore», Diagnostica nella pausa)
export function testiSenzaFiera(doc = globalThis.document){
  const pausa = doc?.getElementById?.('natpf-pause-btn');
  if (pausa) pausa.title = 'Pausa (Esc)';
  const cue = doc?.querySelector?.('[data-natpf-cue="auto"]');
  if (cue) cue.title = `Acceso con ${cueLivelliDiBase()}, spento con gli altri livelli`;
}

// Pose e camere per schermata (metri; camera ferma). I personaggi stanno a destra della fascia del menu.
// B98.6 · riga sopra «Pronti a giocare». Con lo Stadio i nomi dei due stanno già sulle targhe dei personaggi in scena: resta
// il modo («Contro il computer»), che entra sempre nel riquadro (prima «… · FULMINE CONTRO …» veniva tagliato)
export const kickerPronti = ({ modo = '', io = '', lui = '', corto = false } = {}) => (corto ? String(modo) : `${modo} · ${io} contro ${lui}`).toUpperCase();

export const POSE = Object.freeze({
  menu: Object.freeze({ io: [1.25, 0, 6.3], lui: [40, 0, 6.0], ryIo: -0.18, ryLui: 0, camera: [-0.55, 1.45, 11.0], guarda: [-0.15, 1.05, 6.2], fov: 30 }),
  'menu-v': Object.freeze({ io: [0, 0, 6.3], lui: [40, 0, 6.0], ryIo: 0, ryLui: 0, camera: [0, 1.6, 14.4], guarda: [0, -0.25, 6.3], fov: 38 }),
  giocatore: Object.freeze({ io: [0.15, 0, 6.3], lui: [1.55, 0, 6.05], ryIo: 0.12, ryLui: -0.22, camera: [-0.05, 1.5, 11.6], guarda: [0.55, 1.2, 6.2], fov: 30 }),
  'giocatore-v': Object.freeze({ io: [-0.5, 0, 6.3], lui: [0.55, 0, 6.05], ryIo: 0.12, ryLui: -0.22, camera: [0, 1.5, 13.2], guarda: [0, 0.45, 6.2], fov: 38 }),
  pronti: Object.freeze({ io: [1.05, 0, 6.2], lui: [2.35, 0, 6.0], ryIo: 0.18, ryLui: -0.22, camera: [0.6, 1.55, 11.6], guarda: [0.85, 1.12, 6.1], fov: 31 }),
  spogliatoio: Object.freeze({ io: [1.35, 0, 7.6], lui: [40, 0, 6.0], ryIo: -0.3, ryLui: 0, camera: [-0.4, 1.2, 12.8], guarda: [0.3, 0.98, 7.6], fov: 30 }),
  'spogliatoio-v': Object.freeze({ io: [0, 0, 7.6], lui: [40, 0, 6.0], ryIo: 0, ryLui: 0, camera: [0, 1.5, 13.6], guarda: [0, 0.35, 7.6], fov: 38 }),
});
