// Fine del punto, del game e della partita: chi vince e perché, dal lato di chi guarda (segnalazione del 23/10, sera:
// compariva «Fuori» sotto il punteggio e non si capiva chi avesse sbagliato né a chi andasse il punto; «Vantaggio» senza
// dire di chi). In grande chi vince il punto, verde se è il proprio e rosa se è dell'avversario; sotto chi ha sbagliato
// o perché, e il punteggio dal proprio lato (il proprio prima).
// Funzioni pure: il motore le usa alla fine del punto (_awardPoint) e il Player 2 del 1v1 ricompone il messaggio dal suo
// lato con i dati dello snapshot (chi vince e perché), invece di ripetere quello dell'host.
//   winner: 'player' | 'opponent' nel riferimento del motore (player = chi gioca qui contro la CPU, o l'host del 1v1)
//   why: motivo del motore: 'Out' | 'Net' | 'Nice Shot!' | 'Ace!' | 'Point'
//   viewer: 'player' (contro la CPU, o l'host) | 'opponent' (il Player 2 del 1v1)
//   rival: avversario visto da chi guarda: { of: "dell'avversario", who: "l'avversario" } (rivalOf)
//   score: { player, opponent } punti del motore ('0', '15', '30', '40', 'Ad'), dopo il punto
// B72: contro il gioco «dell'avversario» (prima «della CPU»); nel doppio contro il gioco (doubles) «degli avversari»
// (prima «della CPU» anche lì). Nomi e articoli in natpf_who.js (OPPONENT_REF, OPPONENTS_REF)
import { OPPONENT_NAME, OPPONENTS_NAME, OPPONENT_REF, OPPONENTS_REF, withPartner } from './natpf_who.js';
import { personaggiAccesi } from './natpf_personaggi_generici.js';   // B98: in Super Shot niente «+ compagno»

export const rivalOf = ({ multiplayer = false, viewer = 'player', doubles = false } = {}) => (!multiplayer
  ? (doubles ? OPPONENTS_REF : OPPONENT_REF)
  : viewer === 'opponent' ? { of: 'di Player 1', who: 'Player 1', Who: 'Player 1' } : { of: 'di Player 2', who: 'Player 2', Who: 'Player 2' });

// punteggio del game dal lato di chi guarda: «30-15» (il proprio prima), parità, vantaggio di chi
// il motore scrive lo zero «00»: nei banner «0», come nei tabelloni (decisione B10 dell'utente)
const z = v => (String(v) === '00' ? '0' : String(v));
// deciding: 40-40 con il formato in fiera (B18, natpf_fair_format.js): chi vince il punto vince il game
export function viewScore({ player = '0', opponent = '0', deciding = false } = {}, viewer = 'player', rival = rivalOf()){
  const mine = z(viewer === 'opponent' ? opponent : player), theirs = z(viewer === 'opponent' ? player : opponent);
  if (mine === '40' && theirs === '40') return deciding ? 'Punto decisivo' : 'Parità';
  if (mine === 'Ad') return 'Vantaggio tuo';
  if (theirs === 'Ad') return `Vantaggio ${rival.of}`;
  return `${mine}-${theirs}`;
}

const REASON = {
  // errore di chi ha colpito per ultimo (chi perde il punto)
  Out: (mine, r) => (mine ? `Errore ${r.of}: palla fuori` : 'Errore tuo: palla fuori'),
  Net: (mine, r) => (mine ? `Errore ${r.of}: palla in rete` : 'Errore tuo: palla in rete'),
  'Nice Shot!': (mine, r) => (mine ? 'Vincente!' : `Vincente ${r.of}`),
  'Ace!': (mine, r) => (mine ? 'Ace!' : `Ace ${r.of}`),
  // palla passata senza colpo
  Point: (mine, r) => (mine ? `${r.Who} non ci ${r.many ? 'arrivano' : 'arriva'}` : 'Palla non presa'),
};

// whiff (B20, audit B19 punto 18): nello stesso schermo chi ha perso il punto ha fatto il gesto ed è andato a vuoto. Prima
// il banner diceva «Vincente di Giulia» anche così (un punto su tre): ora «Colpo a vuoto di Marco»
export function pointCall({ winner = 'player', why = '', viewer = 'player', rival = rivalOf({ viewer }), score = null, sharedNames = null, whiff = false } = {}){
  if (sharedNames){
    const win = sharedNames[winner], lose = sharedNames[winner === 'player' ? 'opponent' : 'player'];
    const reason = why === 'Out' ? `Errore di ${lose}: palla fuori` : why === 'Net' ? `Errore di ${lose}: palla in rete` : why === 'Point' ? `${lose} non ci arriva` : why === 'Ace!' ? `Ace di ${win}`
      : why === 'Nice Shot!' ? (whiff ? `Colpo a vuoto di ${lose}` : `Vincente di ${win}`) : '';
    // stesso schermo (B18, difetto 4 del B16): «0» e non «00», «Parità» a 40-40 come contro l'avversario; con il formato in
    // fiera (B18, natpf_fair_format.js) a 40-40 «Punto decisivo»
    const sc = !score ? '' : score.deciding ? 'Punto decisivo' : score.player === 'Ad' ? `Vantaggio ${sharedNames.player}` : score.opponent === 'Ad' ? `Vantaggio ${sharedNames.opponent}`
      : z(score.player) === '40' && z(score.opponent) === '40' ? 'Parità' : `${sharedNames.player} ${z(score.player)} · ${sharedNames.opponent} ${z(score.opponent)}`;
    return { mine: winner === 'player', text: `Punto ${win}`, subText: [reason, sc].filter(Boolean).join(' · '), style: winner === 'player' ? 'style-won' : 'style-lost' };
  }
  const mine = winner === viewer;
  const reason = REASON[why]?.(mine, rival) || '';
  const sc = score ? viewScore(score, viewer, rival) : '';
  return {
    mine,
    text: mine ? 'Punto tuo' : `Punto ${rival.of}`,
    subText: [reason, sc].filter(Boolean).join(' · '),
    style: mine ? 'style-won' : 'style-lost',
  };
}

