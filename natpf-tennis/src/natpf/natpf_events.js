// Minigiochi arcade (dal 28/10/2026) e sfide per gli eventi: partite brevi con punteggio, nickname, classifica del
// giorno, record personali, medaglie e livello. Regole e punteggi in natpf_arcade.js (funzioni pure), bersagli 3D in
// natpf_targets.js, lanciapalle in natpf_ball_machine.js. Minigiochi: Target Rush, Precision, Combo Challenge,
// Survival, Radar del servizio («Sfida il campione» tolto il 29/10). Survival e Radar sono nascosti dal 30/10
// (natpf_arcade.HIDDEN_MODES): non si scelgono dal menu, ma il codice resta e start('survival') funziona ancora.
// Le sfide con il lanciapalle si giocano nell'arena piena (pubblico e luci della partita) con l'avversario fuori dal
// campo; la palla parte come nel riscaldamento (natpf_training.js, _feed). Con lo smartphone non ancora calibrato prima
// si fa solo la calibrazione in campo (training.start({ calOnly: true })).
// Classifica del giorno: per sfida, sul computer dello stand (localStorage), azzerata ogni giorno o dal pannello
// dell'addetto; dei visitatori si chiede solo il nickname.
import * as THREE from 'three';
import { MODES, VISIBLE_MODES, HIDDEN_MODES, modeById, recordGame, RECORDS_KEY, levelOf, comboMultiplier, rushLevel, rushTarget, PRECISION_ZONES, precisionPoints,
  COMBO_STEPS, COMBO_BASIC, comboChain, comboSwapStep, COMBO_LEARN, comboStepOk, comboStepPoints, comboChainBonus, SURVIVAL, survivalLevel, MEDAL_LABEL } from './natpf_arcade.js';
import { TargetField } from './natpf_targets.js';
import { feedForLevel } from './natpf_ball_machine.js';
import { trainingDirection } from './natpf_training.js';
import { viewport } from './natpf_screen.js';
import { demoGesti as getGestureDemo } from './natpf_presa3d.js';   // B98.10
import { GESTURES } from './natpf_gesture_motion.js';
import { matchScore } from './natpf_match_stats.js';
import { LEVEL_NAME } from './natpf_who.js';

const $ = id => document.getElementById(id);
const show = (el, on = true) => el && el.classList.toggle('hidden', !on);
export const BOARD_KEY = 'natpf-tennis.classifica';
export const NICK_KEY = 'natpf-tennis.nickname';
// B38: «Gioca come Ospite» scelto da chi gioca adesso (sessione della pagina, come il nickname)
export const GUEST_KEY = 'natpf-tennis.ospite';
export const LEARNED_KEY = 'natpf-tennis.colpi-imparati';
// B40: partite giocate da chi gioca adesso su questo computer (sessione della pagina, come il nickname): 0 = la prossima è
// la sua prima partita (trofeo «Prima volta»). Si azzera con un nome diverso, «Nuovo giocatore», «Prossimo giocatore» e il
// chiosco (forgetGuest)
export const VISITOR_MATCHES_KEY = 'natpf-tennis.partite-visitatore';

// i minigiochi che si scelgono (menu, classifica): natpf_arcade.VISIBLE_MODES, stessa forma delle sfide di prima (id,
// label, unit, short, facts). ALL_CHALLENGES comprende anche quelli nascosti (HIDDEN_CHALLENGES), che restano giocabili
// dal codice; challengeById li trova tutti, pickableChallenge solo quelli visibili.
export const CHALLENGES = VISIBLE_MODES;
export const ALL_CHALLENGES = MODES;
export const HIDDEN_CHALLENGES = HIDDEN_MODES;
export const challengeById = modeById;
export const pickableChallenge = id => CHALLENGES.find(c => c.id === id) || null;

/* ---------- nickname ---------- */
// Regole del nome (lunghezza, caratteri, parole da non mostrare sul maxischermo, «Ospite»): dal B54 (16/11/2026) stanno in
// site/js/tennis/player-name.js, uguali per il computer e per il telefono, dove il visitatore scrive il suo nome
export { validNickname } from '../../../site/js/tennis/player-name.js';

/* ---------- chi entra in classifica (B38) ---------- */
// Regola (decisione dell'utente del 14/11, «Gioca come Ospite»: il punteggio dell'ospite resta fuori classifica), resa
// esplicita: SENZA NOME = «OSPITE» = FUORI CLASSIFICA. Vale per le classifiche del giorno dei minigiochi e delle partite
// contro la CPU (e quindi per il CSV): una riga entra solo con un nickname. Prima ogni punteggio senza nome entrava come
// «Ospite» (anche cinque «Ospite» di fila). Record personali, medaglie ed esperienza invece restano anche all'ospite, nel
// contenitore «Ospite» di oggi (si vedono nella schermata del risultato e nelle tessere dei minigiochi; «Nuovo giocatore»
// e il chiosco li cancellano: forgetGuest), come prima.
export const ranked = nick => !!String(nick ?? '').trim();

