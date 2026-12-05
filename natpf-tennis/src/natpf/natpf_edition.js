// B79 · Edizione del gioco: IL punto solo che dice che cosa sta girando (docs/b79/piano-separazione.md).
// Decisione dell'utente del 23/11/2026: un codice, due modalità. DI BASE il gioco è il generico «Tennis Simulator»
// (personaggi Classici, nessun marchio di evento, funzioni dello stand nascoste); un evento è un PACCHETTO che si
// accende: nome e marchio, riga dei partner, personaggi e mascotte, grafiche dell'arena, trailer, funzioni dello stand.
// I pacchetti sono dati (edizioni/*.js); il primo è la fiera di Torino (edizioni/torino-2026.js), con cui il gioco è
// identico a quello pubblicato fino alla 2026-11-22.1.
//
// Quale edizione gira (in ordine):
//   1. l'indirizzo: ?edizione=torino-2026 oppure ?edizione=generico, per quella pagina (non si salva);
//   2. la costruzione: NATPF_EDIZIONE=torino-2026 (vite.config.ts la scrive qui come __NATPF_EDIZIONE__ e la applica a
//      index.html, scripts/edizione-plugin.mjs); nelle prove con Node la stessa variabile d'ambiente
//      (test/register.mjs la mette a torino-2026: le prove di sempre girano «in fiera»);
//   3. altrimenti il generico.
// Un nome sconosciuto vale come se non ci fosse (mai un errore a schermo per un indirizzo scritto male).
// Chi legge: edizione() dà il pacchetto; standAcceso(), sceltaPersonaggi(), mascotteAccese(), graficheArena(),
// ambienteArena(), trailerEvento() le domande di tutti i giorni. Qui niente three.js né DOM all'import: lo usano anche le funzioni pure.
import GENERICO from './edizioni/generico.js';
import TORINO_2026 from './edizioni/torino-2026.js';

export const EDIZIONE_BASE = 'generico';
export const EDIZIONE_PARAM = 'edizione';
export const EDIZIONI = Object.freeze({ [GENERICO.id]: GENERICO, [TORINO_2026.id]: TORINO_2026 });
export const edizioneNota = id => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(EDIZIONI, id) ? id : null);

// edizione scritta nell'indirizzo (null se manca o non è una di quelle note)
export function edizioneDaIndirizzo(search = ''){
  try { return edizioneNota(String(new URLSearchParams(search || '').get(EDIZIONE_PARAM) || '').toLowerCase()); } catch { return null; }
}
// edizione della costruzione: la costante scritta da vite, o la variabile d'ambiente nelle prove con Node
export function edizioneCostruita(){
  /* global __NATPF_EDIZIONE__ */
  try { if (typeof __NATPF_EDIZIONE__ === 'string') return edizioneNota(__NATPF_EDIZIONE__); } catch {}
  try { return edizioneNota(globalThis.process?.env?.NATPF_EDIZIONE); } catch { return null; }
}
// Funzione pura: indirizzo, poi costruzione, poi il generico
export function scegliEdizione({ search = '', costruita = null } = {}){
  return edizioneDaIndirizzo(search) || edizioneNota(costruita) || EDIZIONE_BASE;
}

// Edizione in uso: letta una volta sola (poi è una variabile)
let attuale = null;
export function edizione(){
  return attuale || (attuale = EDIZIONI[scegliEdizione({ search: globalThis.location?.search || '', costruita: edizioneCostruita() })]);
}
// Per le prove: forza un'edizione (null: si rilegge da indirizzo e costruzione alla prossima domanda)
export function impostaEdizione(id){ attuale = id == null ? null : EDIZIONI[edizioneNota(id) || EDIZIONE_BASE]; return attuale; }