// B20 (audit B19, miglioramento 3): nello stesso schermo l'inizio della partita dice chi batte per primo, e se è uscito
// dal sorteggio («Sorteggio: batte Giulia»; con la scelta fissa «Batte Marco»). Fuori dallo stesso schermo niente
// (B47: fixed, battuta «Sempre lo stesso»: «Sorteggio: batte sempre Giulia»)
export function firstServeText({ sharedNames = null, server = 'player', drawn = false, fixed = false } = {}){
  const who = sharedNames?.[server === 'opponent' ? 'opponent' : 'player'];
  return who ? `${drawn ? 'Sorteggio: batte' : 'Batte'}${fixed ? ' sempre' : ''} ${who}` : '';
}

// B20 (audit B19, punto 18): nello stesso schermo «Palla match», «Palla game» e «Palla break» dicono di chi sono
// («Match Point Giulia», che l'HUD scrive «Palla match Giulia»). label: l'etichetta inglese del motore
// (_getHighStakesPointLabel); points: [punti del player, punti dell'opponent]. Il punto decisivo è di tutti e due: resta
// senza nome. Fuori dallo stesso schermo l'etichetta resta com'è
export function stakesText(label, { sharedNames = null, points = [0, 0] } = {}){
  if (!label || !sharedNames || label === 'Deciding Point') return label;
  const [p, o] = points.map(v => Math.max(0, v | 0));
  const who = p >= 3 && p - o >= 1 ? 'player' : o >= 3 && o - p >= 1 ? 'opponent' : null;
  return who && sharedNames[who] ? `${label} ${sharedNames[who]}` : label;
}

// game e partita: games: { player, opponent } dopo il game
export function gameCall({ winner = 'player', viewer = 'player', rival = rivalOf({ viewer }), games = { player: 0, opponent: 0 }, match = false, sharedNames = null } = {}){
  // stesso schermo: la partita la vince qualcuno che è lì («Vince Marco!», B18), il game è «Game Marco»
  if (sharedNames) return { mine: winner === 'player', text: match ? `Vince ${sharedNames[winner]}!` : `Game ${sharedNames[winner]}`, subText: `${sharedNames.player} ${games.player} · ${sharedNames.opponent} ${games.opponent}`, style: winner === 'player' ? 'style-won' : 'style-lost' };
  const mine = winner === viewer, g = viewer === 'opponent' ? `${games.opponent}-${games.player}` : `${games.player}-${games.opponent}`;
  return {
    mine,
    text: match ? (mine ? 'Partita tua!' : `Partita ${rival.of}`) : (mine ? 'Game tuo' : `Game ${rival.of}`),
    subText: `Game ${g}`,
    style: mine ? 'style-won' : 'style-lost',
  };
}