/* ---------- classifica del giorno (funzioni pure) ---------- */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function freshBoard(board, day = dayKey()){ return board && board.day === day && board.modes ? board : { day, modes: {} }; }
// aggiunge un risultato; a parità di punteggio è prima chi l'ha fatto prima. Restituisce la classifica e la posizione
export function addScore(board, mode, nick, score, { day = dayKey(), at = Date.now(), keep = 50 } = {}){
  const b = freshBoard(board, day), list = [...(b.modes[mode] || []), { nick, score: Math.round(score), at }];
  list.sort((x, y) => y.score - x.score || x.at - y.at);
  const rank = list.findIndex(e => e.at === at && e.nick === nick) + 1;
  return { board: { ...b, modes: { ...b.modes, [mode]: list.slice(0, keep) } }, rank, total: list.length };
}
export const topScores = (board, mode, n = 10, day = dayKey()) => (freshBoard(board, day).modes[mode] || []).slice(0, n);
// B33: classifica delle partite contro la CPU, nello stesso tabellone del giorno (si azzera con «Azzera oggi», va nel CSV).
// Ogni riga: nickname, livello, punti vinti e persi, game, vinta o no, e il punteggio equo tra i livelli
// (natpf_match_stats.matchScore: % di punti vinti × valore del livello). Solo su questo computer, come il resto.
export const MATCH_MODE = 'partite';
// B72: «Partite contro l'avversario» (prima «Partite contro la CPU»): nella classifica e nel file CSV
export const MATCH_LABEL = "Partite contro l'avversario";
// B34 (decisione dell'utente del 13/11, revisione finale n. 9): in cima tutte le partite VINTE, sotto le PERSE; dentro
// ciascun gruppo per punteggio (a parità, prima chi l'ha fatto prima). Prima contava solo il punteggio e una sconfitta a
// Leggenda (×5) passava sopra le vittorie degli altri livelli. Lo stesso ordine vale per la posizione nella frase di fine
// partita, per la scheda «Partite» e per il CSV.
export const matchOrder = (x, y) => (y.win ? 1 : 0) - (x.win ? 1 : 0) || y.score - x.score || x.at - y.at;
export const MATCH_ORDER_RULE = 'Prima le partite vinte, poi le perse, ognuna per punteggio';
// B65 (17/11): tutte le partite del giorno (fino a MATCH_KEEP), così la fine partita dice anche «200°»; prima le prime 50.
// split: partita dello stesso schermo (decisione dell'utente: in classifica solo chi vince, livello Evento per il punteggio)
export const MATCH_KEEP = 3000;
export function addMatch(board, { nick, level, won = 0, lost = 0, games = [0, 0], win = false, split = false }, { day = dayKey(), at = Date.now(), keep = MATCH_KEEP } = {}){
  const b = freshBoard(board, day), score = matchScore({ level, won, lost });
  const list = [...(b.modes[MATCH_MODE] || []), { nick, score, at, level, won: won | 0, lost: lost | 0, games: [games[0] | 0, games[1] | 0], win: !!win, ...(split ? { split: true } : {}) }];
  list.sort(matchOrder);
  // (revisione finale: posizione e totale sulla lista tenuta. Prima dalla 51ª partita del giorno la schermata poteva dire
  // «57° su 57» per una partita già tolta dal tabellone e dal CSV; ora rank 0 = fuori dalle prime keep)
  const kept = list.slice(0, keep), rank = kept.findIndex(e => e.at === at && e.nick === nick) + 1;
  return { board: { ...b, modes: { ...b.modes, [MATCH_MODE]: kept } }, rank, total: kept.length, keep, score };
}
// (riordinata anche in lettura: un tabellone di oggi salvato prima del B34 era in ordine di solo punteggio)
export const matchList = (board, day) => [...(freshBoard(board, day).modes[MATCH_MODE] || [])].sort(matchOrder);
export const topMatches = (board, n = 10, day = dayKey()) => matchList(board, day).slice(0, n);
// B40: c'è già una partita di oggi con questo nome (allora non è la prima partita di chi gioca)
export const playedToday = (board, nick, day = dayKey()) => ranked(nick) && matchList(board, day).some(e => nickKey(e.nick) === nickKey(nick));

/* ---------- B40 · record di oggi delle partite di questo computer (colpo più forte, scambio più lungo) ---------- */
// Nel tabellone del giorno, chiave best: { kmh: { v, at }, scambio: { v, at } } (freshBoard la tiene nello stesso giorno e
// la toglie il giorno dopo; «Azzera oggi» la azzera; il CSV non la mostra). Solo il valore, mai il nome di chi l'ha fatto.
// Funzione pura: values { kmh, scambio } della partita appena finita → { board, kmh, scambio } con, per ciascuno,
// { value: il record di oggi dopo questa partita, mine: questa partita l'ha fatto o pareggiato, tie: pareggiato, prev: il
// record di prima (0 se non c'era) }
export const BEST_KEYS = Object.freeze(['kmh', 'scambio']);
export function noteBest(board, values = {}, { day = dayKey(), at = Date.now() } = {}){
  const b = freshBoard(board, day), best = { ...(b.best || {}) }, out = {};
  for (const k of BEST_KEYS){
    const v = Math.max(0, Math.round(+values[k] || 0)), prev = Math.max(0, +best[k]?.v || 0);
    if (v > 0 && v >= prev){ best[k] = { v, at }; out[k] = { value: v, mine: true, tie: v === prev, prev }; }
    else out[k] = { value: prev, mine: false, tie: false, prev };
  }
  return { board: { ...b, best }, ...out };
}
export const bestOfDay = (board, day = dayKey()) => { const b = freshBoard(board, day).best || {}; return Object.fromEntries(BEST_KEYS.map(k => [k, Math.max(0, +b[k]?.v || 0)])); };
export function boardCsv(board){
  const rows = [['giorno', 'sfida', 'posizione', 'nickname', 'punteggio', 'ora', 'livello', 'risultato', 'punti vinti']];
  const ora = e => new Date(e.at).toLocaleTimeString('it-IT');
  for (const c of ALL_CHALLENGES) (board?.modes?.[c.id] || []).forEach((e, i) => rows.push([board.day, c.label, i + 1, e.nick, e.score, ora(e), '', '', '']));
  [...(board?.modes?.[MATCH_MODE] || [])].sort(matchOrder).forEach((e, i) => rows.push([board.day, MATCH_LABEL, i + 1, e.nick, e.score, ora(e), e.split ? 'Stesso schermo' : LEVEL_NAME[e.level] || e.level || '',
    `${e.win ? 'vinta' : 'persa'} ${e.games?.[0] | 0}-${e.games?.[1] | 0}`, `${e.won | 0} su ${(e.won | 0) + (e.lost | 0)}`]));
  return rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n');
}