export const standAcceso = () => edizione().stand === true;
export const sceltaPersonaggi = () => edizione().personaggi?.scelta === true;
export const mascotteAccese = () => edizione().personaggi?.mascotte === true;
export const persone3dAccese = () => edizione().personaggi?.persone3d === true;   // B85.8
// B95: mentre il modello 3D di un personaggio arriva non si mostra il tennista del codice (solo dove il pacchetto lo chiede)
export const attesa3dNascosta = () => edizione().personaggi?.attesa3d === 'nascosto';
// B95.8: la webcam si offre a chi gioca (scelte, link, guida)? Nel generico no (la funzione resta)
export const webcamPerTutti = () => edizione().controlli?.webcam !== false;
// B98.2 (revisione del 03/12/2026: «il gioco deve recuperare le informazioni dal gioco principale», «niente menu della
// lingua sul telefono»): lingua del gioco principale, che il telefono segue ('it' | 'en'); null = ogni telefono sceglie la
// sua, come in fiera (B72). Oggi i menu di Super Shot sono solo in italiano: la lingua è quella del pacchetto, e
// ?lingua=en nell'indirizzo la cambia per le prove (testi della partita e pagina del telefono)
export function linguaGioco(search = globalThis.location?.search || '', ed = edizione()){
  const base = ed?.lingua === 'it' || ed?.lingua === 'en' ? ed.lingua : null;
  if (!base) return null;
  try { const v = String(new URLSearchParams(search || '').get('lingua') || '').toLowerCase(); if (v === 'it' || v === 'en') return v; } catch {}
  return base;
}
// B98.2: il telefono chiede il nome di chi gioca prima di «Sono pronto»? Nel generico no (il gioco sa già chi gioca)
export const telefonoChiedeNome = (ed = edizione()) => ed?.telefono?.chiedeNome !== false;
// B98.4: contro il computer «Gioca ancora» rigioca subito (anche dal telefono)? In fiera no: prima il livello (B47)
export const rivincitaDiretta = (ed = edizione()) => ed?.finePartita?.rivincitaDiretta === true;
// B98.5: voci delle Opzioni con il valore fisso nell'edizione (e quindi nascoste). null = si scelgono, come in fiera
export const puntatoreFisso = (ed = edizione()) => (ed?.opzioni?.puntatore === 'normale' || ed?.opzioni?.puntatore === 'grande' ? ed.opzioni.puntatore : null);
export const movimentiVideoFissi = (ed = edizione()) => (typeof ed?.opzioni?.movimentiVideo === 'boolean' ? ed.opzioni.movimentiVideo : null);
// B98.10: presa e gesti del telefono in 3D vero (natpf_presa3d.js). Fiera: false, resta il disegno di prima
// B98.11: guida, schede dei gesti e lezioni asciutte (una riga grande per scheda)? Nel generico sì, nella fiera i testi di sempre
export const guidaAsciutta = (ed = edizione()) => ed?.guida?.asciutta === true;
// la presa detta con parole semplici, dove il gioco la ricorda in una riga (calibrazione). Sta qui e non con i gesti
// perché natpf_cal_view.js si importa anche dalle prove del sito, senza l'alias @natpf/tennis
export const PRESA_SEMPLICE = Object.freeze({ short: 'Come un manico, punta in avanti', still: 'Fermo, come un manico: misuro i sensori' });
export const gesti3D = (ed = edizione()) => ed?.dimostrazioni?.treD === true;
// B96.2: schermo intero automatico al primo input? Nel generico no (solo con un comando esplicito)
export const schermoInteroAutomatico = () => edizione().schermo?.interoAutomatico !== false;
export const graficheArena = () => edizione().arena?.grafiche === true;
// B82.2 · riga «Rimbalzo realistico» nelle Opzioni: solo dove il pacchetto la accende (il generico); la fiera no
export const sceltaRimbalzo = (ed = edizione()) => ed.fisica?.sceltaRimbalzo === true;
// B86 · «Aura shot» (pacchetto: colpi.auraShot; il generico sì, la fiera no): il colpo super a schermo si chiama così e solo
// lui accende l'aura in campo (natpf_aura_campo.js). Le scritte qui, una volta sola (chi le mostra sceglie con auraShot())
export const auraShot = (ed = edizione()) => ed.colpi?.auraShot === true;
// Audit per il lancio (05/12, docs/audit-lancio/rilievi/dati-natpf.md rilievo 7) · colpo super relativo (pacchetto:
// colpi.superRelativo; la fiera non lo dice): il «gesto fortissimo» è rispetto al proprio colpo abituale di chi gioca, questo
// numero di volte (natpf_stroke_outcome.createSuperRel), non la soglia uguale per tutti (SUPER.power). 0 o assente: la soglia di
// sempre. Le prove lo forzano con impostaGioco({ superRelativo })
export const superRelativo = (ed = edizione()) => { const f = giocoForzatoVal('superRelativo'), v = f != null ? f : ed?.colpi?.superRelativo; return Number.isFinite(v) && v > 1 ? v : 0; };
// Audit per il lancio (05/12, rilievo 8) · servizio con gli assi (pacchetto: servizio.assi; la fiera non lo dice): un servizio a
// tempo e pieno contro la CPU a volte non lo prende nessuno (natpf_skill.serveAce), quello dopo il punto più alto perde fino al 22%
// della velocità e cade al centro (natpf_stroke_outcome.serveOutcome). Le prove lo forzano con impostaGioco({ assi })
export const serviziAssi = (ed = edizione()) => { const f = giocoForzatoVal('assi'); return f != null ? f > 0 : ed?.servizio?.assi === true; };
// Audit per il lancio (05/12, rilievo 5) · «Su misura» a casa (pacchetto: livelli.ricordaSuMisura e suMisuraFinoALeggenda; la
// fiera non li dice): il livello adattivo si ricorda da una visita all'altra (natpf_evento, localStorage «supershot.suMisura»)
// e può salire oltre Esperto fino verso Leggenda (natpf_skill.eventoLevelAt, k fino a 2). Le prove li forzano con
// impostaGioco({ ricordaSuMisura, suMisuraFinoALeggenda })
export const ricordaSuMisura = (ed = edizione()) => { const f = giocoForzatoVal('ricordaSuMisura'); return f != null ? f > 0 : ed?.livelli?.ricordaSuMisura === true; };
export const suMisuraFinoALeggenda = (ed = edizione()) => { const f = giocoForzatoVal('suMisuraFinoALeggenda'); return f != null ? f > 0 : ed?.livelli?.suMisuraFinoALeggenda === true; };
// B97 (scelta dell'utente del 02/12/2026, come nel prototipo approvato): a schermo «POWER SHOT!» al posto di «AURA SHOT!».
// Cambia solo il nome mostrato; l'aura in campo, le regole e il resto del B86 restano (il codice continua a dire auraShot)
export const AURA_SHOT_TESTI = Object.freeze({
  scritta: 'POWER SHOT!',     // scritta del colpo (natpf_shot_feedback, al posto di «Super!») e barra della potenza («SUPER!»)
  nome: 'Power shot',         // nome nelle frasi: «Hai fatto un Power shot!», trofeo, riquadri della fine partita (invariabile)
});
// B86 · Regole del gioco che cambiano con il pacchetto (gioco), approvate dall'utente il 26/11 per il generico perché i
// personaggi (scala 0,91, racchetta incontro alla palla) sembrino naturali; la fiera le ha come sempre (GIOCO_FIERA, e un
// pacchetto che non le dice). Misure prima e dopo: docs/b86/cpu-servizio.md.
//   cpuImpatto: distanza lungo il campo (m, |z palla − z CPU|) a cui la CPU colpisce la palla in arrivo (fiera 1,32: la
//               palla ripartiva a 1,3 m davanti al corpo, lontana dalla racchetta)
//   lancioVy:   velocità verticale del lancio del servizio (m/s, da 1,18 m; fiera 6,32: colmo a 3,39 m nel motore)
//   lancioSopra: B98 (scelta dell'utente del 04/12: «più alta, colpo in discesa»): metri di cui la palla del lancio sale
//               sopra il punto del colpo e ricade. Il colpo resta all'altezza del colmo di lancioVy (generico 2,8 m), ma ci
//               arriva in discesa, ritardoContatto() secondi dopo il colmo vero (fiera 0: colpo al colmo, come sempre)
//   salitaRete: B98 (scelta dell'utente del 04/12: «Sempre in fondo»): 1 = chi gioca sale a rete da solo dopo un attacco
//               riuscito e ci resta dopo la volée (B31, natpf_net_play.approachOf); 0 = dopo ogni colpo torna verso il fondo
//               come prima del B31, e va avanti solo se non fa in tempo a tornare (natpf_impact.recoverAfterShot)
//   rientroGiusto: audit per il lancio (04/12, docs/audit-lancio/rilievi/movimento.md R2): 1 = dopo il proprio colpo chi
//               gioca resta piantato per l'accompagnamento (RIENTRO.pianta secondi) e poi rientra «giusto in tempo»,
//               cioè arriva al posto poco prima che la sua palla rimbalzi dall'altra parte; 0 = come sempre: scatta
//               verso il posto nell'istante del colpo, a tutta velocità, e poi aspetta fermo (game_engine, dopo
//               natpf_impact.recoverAfterShot)
//   finePuntoMorbido: audit per il lancio (04/12, rilievo R1): 1 = a punto finito chi correva frena invece di diventare
//               una statua nello stesso passo, e nella pausa tutti vanno a piedi al posto del prossimo servizio invece di
//               comparirci di colpo (natpf_movement.pausaStep, PAUSA); 0 = come sempre. Punteggio, battuta, fasi e tempi
//               non cambiano, e al servizio i posti sono quelli di sempre: la palla e gli esiti restano gli stessi
//   compagniInerzia: audit per il lancio (05/12, rilievo R4): 1 = nel doppio i due compagni accelerano e frenano
//               (natpf_movement.COMPAGNO) invece di passare da fermi a 8–10 m/s in un passo, e al servizio stanno già al
//               loro posto d'attesa (natpf_doubles.partnerHome e lo specchio per il compagno della CPU) invece di saltarci al
//               primo colpo; 0 = come sempre
//   lentaInerzia: audit per il lancio (05/12, rilievo R4): 1 = al livello «Lenta» (bambini) chi gioca accelera e frena
//               (natpf_movement.LENTA, più svelto degli altri livelli: un bambino non perde palle per l'accelerazione) e
//               arriva sulla palla e al rientro «giusto in tempo» invece di scattare a 10 m/s e aspettare fermo più di un
//               secondo; il piano d'intercetto e la portata restano quelli di Bambini; 0 = come sempre
//   cpuPianta: audit per il lancio (05/12, rilievo R5): 1 = a Media, Su misura ed Esperto la CPU si pianta prima di
//               colpire (frena dove si fermerebbe, se da lì la palla resta comoda) invece di colpire scivolando a 2–5 m/s, e
//               quando legge male la palla dalla parte opposta resta ferma invece di partire dalla parte sbagliata e poi
//               girarsi (natpf_movement.cpuPianta, cpuLetturaFerma, PIANTA). Errori e scelta del colpo leggono corsa e
//               distanza di lato della CPU come sarebbe stata senza piantarsi (cpuPiantaOmbra): la palla che la fa correre la
//               mette in difficoltà come sempre; 0 = come sempre
//   doppioSpazio: audit per il lancio (05/12, rilievo R7): 1 = nel doppio il compagno (di chi gioca e della CPU) si sposta
//               quando il suo compagno di squadra corre verso di lui: il suo bersaglio resta ad almeno SPAZIO.raggio metri da
//               dov'è il compagno adesso e dalla sua corsa dei prossimi SPAZIO.avanti secondi (natpf_movement.spazioCompagno), invece di
//               attraversarlo; mai durante la volée del compagno di chi gioca; 0 = come sempre
//   campoLimiti: audit per il lancio (05/12, rilievo R8): 1 = chi corre con accelerazione e frenata (natpf_movement.runStep)
//               frena prima di passare i limiti del piano d'intercetto (LIMITI: 14,65 m dalla rete, il punto più arretrato
//               dove il piano lo manda, e 5,6 m dal centro) invece di finirci oltre di slancio dopo una corsa «in corsa»
//               (fino a 16 m dalla rete e 6,7 m di lato, vicino ai cartelloni); 0 = come sempre
//   pausaRincorsa: audit per il lancio (05/12, dopo il rilievo R1): solo con finePuntoMorbido. 1 = nella pausa tra i punti chi
//               è troppo lontano dal posto del prossimo servizio per arrivarci con il passo della pausa (PAUSA) parte subito,
//               senza la breve attesa, con il passo più svelto PAUSA_RINCORSA (la CPU di Leggenda a fine punto spesso corre
//               a 8 m/s dalla parte opposta): ci arriva invece di fare l'ultimo tratto con il salto; 0 = come dopo R1
//   corsaIndietro: audit per il lancio (05/12, rilievo R3, versione ridotta): 1 = chi gioca contro la CPU con
//               accelerazione e frenata (playerRun, non «Lenta») all'indietro, verso il proprio fondo, corre al più
//               (1 − CORSA.indietro) della velocità massima (prima fino a 9–10 m/s di schiena); il piano d'intercetto usa
//               lo stesso tetto (natpf_movement.corsaVmax); accelerazione e frenata restano quelle; 0 = come sempre
//   profonditaLenta: audit per il lancio (05/12, docs/audit-lancio/rilievi/dati-natpf.md rilievo 6): metri di cui il colpo
//               buono della CPU al livello Bambini («Lenta») cade più vicino alla rete (negativo: più corto). Con la CPU che
//               colpisce a 0,7 m (cpuImpatto) chi gioca a «Lenta» doveva colpire 0,2 s dopo il rimbalzo invece di 0,4 come
//               nella fiera; la palla più corta gli ridà il tempo di leggere il rimbalzo (natpf_skill.cpuDepthLenta). 0: come
//               sempre
export const GIOCO_FIERA = Object.freeze({ cpuImpatto: 1.32, lancioVy: 6.32, lancioSopra: 0, salitaRete: 1, rientroGiusto: 0, finePuntoMorbido: 0, compagniInerzia: 0, lentaInerzia: 0, cpuPianta: 0, doppioSpazio: 0, campoLimiti: 0, pausaRincorsa: 0, corsaIndietro: 0, profonditaLenta: 0 });
// valori forzati per le prove e i banchi (null: quelli del pacchetto)
let giocoForzato = null;
export function impostaGioco(v){ giocoForzato = v ? Object.freeze({ ...v }) : null; return giocoForzato; }
const giocoVal = (k, ed) => { const f = giocoForzato?.[k], v = ed?.gioco?.[k]; return Number.isFinite(f) ? f : Number.isFinite(v) ? v : GIOCO_FIERA[k]; };
// valore forzato per le prove e i banchi, o null (B94: «carica» del lancio con la palla nella mano, 0 = spenta)
export const giocoForzatoVal = k => (Number.isFinite(giocoForzato?.[k]) ? giocoForzato[k] : null);
// Audit per il lancio (dati della fiera, rilievo 1, docs/audit-lancio/rilievi/dati-natpf.md): regole del tempo del colpo
// del telefono che il pacchetto accende (tempo). La fiera le ha null: lì le correzioni del B56 e del B71 vengono dalla
// modalità fiera, come sempre, e senza modalità fiera il gioco resta quello di prima.
//   perfettoAnticipo: unità della finestra di «Perfetto» dalla parte dell'anticipo (come FAIR_PERFECT della modalità fiera,
//                     natpf_skill.fairPerfect); null = 0,35 di sempre
//   anticipo:         'adattivo' = il gesto del telefono vale come fatto più tardi dell'anticipo abituale di chi gioca
//                     (mediana dei suoi ultimi colpi, da 0 a 150 ms, al più 10 ms a colpo: natpf_impact.ANTICIPO), ricordato
//                     con il telefono (natpf_telefoni_noti.js); null = nessuna correzione fuori dalla modalità fiera
// Nei banchi si spengono con impostaGioco({ perfettoAnticipo: 0, anticipoAdattivo: 0 }) (la prova dell'impronta della fiera, b86)
export const tempoEdizione = (ed = edizione()) => ed?.tempo || null;
export function anticipoAdattivo(ed = edizione()){
  const f = giocoForzatoVal('anticipoAdattivo'); if (f != null) return f > 0;
  return tempoEdizione(ed)?.anticipo === 'adattivo';
}
export function perfettoAnticipo(ed = edizione()){
  const f = giocoForzatoVal('perfettoAnticipo'); if (f != null) return f > 0 ? f : null;
  const v = tempoEdizione(ed)?.perfettoAnticipo; return Number.isFinite(v) && v > 0 ? v : null;
}
// Audit per il lancio (dati della fiera, rilievo 2): protezioni di dritto e rovescio che il pacchetto accende (gesti). La
// fiera le ha null: lì valgono quelle della modalità fiera (B71: TRIAL_SIGN, VERSE_FAIR), come sempre. A casa un segno
// girato può servire davvero (telefono mai visto, tenuto al contrario): per questo i voti sono meno di quelli della fiera
// ma devono essere tutti dalla stessa parte, e c'è il controllo in partita.
//   latoDallaPalla: con il verso del gesto incerto il lato del colpo lo dà la palla (natpf_phone_racket.verseUnsure)
//   votiSegno:      { prova, rilevatore }: negli scambi di prova il segno si gira con almeno «prova» voti al contrario e
//                   nessuno a favore (natpf_trial_learn, signHome); sul telefono servono «rilevatore» voti (cfg sn)
//   provaIncerta:   { palle, secondi }: con i voti misti gli scambi di prova vanno avanti di 2 palle al più (fino a «palle»
//                   palle e «secondi» s); se restano misti il segno non cambia e il telefono non si segna come noto
//   controlloLato:  { colpi, quota }: nei primi «colpi» colpi chiari di una partita, se il lato letto dal gesto è contrario
//                   a quello della palla in almeno quota dei colpi, il segno si gira una volta («Ho invertito dritto e rovescio»)
export const gestiEdizione = (ed = edizione()) => ed?.gesti || null;
export const latoDallaPalla = (ed = edizione()) => gestiEdizione(ed)?.latoDallaPalla === true;
const intero = (v, lo, hi) => (Number.isFinite(v) && v >= lo ? Math.min(hi, Math.round(v)) : null);
export function votiSegno(ed = edizione()){
  const v = gestiEdizione(ed)?.votiSegno, prova = intero(v?.prova, 1, 50), rilevatore = intero(v?.rilevatore, 1, 50);
  return prova || rilevatore ? { prova: prova || 0, rilevatore: rilevatore || 0 } : null;
}
export function provaIncerta(ed = edizione()){
  const v = gestiEdizione(ed)?.provaIncerta, palle = intero(v?.palle, 1, 20), secondi = Number.isFinite(v?.secondi) && v.secondi > 0 ? v.secondi : null;
  return palle && secondi ? { palle, secondi } : null;
}
export function controlloLato(ed = edizione()){
  const v = gestiEdizione(ed)?.controlloLato, colpi = intero(v?.colpi, 1, 50), quota = Number.isFinite(v?.quota) && v.quota > .5 && v.quota <= 1 ? v.quota : null;
  return colpi && quota ? { colpi, quota } : null;
}
export const cpuImpatto = (ed = edizione()) => giocoVal('cpuImpatto', ed);
export const lancioVy = (ed = edizione()) => giocoVal('lancioVy', ed);
export const salitaRete = (ed = edizione()) => giocoVal('salitaRete', ed) > 0;
export const rientroGiusto = (ed = edizione()) => giocoVal('rientroGiusto', ed) > 0;
export const finePuntoMorbido = (ed = edizione()) => giocoVal('finePuntoMorbido', ed) > 0;
export const compagniInerzia = (ed = edizione()) => giocoVal('compagniInerzia', ed) > 0;
export const lentaInerzia = (ed = edizione()) => giocoVal('lentaInerzia', ed) > 0;
export const cpuPianta = (ed = edizione()) => giocoVal('cpuPianta', ed) > 0;
export const doppioSpazio = (ed = edizione()) => giocoVal('doppioSpazio', ed) > 0;
export const campoLimiti = (ed = edizione()) => giocoVal('campoLimiti', ed) > 0;
export const pausaRincorsa = (ed = edizione()) => giocoVal('pausaRincorsa', ed) > 0;
export const corsaIndietro = (ed = edizione()) => giocoVal('corsaIndietro', ed) > 0;
export const profonditaLenta = (ed = edizione()) => Math.min(0, giocoVal('profonditaLenta', ed));
// Audit per il lancio (05/12, docs/audit-lancio/rilievi/dati-natpf.md rilievo 10) · scambi lunghi (pacchetto: scambio; la
// fiera li dichiara neutri e gioca come sempre). Le prove li forzano con impostaGioco come le regole del gioco.
//   pressioneSuPerfetto: false = un colpo con il voto «Perfetto» non fallisce più per la sola pressione dello scambio lungo:
//               diventa una palla corta e alta, che la CPU può attaccare («palla debole: scambio lungo»,
//               natpf_stroke_outcome.strokeOutcome, perfectSafe). Assente o true (la fiera): fallisce come sempre
//   spanPressCaldo: a Leggenda, con lo scambio caldo (dal 20° colpo, natpf_hot_rally), la finestra del tempo si stringe con la
//               pressione degli scambi lunghi a questa potenza invece che alla terza (ASSIST.leggenda.spanPress 3). Assente,
//               null o negativo: come sempre
//   caldoSulTempo: a Leggenda, con lo scambio caldo, la pressione in più dello scambio caldo (natpf_hot_rally.hotPressure)
//               stringe la finestra del tempo (a questa potenza) invece di togliere qualità al colpo: lo scambio finisce
//               con un colpo «in anticipo» o «in ritardo» che il voto dice, non con un colpo buono che va in rete per
//               «scambio lungo». 0 o assente: come sempre (qualità × pressione)
export const pressioneSuPerfetto = (ed = edizione()) => { const f = giocoForzatoVal('pressioneSuPerfetto'); return f != null ? f > 0 : ed?.scambio?.pressioneSuPerfetto !== false; };
export const spanPressCaldo = (ed = edizione()) => { const f = giocoForzatoVal('spanPressCaldo'), v = f != null ? f : ed?.scambio?.spanPressCaldo; return Number.isFinite(v) && v >= 0 ? v : null; };
export const caldoSulTempo = (ed = edizione()) => { const f = giocoForzatoVal('caldoSulTempo'), v = f != null ? f : ed?.scambio?.caldoSulTempo; return Number.isFinite(v) && v > 0 ? v : 0; };
// rientroGiusto: secondi piantati dopo il colpo (l'accompagnamento dura 0,36 s nel motore: metà con i piedi fermi), margine
// d'arrivo prima del rimbalzo dall'altra parte, e tempo minimo della corsa dopo la pianta (palla corta o colpo al volo)
export const RIENTRO = Object.freeze({ pianta: 0.18, margine: 0.1, minimo: 0.25 });
// Le soglie in altezza del lancio scritte per la fiera (colmo 3,35 m, «palla alta» 2,05, battuta della CPU 2,75, palla
// ricaduta 1,25 e 0,95, …) si abbassano di lancioScarto: così restano agli stessi secondi dal colmo (sotto il colmo la palla
// sta g·τ²/2 più in basso, qualunque sia il lancio) e le finestre del servizio rispetto al colmo non cambiano. 0 esatto
// nella fiera (le soglie restano i numeri di sempre)
export const LANCIO = Object.freeze({ g: 9.15 });
export const lancioScarto = (vy = lancioVy()) => (GIOCO_FIERA.lancioVy*GIOCO_FIERA.lancioVy - vy*vy)/(2*LANCIO.g);
// B98 · lancio più alto con il colpo in discesa (lancioSopra). Tutte le regole del servizio (battuta della CPU, finestre del
// gesto e di «Colpisci!», voto, lancio a vuoto, disegno) sono scritte per una palla che si colpisce al colmo: leggono la
// PALLA DI RIFERIMENTO, cioè la palla di sempre (colmo all'altezza del colpo) spostata nel tempo in modo che arrivi al colmo
// quando la palla vera arriva al punto del colpo. Così i tempi del servizio rispetto al colpo restano quelli di prima.
// Nella fiera (lancioSopra 0) la palla di riferimento è la palla vera, numero per numero
export const lancioSopra = (ed = edizione()) => Math.max(0, giocoVal('lancioSopra', ed));
export const LANCIO_PARTENZA = 1.18;                  // m: da dove il motore lancia da sempre (senza la palla nella mano)
export const altezzaColpo = (vy = lancioVy()) => LANCIO_PARTENZA + vy*vy/(2*LANCIO.g);
// s tra il colmo vero e il colpo (0 nella fiera)
export const ritardoContatto = (ed = edizione()) => { const s = lancioSopra(ed); return s > 0 ? Math.sqrt(2*s/LANCIO.g) : 0; };
// velocità del lancio dalla partenza di sempre fino al colmo vero (altezza del colpo + lancioSopra)
export const lancioVyVero = (ed = edizione()) => { const v = lancioVy(ed), s = lancioSopra(ed); return s > 0 ? Math.sqrt(v*v + 2*LANCIO.g*s) : v; };
// palla di riferimento: { y, vy } (out riusato). Senza lancioSopra: la palla vera
export function pallaServizio(ball, out = {}){
  const y = ball?.pos?.y, vy = ball?.vel?.y, D = ritardoContatto();
  if (!(D > 0) || !Number.isFinite(vy)){ out.y = y; out.vy = vy; return out; }
  out.vy = vy + LANCIO.g*D; out.y = altezzaColpo() - out.vy*out.vy/(2*LANCIO.g);
  return out;
}
// B80 · dove si gioca: il nome dell'ambiente scritto nel pacchetto (natpf_arena.js, AMBIENTI: 'palazzetto' al chiuso,
// 'aperto' il campo turchese di giorno); un pacchetto che non lo dice gioca nel palazzetto
export const ambienteArena = (ed = edizione()) => (typeof ed.arena?.ambiente === 'string' ? ed.arena.ambiente : 'palazzetto');
// B81 · campi tra cui chi gioca può scegliere (pacchetto: arena.ambienti; il generico ha il turchese, l'erba, la terra
// rossa e il cemento). Un pacchetto senza elenco ha solo il suo ambiente (la fiera: il palazzetto) e niente scelta nel menu.
// L'ambiente di base è sempre nell'elenco (il primo, se il pacchetto non lo mette).
export function ambientiArena(ed = edizione()){
  const base = ambienteArena(ed), l = ed.arena?.ambienti;
  if (!Array.isArray(l)) return [base];
  return [...new Set([base, ...l.filter(x => typeof x === 'string')])].sort((a, b) => l.indexOf(a) - l.indexOf(b));
}
export const sceltaCampo = (ed = edizione()) => ambientiArena(ed).length > 1;
export const trailerEvento = () => edizione().intro?.trailer === true;
// B86 · livelli di qualità grafica dei campi (natpf_qualita.js: Alto, Medio, Basso, scelti da soli o in Opzioni): solo dove il
// pacchetto li accende (il generico). La fiera no: densità dei pixel, ombre e palazzetto come sempre, nessuna riga in Opzioni
export const livelliGrafica = (ed = edizione()) => ed.grafica?.livelli === true;
// B86 · tabellone della partita: la striscia orizzontale in alto al centro di «Super Shot» (il generico) o il riquadro a due
// righe in alto a sinistra (la fiera, B17.3). Un pacchetto che non lo dice ha il riquadro
export const tabelloneStriscia = (ed = edizione()) => ed.tabellone === 'striscia';
// B79.9 · Regolazioni dello staff (pannello dello stand: formato, chi batte, scambio caldo, lancio, campo aperto, compagno,
// calibrazione, tastiera, direzione, assi, mira, blocco del tocco). Decisione dell'utente del 23/11: nel generico sono
// VALORI FISSI, e i valori di base valgono anche se nel browser o sul PC sono rimaste le tarature salvate dalla fiera.
// Chi legge una regolazione dello staff passa la sua memoria di qui: con lo stand acceso è quella vera, senza è vuota
// (non legge e non scrive: le tarature della fiera restano dove sono, per quando si riaccende il pacchetto).
export const MEMORIA_VUOTA = Object.freeze({ getItem: () => null, setItem(){}, removeItem(){} });
export const memoriaStand = (storage, stand = standAcceso()) => (stand ? storage : MEMORIA_VUOTA);
// testo del pacchetto per chiave con i punti («titolo.forte», «testi.arena»); '' se manca
export function testoEdizione(chiave, ed = edizione()){
  let v = ed; for (const k of String(chiave || '').split('.')) v = v?.[k];
  return typeof v === 'string' ? v : '';
}