// Schermata finale (B18, difetto 4 e punto 18 del B16): chi ha vinto con il nome, i game di tutti e due e la voce di fine
// partita per chiunque vinca. Prima: «Hai vinto!/Riprova!» dal lato del Player 1 (nello stesso schermo il Player 2 che
// vinceva leggeva «Riprova!» con il nome «Tu»), la voce «Game, set and match» solo se vinceva il Player 1, e un rating
// finto (1145 se vinci, 1020 se perdi, con un grafico fisso).
//   winner: 'player' | 'opponent' (motore); games: { player, opponent }; viewer, rival, sharedNames: callContext
//   nickname: il nome di chi gioca su questo computer (natpf_events, «Nuovo giocatore»), '' se non c'è
// → { title, won (titolo da festa: giallo; false = rosa, ha vinto l'avversario di chi guarda), rows: [{ name, games, win }]
//    (prima la riga di chi guarda; stesso schermo: Player 1 sopra), score ('1-0' dal lato della prima riga), voice }
export const MATCH_VOICE = 'Game Set and Match';
// castNames (B86, Super Shot): { player, opponent } nomi dei personaggi in campo, contro il computer in singolo: le righe
// del risultato e la card dicono «Leo» e «Omar» invece di «Tu» e «Avversario» (i titoli restano «Hai vinto!» e simili)
export function matchEndView({ winner = 'player', games = { player: 0, opponent: 0 }, viewer = 'player', rival = rivalOf({ viewer }), sharedNames = null, nickname = '', multiplayer = false, doubles = false, castNames = null, soloNome = personaggiAccesi() } = {}){
  const g = { player: Math.max(0, games?.player | 0), opponent: Math.max(0, games?.opponent | 0) }, other = s => (s === 'player' ? 'opponent' : 'player');
  if (sharedNames){
    const rows = ['player', 'opponent'].map(s => ({ name: sharedNames[s], games: g[s], win: s === winner }));
    return { title: `Vince ${sharedNames[winner]}!`, won: true, rows, score: `${g.player}-${g.opponent}`, voice: MATCH_VOICE };
  }
  const me = viewer === 'opponent' ? 'opponent' : 'player', mine = winner === me, nick = String(nickname || '').trim();
  // doppio in rete: ciascuno con il suo compagno guidato dal gioco, come la pagina «Partita» («Amico + compagno», revisione
  // B18). B72: contro il gioco «Avversario» / «Avversari», «Vince l'avversario», «Vincono gli avversari» (prima «CPU»)
  const cast = !multiplayer && !doubles && castNames?.[me] && castNames?.[other(me)] ? castNames : null;
  const myName = nick || cast?.[me] || 'Tu', rivalName = cast ? cast[other(me)] : !multiplayer ? (doubles ? OPPONENTS_NAME : OPPONENT_NAME) : doubles && !soloNome ? withPartner(rival.who) : rival.who;
  const title = mine ? (nick ? `Vince ${nick}!` : doubles ? 'Avete vinto!' : 'Hai vinto!') : !multiplayer ? (doubles ? `Vincono ${OPPONENTS_REF.who}` : `Vince ${OPPONENT_REF.who}`) : `Vince ${rival.who}!`;
  // B98: in Super Shot (soloNome) la propria riga dice solo «Tu», senza «+ compagno»
  const rows = [{ name: doubles && !soloNome ? withPartner(myName) : myName, games: g[me], win: mine }, { name: rivalName, games: g[other(me)], win: !mine }];
  return { title, won: mine, rows, score: `${g[me]}-${g[other(me)]}`, voice: MATCH_VOICE };
}

// Dati del motore per chi guarda su questo computer (anche il Player 2 del 1v1)
export function callContext(engine){
  const viewer = engine?.playerRole === 'p2' ? 'opponent' : 'player', multiplayer = !!engine?.isMultiplayer;
  return { viewer, rival: rivalOf({ multiplayer, viewer, doubles: !!engine?.isDoubles }), ...(engine?.natpfSplit?.active ? { sharedNames: { player: engine.natpfSplitNames?.p1 || 'Player 1', opponent: engine.natpfSplitNames?.p2 || 'Player 2' } } : {}) };
}

// B43 (decisione dell'utente del 13/11 sera, domanda a scelta): la scritta grande del punto, del game e della partita
// («Punto dell'avversario», «Punto per …» con la riga del motivo) compare mezzo secondo DOPO che la palla ha toccato terra o
// rete: prima si vedono la palla che cade, l'anello rosso del fuori e «Fuori» in basso, che restano all'atterraggio (il
// verdetto rimandato del B37, natpf_shot_feedback.settle, con il punteggio, la voce e il telefono). Secondi del gioco
// (phaseTimer, che parte da 0 all'atterraggio): con la partita in pausa la scritta aspetta. La pausa tra i punti resta di
// 2,15 s (la scritta si vede da 0,5 s fino al servizio dopo); la schermata finale arriva 1,8 s dopo la scritta della
// partita, mai prima (game_engine._natpfPointBanner)
export const POINT_BANNER_DELAY = 0.5;
// messaggio del motore (o dell'host, sul computer del Player 2) che è una scritta del punto: punto, game o partita
// (call.kind di _recordBannerBroadcast); le altre (inizio, «Palla break», «Punto decisivo» al servizio) restano subito
export const isPointBanner = b => !!b?.call && (b.call.kind === 'point' || b.call.kind === 'game' || b.call.kind === 'match');

// Messaggio dell'host ricevuto dal Player 2 del 1v1: ricomposto dal suo lato con chi vince e perché (prima ripeteva il
// testo dell'host). Senza dati (host di prima) resta quello dell'host
export function callFromBroadcast(engine, b){
  const c = b?.call, ctx = callContext(engine);
  // B18: dati senza «kind» ({ voice } del punto decisivo, solo la frase da dire): resta il messaggio dell'host
  if (!c || !c.kind) return { text: b?.text || '', subText: b?.subText || '', style: b?.style || 'style-score' };
  if (c.kind === 'point') return pointCall({ winner: c.winner, why: c.why, score: c.score, ...ctx });
  return gameCall({ winner: c.winner, games: c.games || undefined, match: c.kind === 'match', ...ctx });
}