/* ---------- record, medaglie e livello per nickname e per giorno (B18, difetto 5 del B16) ---------- */
// Prima record, medaglie ed esperienza erano uno solo per computer (localStorage RECORDS_KEY): il visitatore dopo vedeva
// quelli di chi c'era prima. Ora l'archivio è { v: 2, days: { 'AAAA-MM-GG': { <nickname ripiegato>: record } } }: ognuno
// vede solo i suoi di oggi (senza nickname: «Ospite», come nella classifica). Si tengono gli ultimi RECORD_DAYS giorni.
// Migrazione innocua: l'archivio di prima (unico per computer, non si sa di chi) resta salvato a parte in «legacy», non si
// mostra più a nessuno e non si cancella.
export const RECORDS_V = 2, RECORD_DAYS = 7, GUEST = 'Ospite';
export const nickKey = nick => String(nick || '').replace(/\s+/g, ' ').trim().toLowerCase() || GUEST.toLowerCase();
export function migrateRecords(raw){
  if (raw && raw.v === RECORDS_V && raw.days && typeof raw.days === 'object') return raw;
  const legacy = raw && typeof raw === 'object' && !Array.isArray(raw) && Object.keys(raw).length ? raw : null;
  return { v: RECORDS_V, days: {}, ...(legacy ? { legacy } : {}) };
}
export const recordsFor = (store, nick, day = dayKey()) => store?.days?.[day]?.[nickKey(nick)] || {};
export function putRecords(store, nick, records, day = dayKey(), keep = RECORD_DAYS){
  const s = migrateRecords(store), days = { ...s.days, [day]: { ...(s.days[day] || {}), [nickKey(nick)]: records } };
  for (const d of Object.keys(days).sort().reverse().slice(keep)) delete days[d];
  return { ...s, days };
}

// toglie i record di oggi di un nickname (usata per «Ospite» con «Nuovo giocatore»: chi non scrive il nome non eredita
// record, medaglie ed esperienza degli ospiti di prima; la classifica del giorno è a parte e resta)
export function dropRecords(store, nick, day = dayKey()){
  const s = migrateRecords(store), d = s.days[day], k = nickKey(nick);
  if (!d || !(k in d)) return s;
  const rest = { ...d }; delete rest[k];
  return { ...s, days: { ...s.days, [day]: rest } };
}