/* ---------- testi e marchio nella pagina ---------- */
// index.html porta i testi del generico e dei segnaposto:
//   data-ed="chiave"            il testo dell'elemento (una foglia, senza altri elementi dentro)
//   data-ed-attr="attr:chiave"  un attributo dell'elemento (aria-label, title, content)
//   data-ed-html="partner"      la riga dei partner
// e sulla radice <html>: data-edizione="<id>" più data-ed-stand, data-ed-personaggi, data-ed-partner, data-ed-striscia (B86) quando sono accesi
// (natpf-ui.css nasconde con questi quello che l'edizione non ha). La stessa regola si applica due volte: al file nella
// costruzione (applicaHtml, scripts/edizione-plugin.mjs: niente lampi, titolo giusto già nel file) e al documento
// all'avvio (applicaDocumento: serve quando l'indirizzo chiede un'edizione diversa da quella costruita).
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = s => esc(s).replace(/"/g, '&quot;');
export function segniRadice(ed = edizione()){
  return { 'data-edizione': ed.id, 'data-ed-stand': ed.stand === true, 'data-ed-personaggi': ed.personaggi?.scelta === true, 'data-ed-partner': Array.isArray(ed.partner) && ed.partner.length > 0,
    'data-ed-striscia': tabelloneStriscia(ed) };
}
export function partnerHtml(ed = edizione()){
  return (ed.partner || []).map(p => (p.logo ? `<img src="${escAttr(p.logo)}" alt="${escAttr(p.alt || '')}" />` : `<span>${esc(p.testo || '')}</span>`)).join('');
}
// Funzione pura sul testo di index.html
export function applicaHtml(html, ed = edizione()){
  const segni = segniRadice(ed);
  let out = String(html).replace(/<html\b([^>]*)>/, (m, a) => {
    const puliti = a.replace(/\sdata-ed(?:izione|-[a-z]+)(?:="[^"]*")?/g, '');
    const nuovi = Object.entries(segni).map(([k, v]) => (v === true ? ` ${k}` : v ? ` ${k}="${escAttr(v)}"` : '')).join('');
    return `<html${puliti}${nuovi}>`;
  });
  out = out.replace(/(<[^<>]*\sdata-ed="([\w.]+)"[^<>]*>)([^<]*)/g, (m, tag, k) => tag + esc(testoEdizione(k, ed)));
  out = out.replace(/<[^<>]*\sdata-ed-attr="([\w-]+):([\w.]+)"[^<>]*>/g, (tag, attr, k) => tag.replace(new RegExp(`(\\s${attr}=")[^"]*(")`), (m, a, b) => a + escAttr(testoEdizione(k, ed)) + b));
  out = out.replace(/(<(\w+)[^<>]*\sdata-ed-html="partner"[^<>]*>)([\s\S]*?)(<\/\2>)/g, (m, tag, name, old, end) => tag + partnerHtml(ed) + end);
  return out;
}
// Lo stesso sul documento della pagina. Se la pagina è già di questa edizione (costruzione) non tocca niente.
export function applicaDocumento(doc = globalThis.document, ed = edizione()){
  const root = doc?.documentElement;
  if (!root || root.getAttribute?.('data-edizione') === ed.id) return false;
  for (const [k, v] of Object.entries(segniRadice(ed))){ if (v === true) root.setAttribute(k, ''); else if (v) root.setAttribute(k, v); else root.removeAttribute(k); }
  for (const el of doc.querySelectorAll?.('[data-ed]') || []) el.textContent = testoEdizione(el.getAttribute('data-ed'), ed);
  for (const el of doc.querySelectorAll?.('[data-ed-attr]') || []){
    const [attr, k] = String(el.getAttribute('data-ed-attr')).split(':');
    if (attr && k) el.setAttribute(attr, testoEdizione(k, ed));
  }
  for (const el of doc.querySelectorAll?.('[data-ed-html="partner"]') || []) el.innerHTML = partnerHtml(ed);
  return true;
}