/* ---------- minigiochi in campo ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export class NatpfEvents {
  constructor(engine, ui){
    this.engine = engine; this.ui = ui;
    this.active = null;                // minigioco in corso
    this.board = this._read();
    this.store = migrateRecords(this._readRecords());
    this.hud = $('natpf-challenge-hud');
    this.field = new TargetField(engine);
    // come il riscaldamento: durante il minigioco i punti del motore non contano, decide il minigioco
    const award = engine._awardPoint.bind(engine);
    engine._awardPoint = (winner, why = '') => this.active ? this._ballOver(winner, why, award) : award(winner, why);
  }
  get nickname(){ try { return sessionStorage.getItem(NICK_KEY) || ''; } catch { return this._nick || ''; } }
  // revisione B18: nickname cambiato o dimenticato (stand di nuovo libero) = visitatore nuovo: via i colpi speciali
  // imparati da quello prima (prima restavano per tutta la sessione della scheda). Il primo nickname no: chi si è allenato
  // senza nickname e poi ne sceglie uno è la stessa persona
  set nickname(v){ const prev = this.nickname; this._nick = v; try { v ? sessionStorage.setItem(NICK_KEY, v) : sessionStorage.removeItem(NICK_KEY); } catch {} if (prev && v !== prev){ this.forgetLearned(); this.visitorMatches = 0; } this.guest = false; }
  // B40: partite giocate da chi gioca adesso (sessione della pagina). notePlayed() a fine partita: true se era la sua prima
  // (nessuna partita prima in questa sessione e, con un nome, nessuna partita di oggi con lo stesso nome in classifica)
  get visitorMatches(){ try { return Math.max(0, +sessionStorage.getItem(VISITOR_MATCHES_KEY) || 0); } catch { return this._vm | 0; } }
  set visitorMatches(n){ this._vm = Math.max(0, n | 0); try { this._vm ? sessionStorage.setItem(VISITOR_MATCHES_KEY, String(this._vm)) : sessionStorage.removeItem(VISITOR_MATCHES_KEY); } catch {} }
  notePlayed(){
    this.board = freshBoard(this.board);
    const first = this.visitorMatches === 0 && !playedToday(this.board, this.nickname);
    this.visitorMatches = this.visitorMatches + 1;
    return first;
  }
  // B40: record di oggi di questo computer (colpo più forte, scambio più lungo): li aggiorna con la partita finita
  noteBest(values){ const r = noteBest(this.board, values); this.board = r.board; this._write(); return { kmh: r.kmh, scambio: r.scambio }; }
  // B38: chi gioca adesso ha scelto «Gioca come Ospite» (niente nome, fuori classifica): non gli si chiede il nome al
  // minigioco dopo. Si azzera con un nickname, con «Nuovo giocatore» e con il chiosco (nickname = '')
  get guest(){ try { return sessionStorage.getItem(GUEST_KEY) === '1'; } catch { return !!this._guest; } }
  set guest(v){ this._guest = !!v; try { v ? sessionStorage.setItem(GUEST_KEY, '1') : sessionStorage.removeItem(GUEST_KEY); } catch {} }
  playAsGuest(){ this.nickname = ''; this.guest = true; }
  _read(){ try { return freshBoard(JSON.parse(localStorage.getItem(BOARD_KEY) || 'null')); } catch { return freshBoard(null); } }
  _write(){ try { localStorage.setItem(BOARD_KEY, JSON.stringify(this.board)); } catch {} }
  _readRecords(){ try { return JSON.parse(localStorage.getItem(RECORDS_KEY) || '{}') || {}; } catch { return {}; } }
  _writeRecords(){ try { localStorage.setItem(RECORDS_KEY, JSON.stringify(this.store)); } catch {} }
  // record di chi gioca adesso (nickname di oggi)
  get records(){ return recordsFor(this.store, this.nickname); }
  top(mode, n = 10){ this.board = freshBoard(this.board); return topScores(this.board, mode, n); }
  record(mode){ return this.records[mode] || null; }
  get level(){ return levelOf(this.records.xp || 0); }
  // «Nuovo giocatore» (natpf_new_player): via i record di oggi del contenitore «Ospite» (revisione B18)
  // (B40: e le partite giocate da chi c'era, per la «Prima volta» di chi arriva)
  forgetGuest(){ this.store = dropRecords(this.store, ''); this._writeRecords(); this.visitorMatches = 0; }
  resetBoard(){ this.board = freshBoard(null); this._write(); }
  // B33: partita contro la CPU finita (natpf_match_stats → natpf_ui): nella classifica delle partite di oggi con il
  // nickname (o «Ospite»). Solo su questo computer (localStorage), come le sfide; il registro dello stand non la vede
  recordMatch({ level, won, lost, games, win }){
    // (B38: senza nome, «Ospite», fuori classifica: niente riga; restano punteggio e totale per la schermata finale)
    if (!ranked(this.nickname)){ this.board = freshBoard(this.board); return { board: this.board, rank: 0, total: matchList(this.board).length, score: matchScore({ level, won, lost }), guest: true }; }
    const r = addMatch(this.board, { nick: this.nickname, level, won, lost, games, win });
    this.board = r.board; this._write();
    return r;
  }
  // B65: partita dello stesso schermo finita: in classifica solo chi vince (decisione dell'utente del 17/11), con il valore
  // del livello Evento (×1,4); senza nome vero (vuoto, Player 1, Player 2) fuori classifica
  recordSplitWin({ nick, won, lost, games }){
    const n = String(nick ?? '').trim();
    if (!ranked(n) || /^Player [12]$/i.test(n)){ this.board = freshBoard(this.board); return { board: this.board, rank: 0, total: matchList(this.board).length, score: matchScore({ level: 'evento', won, lost }), guest: true }; }
    const r = addMatch(this.board, { nick: n, level: 'evento', won, lost, games, win: true, split: true });
    this.board = r.board; this._write();
    return r;
  }
  topMatches(n = 10){ this.board = freshBoard(this.board); return topMatches(this.board, n); }
  exportCsv(){
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + boardCsv(freshBoard(this.board))], { type: 'text/csv;charset=utf-8' }));
    a.download = `classifica-natpf-${freshBoard(this.board).day}.csv`; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  get phone(){ return this.ui.controller === 'phone'; }
  start(id){
    const c = challengeById(id), E = this.engine; if (!c) return;
    this.ui.training.active && this.ui.training.stop({ completed: false, silent: true });
    this.active = { id, c, score: 0, shots: 0, serves: 0, best: 0, streak: 0, bestStreak: 0, hits: 0, time: c.time || 0, elapsed: 0,
      wait: 2.2, over: false, last: '', lastOk: true, lives: SURVIVAL.lives, returned: 0, level: 0, ball: 0,
      chainLen: 2, chain: id === 'combo' ? comboChain(2, { phone: this.phone, chainsDone: 0, learned: this.learnedList }) : null, chainIdx: 0, stepFails: 0, chains: 0, zoneIdx: 0, zonePts: [],
      resolved: true, tick: 0 };
    E.hud.hideTitleModal(); E.hud.hideCenterBanner();
    E.setMatchFormat?.('singles'); E.isMultiplayer = false;
    E.natpfReadDir?.();   // B36.1 (revisione del B73): direzione dei colpi della scelta di oggi (la riga «minigioco» la scrive)
    E.autoPlayMode = false; E.userHasInteracted = true; E.persistentStateLock = false;
    Object.assign(E.score, { playerPoints: 0, opponentPoints: 0, playerGames: 0, opponentGames: 0, server: 'player', deuceSide: true }); E._syncScoreboardHUD();
    E._applyDifficultyTuning('casual');
    this._opponentAway(true); this.ui.training._idle();
    E.audioEngine?.setMusicContext?.('minigame');
    this.field.clear();
    if (id === 'rush') for (let i = 0; i < 4; i++) this._spawnTarget();
    if (id === 'precision') this.field.zone(PRECISION_ZONES[0]);
    E.hud.showCenterBanner(c.label, { style: 'style-start', subText: this.nickname ? `Tocca a ${this.nickname}` : c.short, durationMs: 1800 });
    setTimeout(() => this.active?.id === id && E.audioEngine?.cue?.('go'), 500);
    show(this.hud); this.paint();
  }
  _opponentAway(on){
    const o = this.engine.opponent;
    if (o?.root) o.root.visible = !on;
    if (o?.shadowBlob) o.shadowBlob.visible = !on;
    this.ui.machine?.show(on);
    // il tabellone della partita (0-0) non serve: decide il punteggio del minigioco
    if (typeof document !== 'undefined') document.body?.classList?.toggle('natpf-arcade', on);
  }
  _spawnTarget(){
    const A = this.active, lv = rushLevel(A?.elapsed || 0, A?.score || 0);
    this.field.add(rushTarget(lv, Math.random, this.field.alive.filter(t => !t.hit)));
  }
  // testo che sale dal punto dello schermo dove è successo (bersaglio, rimbalzo)
  popup(text, world, cls = ''){
    const E = this.engine; if (typeof document === 'undefined' || !E.camera || !world) return;
    let layer = $('natpf-popups');
    if (!layer){ layer = document.createElement('div'); layer.id = 'natpf-popups'; layer.className = 'natpf-popups'; document.body.appendChild(layer); }
    const v = world.clone().project(E.camera), { w, h } = viewport();
    if (v.z > 1) return;
    const el = document.createElement('div');
    el.className = `natpf-pop ${cls}`; el.textContent = text;
    el.style.left = `${((v.x + 1)/2*w).toFixed(0)}px`; el.style.top = `${((1 - v.y)/2*h).toFixed(0)}px`;
    layer.appendChild(el); setTimeout(() => el.remove?.(), 1100);
  }
  _say(text, ok = true){ const A = this.active; if (A){ A.last = text; A.lastOk = ok; } }
  // colpo del giocatore locale (dall'aptica, con l'esito previsto dell'anello)
  onShot(q, e = {}){
    const A = this.active, E = this.engine; if (!A || A.over || !q) return;
    const inCourt = q.label !== 'Fuori' && q.label !== 'Mancata' && q.label !== 'In rete', au = E.audioEngine;
    A.shots++; A.resolved = true;
    const landing = E.ball.targetLanding, at = landing ? new THREE.Vector3(landing.x, .3, landing.z) : null;
    if (A.id === 'radar'){
      if (!/SERVE/i.test(e.grade || '')) return;
      const kmh = Number(e.speedKmh) || 0;
      A.serves++; this._say(inCourt ? `${kmh} km/h` : `Fuori (${kmh} km/h)`, inCourt);
      if (inCourt && kmh > A.best){ A.best = kmh; A.score = kmh; this.popup(`${kmh} km/h`, at, 'big'); }
    } else if (A.id === 'rush'){
      A.ballOpen = true;                                     // la palla può ancora colpire un bersaglio
    } else if (A.id === 'precision'){
      const zone = PRECISION_ZONES[A.zoneIdx], pts = precisionPoints(landing, zone, inCourt);
      A.score += pts; A.zonePts.push(pts); A.ball++;
      this.field.markLanding(landing, pts >= 50);
      this._say(pts >= 90 ? `Centro! +${pts}` : pts ? `+${pts}` : inCourt ? 'Troppo lontano' : 'Fuori', pts >= 50);
      this.popup(pts ? `+${pts}` : '0', at, pts >= 90 ? 'gold' : pts >= 50 ? 'ok' : 'bad');
      au?.playArcade?.(pts ? 'target' : 'miss', { combo: Math.round(pts/20), bull: pts >= 90 });
      if (pts >= 90) au?.cue?.('perfect');
    } else if (A.id === 'combo'){
      const rec = E.natpfLastRacket, racket = rec && Math.abs(E.elapsedTime - rec.at) < .1 ? rec : null;
      const side = E.player.swingType === 'backhand' ? 'backhand' : 'forehand', lefty = this.ui.hand?.hand === 'left';
      const direction = trainingDirection({ x: landing?.x, hitX: racket?.hitX ?? E.ball.pos.x, contact: (side === 'backhand' ? -1 : 1)*(lefty ? -1 : 1) });
      const shot = racket?.out?.shot?.toLowerCase() || null, step = A.chain[A.chainIdx];
      // colpo speciale riuscito (anche se il passo era un altro): da ora può comparire nelle catene
      if (inCourt && COMBO_STEPS[shot]?.phone) this.learnShot(shot);
      if (comboStepOk(step, { side, shot, direction, inCourt })){
        if (A.failStep === A.chainIdx) A.stepFails = 0;   // il passo che non riusciva è riuscito
        const pts = comboStepPoints(A.chain.length); A.score += pts; A.chainIdx++; A.streak++;
        au?.playArcade?.('combo', { level: A.chainIdx });
        this.popup(`${COMBO_STEPS[step].label} ✓ +${pts}`, at, 'ok');
        if (A.chainIdx >= A.chain.length){
          const bonus = comboChainBonus(A.chain.length); A.score += bonus; A.chains++;
          this._say(`Catena completata! +${bonus}`); au?.cue?.(A.chain.length >= 4 ? 'superCombo' : 'combo');
          A.chainLen = Math.min(6, A.chainLen + 1); A.chain = comboChain(A.chainLen, { phone: this.phone, chainsDone: A.chains, learned: this.learnedList }); A.chainIdx = 0; A.failStep = null; A.stepFails = 0;
        } else this._say(`Ora: ${COMBO_STEPS[A.chain[A.chainIdx]].label}`);
      } else {
        this._comboMiss(inCourt ? `Serviva: ${COMBO_STEPS[step].label}` : 'Fuori: catena da capo');
        au?.playArcade?.('miss');
      }
    } else if (A.id === 'survival'){
      if (inCourt){
        A.returned++; A.score = A.returned;
        const lv = survivalLevel(A.returned);
        if (lv > A.level){ A.level = lv; au?.cue?.('level'); E.hud.showCenterBanner(`Livello ${lv + 1}`, { style: 'style-start', subText: 'Il lanciapalle accelera', durationMs: 1100 }); }
        this.popup(`${A.returned}`, at, 'ok');
      } else this._loseLife('Fuori');
    }
    this.paint();
  }
  // Combo, passo sbagliato (colpo diverso, fuori o palla persa): la catena riparte da capo, come prima. B18 (difetto 14):
  // dopo COMBO_LEARN.swapAfter errori sullo stesso passo il passo cambia (un dritto o un rovescio), invece di chiedere per
  // 90" lo stesso colpo che chi gioca non sa fare
  _comboMiss(why){
    const A = this.active; if (!A || A.id !== 'combo') return;
    A.bestStreak = Math.max(A.bestStreak, A.streak); A.streak = 0;
    const i = A.chainIdx, step = A.chain[i];
    A.stepFails = (A.failStep === i ? A.stepFails || 0 : 0) + 1; A.failStep = i;
    if (A.stepFails >= COMBO_LEARN.swapAfter){
      const next = comboSwapStep(A.chain, i);
      A.chain = A.chain.map((k, j) => j === i ? next : k); A.stepFails = 0;
      this._say(`Cambiamo: al posto di ${COMBO_STEPS[step].label}, ${COMBO_STEPS[next].label}`, false);
    } else this._say(why, false);
    A.chainIdx = 0;
  }
  // colpi speciali imparati da chi gioca adesso (riusciti nell'allenamento o in una sfida): solo questi compaiono nelle
  // catene della Combo (B18). Restano per la sessione della pagina (come il nickname); forgetLearned li toglie
  // (visitatore nuovo)
  get learned(){ if (!this._learned){ let a = []; try { a = JSON.parse(sessionStorage.getItem(LEARNED_KEY) || '[]'); } catch {} this._learned = new Set(Array.isArray(a) ? a : []); } return this._learned; }
  get learnedList(){ return [...this.learned]; }
  learnShot(shot){
    if (!COMBO_STEPS[shot]?.phone || this.learned.has(shot)) return;
    this.learned.add(shot); try { sessionStorage.setItem(LEARNED_KEY, JSON.stringify(this.learnedList)); } catch {}
  }
  forgetLearned(){ this._learned = new Set(); try { sessionStorage.removeItem(LEARNED_KEY); } catch {} }
  _loseLife(why){
    const A = this.active; if (!A || A.id !== 'survival') return;
    A.lives = Math.max(0, A.lives - 1); this._say(`${why}: ${A.lives ? `${A.lives} ${A.lives === 1 ? 'vita' : 'vite'}` : 'game over'}`, false);
    this.engine.audioEngine?.playArcade?.('miss');
    if (A.lives === 1) this.engine.audioEngine?.cue?.('last');
  }
  _ballOver(winner, why, award){
    const A = this.active, E = this.engine;
    // palla del lanciapalle non presa
    if (!A.resolved && E.ball.lastHitter === 'opponent'){
      if (A.id === 'survival') this._loseLife('Palla persa');
      else if (A.id === 'combo') this._comboMiss('Palla persa: catena da capo');
      else if (A.id === 'precision'){ A.zonePts.push(0); A.ball++; this._say('Palla persa', false); }
      else if (A.id === 'rush'){ A.streak = 0; this._say('Palla persa', false); }
    }
    // Target Rush: palla colpita che non ha preso nessun bersaglio, la combo si azzera
    if (A.id === 'rush' && A.ballOpen){ A.ballOpen = false; if (A.streak) this._say('Mancato: combo azzerata', false); A.bestStreak = Math.max(A.bestStreak, A.streak); A.streak = 0; }
    E.phase = 'POINT_OVER'; E.phaseTimer = 0; E.ball.inPlay = false;
    E.pendingUserSwing = E.pendingP2Swing = E.pendingServeSwing = null;
    if (A.id === 'radar' && A.serves >= 3) return this.finish();
    if (A.id === 'survival' && A.lives <= 0) return this.finish();
    if (A.id === 'precision'){
      if (A.ball >= PRECISION_ZONES.length) return this.finish();
      A.zoneIdx = A.ball; this.field.zone(PRECISION_ZONES[A.zoneIdx]);
      if (A.zoneIdx === PRECISION_ZONES.length - 1) E.audioEngine?.cue?.('last');
    }
    A.wait = A.id === 'survival' ? Math.max(.55, .95 - A.level*.05) : .9; this.paint();
  }
  _next(){
    const A = this.active, E = this.engine, T = this.ui.training, M = this.ui.machine;
    if (A.id === 'radar'){ E.score.server = 'player'; E._setupPointServe({ showBanner: false }); return; }
    A.resolved = false; A.ballOpen = false;
    let side = Math.random() < .5 ? 'forehand' : 'backhand', profile = null;
    if (A.id === 'rush') profile = feedForLevel(rushLevel(A.elapsed, A.score));
    if (A.id === 'precision') profile = { id: 'rally', flight: 1.2, spin: 10 };
    if (A.id === 'combo'){ side = COMBO_STEPS[A.chain[A.chainIdx]].feed; profile = { id: 'rally', flight: 1.2, spin: 10 }; }
    if (A.id === 'survival'){ profile = feedForLevel(A.level/SURVIVAL.maxLevel); M?.moveTo((Math.random() - .5)*2*Math.min(3.4, 1 + A.level*.4)); }
    T._feed(side, { profile });
  }
  tick(dt){
    const A = this.active; if (!A || A.over) return;
    const E = this.engine;
    const o = E.opponent; if (o){ o.pos.set(0, 0, -40); o.targetPos.copy(o.pos); }
    this.ui.machine?.tick(dt);
    if (E.phase === 'POINT_OVER') E.phaseTimer = 0;
    const ballLive = E.phase === 'RALLY' && E.ball.inPlay;
    if (A.wait > 0 && !ballLive && !(A.id === 'radar' && /SERVE/.test(E.phase))){ A.wait -= dt; if (A.wait <= 0) this._next(); }
    A.elapsed += dt;
    if (A.time > 0){
      const before = Math.ceil(A.time);
      A.time = Math.max(0, A.time - dt);
      // ultimi 5 secondi: il timer batte
      if (Math.ceil(A.time) !== before && A.time <= 5 && A.time > 0) E.audioEngine?.playArcade?.('tick', { urgent: A.time <= 3 });
      if (A.time <= 0){ E.audioEngine?.cue?.('time'); return this.finish(); }
    }
    if (A.id === 'rush'){
      for (const h of this.field.tick(dt)){
        A.streak++; A.hits++; A.bestStreak = Math.max(A.bestStreak, A.streak); A.ballOpen = false;
        const mult = comboMultiplier(A.streak - 1), pts = h.points*mult*(h.target.gold ? 2 : 1);
        A.score += pts;
        if (h.target.gold){ A.time += 5; }
        this.popup(`+${pts}${mult > 1 ? ` ×${mult}` : ''}`, h.at, h.target.gold ? 'gold' : h.zone === 'centro' ? 'big' : 'ok');
        this._say(h.target.gold ? `Bersaglio d’oro! +${pts} · +5"` : h.zone === 'centro' ? `Centro! +${pts}` : `+${pts}`);
        E.audioEngine?.playArcade?.('target', { combo: A.streak, bull: h.zone === 'centro' });
        if ([3, 6, 9].includes(A.streak)) E.audioEngine?.cue?.(A.streak >= 6 ? 'superCombo' : 'combo');
        else if (h.zone === 'centro') E.audioEngine?.cue?.('bullseye');
        setTimeout(() => this.active === A && this._spawnTarget(), 650);
      }
      // a livello alto un bersaglio in più
      if (this.field.alive.length < (rushLevel(A.elapsed, A.score) > .5 ? 5 : 4) && !A.spawnWait){ A.spawnWait = true; setTimeout(() => { A.spawnWait = false; this.active === A && this._spawnTarget(); }, 900); }
    } else this.field.tick(dt);
    if ((A.tick += dt) > .1){ A.tick = 0; this.paint(); }
  }
  finish(){
    const A = this.active, E = this.engine; if (!A || A.over) return;
    A.over = true; A.bestStreak = Math.max(A.bestStreak, A.streak);
    const nick = this.nickname || GUEST, inRank = ranked(this.nickname);
    // (B38: senza nome, «Ospite», fuori classifica; record e medaglie restano nel contenitore «Ospite» di oggi)
    let r;
    if (inRank){ r = addScore(this.board, A.id, nick, A.score); this.board = r.board; this._write(); }
    else { this.board = freshBoard(this.board); r = { rank: 0, total: topScores(this.board, A.id, Infinity).length }; }
    const rec = recordGame(this.records, A.id, A.score); this.store = putRecords(this.store, nick, rec.records); this._writeRecords();
    this.active = null; this._restore();
    Object.assign(E.score, { playerPoints: 0, opponentPoints: 0, playerGames: 0, opponentGames: 0, server: 'player', deuceSide: true });
    E._syncScoreboardHUD(); E.hud.hideCenterBanner();
    E._setupMidRallyShowcase({}); E.autoPlayMode = true; E.userHasInteracted = false;
    E.hud.showTitleModal();
    const au = E.audioEngine;
    if (rec.medal){ au?.playArcade?.('medal', { tier: rec.medal }); setTimeout(() => au?.cue?.(rec.medal), 900); }
    if (rec.isRecord && rec.prevBest != null) setTimeout(() => au?.cue?.('record'), 2100);
    const stats = A.id === 'rush' ? [`${A.hits} bersagli`, `combo migliore ${A.bestStreak}`, `${A.shots} colpi`]
      : A.id === 'precision' ? [`${A.zonePts.filter(p => p >= 50).length} zone su ${PRECISION_ZONES.length}`, `migliore ${Math.max(0, ...A.zonePts)}`]
      : A.id === 'combo' ? [`${A.chains} catene complete`, `serie migliore ${A.bestStreak}`]
      : A.id === 'survival' ? [`livello ${A.level + 1}`, `${A.returned} palle rimandate`]
      : [`${A.serves} servizi`];
    this.ui.flow?.showResult({ id: A.id, label: A.c.label, unit: A.c.unit, score: A.score, rank: r.rank, total: r.total, nick, guest: !inRank,
      medal: rec.medal, isRecord: rec.isRecord, prevBest: rec.prevBest, best: rec.records[A.id].best, xp: rec.xp, level: levelOf(rec.records.xp), stats });
  }
  // interrotta dalla pausa («Torna al menu»): nessun risultato, ma il motore torna com'era
  abort(){
    if (!this.active) return;
    this.active.over = true; this.active = null; this._restore();
  }
  _restore(){
    const E = this.engine;
    if (E.audioEngine?.musicContext === 'minigame') E.audioEngine.musicContext = null;
    show(this.hud, false); this.paintDemo(null); this.field.clear(); this._opponentAway(false);
    E.natpfTimeScale = 1; E.pendingUserSwing = E.pendingP2Swing = E.pendingServeSwing = null;
    E.opponent.pos.set(-1.35, 0, -11.89); E.opponent.targetPos.copy(E.opponent.pos);
    // la CPU scelta nel menu (anche Leggenda); il 1v1 qui non c'è, i minigiochi sono contro la CPU o il lanciapalle
    E._applyDifficultyTuning(['pro', 'leggenda', 'bambini', 'evento'].includes(E.hud.selectedDifficulty) ? E.hud.selectedDifficulty : 'casual');
    if (Number.isFinite(E.hud.selectedGamesToWin)) E.matchConfig.gamesToWin = E.hud.selectedGamesToWin;
  }
  paint(){
    const A = this.active; if (!A || !this.hud) return;
    const time = A.time > 0 ? `<span class="ch-time ${A.time <= 10 ? 'urgent' : ''}">${Math.ceil(A.time)}"</span>` : '';
    const main = A.id === 'radar' ? `${A.best || 0}<small>km/h</small>` : `${A.score}<small>${A.c.unit}</small>`;
    let extra = '', sub = '';
    if (A.id === 'rush'){ const m = comboMultiplier(Math.max(0, A.streak - 1) + 1); extra = `<span class="ch-combo" data-on="${A.streak >= 3}">Combo ${A.streak} · ×${m}</span>`; sub = 'Centro 50 · anello 30 · bordo 10'; }
    if (A.id === 'precision'){ sub = `Palla ${Math.min(A.ball + 1, PRECISION_ZONES.length)} di ${PRECISION_ZONES.length} · ${PRECISION_ZONES[A.zoneIdx].label}`; }
    if (A.id === 'combo') extra = `<ol class="ch-chain">${A.chain.map((k, i) => `<li class="${i < A.chainIdx ? 'done' : i === A.chainIdx ? 'on' : ''}">${COMBO_STEPS[k].label}</li>`).join('')}</ol>`;
    if (A.id === 'survival'){ extra = `<span class="ch-lives" aria-label="${A.lives} vite">${'<i class="on"></i>'.repeat(A.lives)}${'<i></i>'.repeat(SURVIVAL.lives - A.lives)}</span>`; sub = `Livello ${A.level + 1} · prossimo a ${(A.level + 1)*SURVIVAL.perLevel}`; }
    if (A.id === 'radar') sub = `Servizio ${Math.min(3, A.serves + 1)} di 3`;
    const rec = this.records[A.id]?.best;
    const html = `<span class="ch-kicker">${A.c.label}${this.nickname ? ` · ${esc(this.nickname)}` : ''}</span><b class="ch-score">${main}</b>${time}${extra}${sub ? `<span class="ch-sub">${sub}</span>` : ''}${rec != null ? `<span class="ch-best">Record ${rec} ${A.c.unit}</span>` : ''}${A.last ? `<span class="ch-last" data-ok="${A.lastOk}">${A.last}</span>` : ''}`;
    // solo se cambia (regione «aria-live»)
    if (html !== this.hudHtml){ this.hudHtml = html; this.hud.innerHTML = html; }
    this.paintDemo(A);
  }
  // B18 (difetto 14): nella Combo, quando il passo chiesto non è un dritto o un rovescio (incrociato, lungolinea, un colpo
  // speciale già imparato), accanto al riquadro l'animazione del gesto (la stessa del tutorial, natpf_gesture_demo)
  paintDemo(A = this.active){
    const box = typeof document !== 'undefined' ? $('natpf-challenge-demo') : null;
    const step = A?.id === 'combo' && !A.over ? A.chain[A.chainIdx] : null, want = step && !COMBO_BASIC.includes(step) && GESTURES[step] ? step : null;
    if (!box || want === this.demoStep) return;
    this.demoStep = want;
    const demo = getGestureDemo('combo');
    if (!want){ show(box, false); demo.stop?.(); return; }
    show(box, true);
    demo.mount(box.querySelector('.cd-stage'));
    if (demo.available) demo.setSize(320, 320);   // figura intera (sotto 320 px la modalità compatta: solo avambraccio); il CSS la riduce
    demo.play(want, { hand: this.ui.hand?.hand || 'right', speed: 'auto' });
    const t = box.querySelector('.cd-title'); if (t) t.textContent = COMBO_STEPS[step].label;
  }
}
