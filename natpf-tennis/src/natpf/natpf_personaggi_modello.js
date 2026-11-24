// B83 · Personaggi di Tennis Simulator nel modello 3D «toy» (natpf_character.js). Un aspetto (natpf_personaggi_generici.js:
// corpo, abbigliamento, racchetta, manico) si applica a un attore già montato:
//   · colori: le stesse «slot» dei Classici (pelle, capelli, polo, colletto, pantaloncini, fascia, polsini, calze,
//     scarpe, suola), con i materiali condivisi del personaggio (uno per colore e tipo);
//   · forma: scala del modello (altezza, larghezza) e spessore di braccia e gambe, entro i limiti di FORME. La racchetta
//     non è nel modello e la mano destra la segue in ogni caso (player_body_animation: la mano va dove sta l'impugnatura);
//   · pezzi: capelli (geometria scambiata tra un piccolo insieme condiviso), cappellino o visiera, occhiali, colletto o
//     girocollo, motivo della maglia, gonna, maniche, polsini, calze alte, impugnatura con l'overgrip. Le geometrie si
//     costruiscono una volta sola per tutti; ogni attore ha al più quattro mesh in più (copricapo, lenti, montatura,
//     motivo), create la prima volta che serve e poi solo accese, spente o vestite di un altro materiale: niente oggetti
//     nuovi a ogni fotogramma (si applica solo quando l'aspetto cambia).
// Tornando a un Classico (prove, cambio di edizione) tutto torna com'era: geometrie, scala, pezzi accesi, racchetta.
// La fiera non passa mai di qui (natpf_personaggi.castLooks dà solo Classici o Lob & Drop): niente mesh in più, niente
// materiali nuovi, disegno identico.
// Regola: SOLO L'ASPETTO. Niente di quello che c'è qui entra nel gioco (posizioni, racchetta del motore, colpi).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { personaggioGenerico, CARNAGIONI, FORME } from './natpf_personaggi_generici.js';

const hex = s => parseInt(String(s).slice(1), 16);
// colore più scuro (k: quanto verso il nero) o più chiaro (verso il bianco)
export function scurisci(c, k){ const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255, f = v => Math.max(0, Math.min(255, Math.round(v*(1 - k)))); return (f(r) << 16) | (f(g) << 8) | f(b); }

// Colori delle «slot» di un personaggio (come CHARACTER_LOOKS), più lo spessore delle sopracciglia. Una volta per id.
const LOOKS = new Map();
export function lookGenerico(id){
  if (LOOKS.has(id)) return LOOKS.get(id);
  const p = personaggioGenerico(id);
  if (!p) return null;
  const { corpo, abbigliamento: A } = p.aspetto;
  const capelli = hex(corpo.capelli.colore), maglia = hex(A.maglia.colore);
  const look = Object.freeze({
    skin: hex(CARNAGIONI[corpo.carnagione]), hair: capelli,
    // sopracciglia: il colore dei capelli più scuro (con i capelli grigi un grigio scuro)
    brow: scurisci(capelli, .42), polo: maglia, collar: hex(A.maglia.rifiniture), placket: scurisci(maglia, .06), button: hex(A.maglia.rifiniture),
    shorts: hex(A.basso.colore), band: hex(A.testa.colore), wristR: hex(A.polsini.colore), wristL: hex(A.polsini.colore),
    socks: hex(A.calze.colore), shoe: hex(A.scarpe.colore), sole: hex(A.scarpe.suola),
    browScale: Object.freeze(corpo.viso.sopracciglia === 'sottili' ? [1.04, 1.1, 1] : corpo.viso.sopracciglia === 'folte' ? [1.22, 2.15, 1.15] : [1.12, 1.6, 1.1]),
    generico: id,
  });
  LOOKS.set(id, look);
  return look;
}

/* ---------- geometrie condivise (una volta sola) ---------- */
const H = { rx: 0.27, ry: 0.245, rz: 0.235, cy: 0.18 };   // testa del personaggio (natpf_character.HEAD)
const DEPTH = 0.78;                                        // busto schiacciato davanti-dietro (natpf_character)
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
function place(geo, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}){
  _q.setFromEuler(_e.set(r[0], r[1], r[2]));
  return geo.applyMatrix4(_m.compose(_p.set(p[0], p[1], p[2]), _q, _s.set(s[0], s[1], s[2])));
}
const sphere = (opts, w = 14, h = 10) => place(new THREE.SphereGeometry(1, w, h), opts);
const lathe = (pts, scaleZ = 1, segments = 32) => place(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segments), { s: [1, 1, scaleZ] });
// fonde i pezzi in una geometria sola (tutti indicizzati o tutti no)
function merge(list){
  const parts = list.map(g => (g.index ? g.toNonIndexed() : g));
  for (const g of parts) for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  const out = mergeGeometries(parts);
  list.forEach(g => g.dispose()); parts.forEach(g => g.dispose());
  return out;
}

const { rx, ry, rz, cy } = H;
// calotta liscia e volume su nuca e lati (come i capelli dei Classici, senza i ciuffi in cima), più la nuca: i capelli
// dei Classici lasciano la pelle nella metà bassa della testa vista da dietro; qui scendono fin sopra il collo (resta
// dentro la testa davanti e ai lati: il viso e le orecchie restano liberi)
const guscio = () => [
  place(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI*2, 0, Math.PI/3), { p: [0, cy + 0.01, -0.004], s: [rx + 0.02, ry + 0.035, rz + 0.027] }),
  sphere({ p: [0, cy + 0.055, -0.03], s: [rx + 0.008, 0.2, rz] }, 32, 20),
  sphere({ p: [0, cy - 0.035, -0.055], s: [rx - 0.004, 0.185, rz + 0.005] }, 24, 14),
];
// ciuffi in cima dei capelli corti (gli stessi dei Classici)
const ciuffiCorti = () => [
  [0, 0.285, 0.0, 0.22, 0.12, 0.2], [-0.12, 0.265, 0.07, 0.14, 0.1, 0.13], [0.12, 0.265, 0.07, 0.14, 0.1, 0.13],
  [-0.055, 0.25, 0.135, 0.12, 0.085, 0.1], [0.06, 0.245, 0.13, 0.12, 0.085, 0.1],
  [0, 0.255, -0.11, 0.19, 0.11, 0.15], [-0.17, 0.2, -0.04, 0.11, 0.1, 0.13], [0.17, 0.2, -0.04, 0.11, 0.1, 0.13],
].map(([x, y, z, sx, sy, sz]) => sphere({ p: [x, cy + y, z], s: [sx, sy, sz] }, 14, 10));
// ricci: piccole sfere sulla calotta; sotto il cappellino solo quelli più in basso (nuca e lati). Il viso resta libero.
function ricci(soloBassi){
  const out = [], anelli = [[0, 1], [0.38, 6], [0.72, 10], [1.02, 12], [1.3, 12], [1.55, 10]];
  for (const [t, n] of anelli) for (let i = 0; i < n; i++){
    const f = i/n*Math.PI*2 + t*1.7, x = Math.sin(t)*Math.sin(f)*(rx + 0.03), y = cy + 0.03 + Math.cos(t)*(ry + 0.035), z = Math.sin(t)*Math.cos(f)*(rz + 0.03) - 0.015;
    if (z > 0.02 && y < cy + 0.17) continue;                 // fronte e viso liberi
    if (soloBassi && y > cy + 0.08) continue;
    out.push(sphere({ p: [x, y, z], s: [0.062, 0.058, 0.062] }, 9, 7));
  }
  return out;
}
const CAPELLI = {
  // [parti in cima (tolte sotto il cappellino), parti che restano]
  corti: () => [ciuffiCorti(), guscio()],
  ciuffo: () => [[sphere({ p: [0, cy + 0.29, 0.1], s: [0.17, 0.11, 0.12] }), sphere({ p: [-0.085, cy + 0.275, 0.125], s: [0.1, 0.08, 0.09] }),
    sphere({ p: [0.085, cy + 0.27, 0.12], s: [0.1, 0.08, 0.09] }), sphere({ p: [0, cy + 0.265, -0.05], s: [0.2, 0.1, 0.18] })], guscio()],
  // rasati: un guscio sottile vicino alla testa, inclinato (attaccatura alta sulla fronte, bassa sulla nuca)
  rasati: () => [[], [place(new THREE.SphereGeometry(1, 32, 14, 0, Math.PI*2, 0, Math.PI*0.56), { p: [0, cy, 0], r: [-0.68, 0, 0], s: [rx + 0.007, ry + 0.009, rz + 0.007] })]],
  ricci: () => [ricci(false), [...guscio(), ...ricci(true)]],
  // afro: volume grande in cima e ai lati; sotto il cappellino restano solo i lati bassi e il volume sulla nuca
  afro: () => [[sphere({ p: [0, cy + 0.2, -0.03], s: [0.31, 0.2, 0.28] }, 18, 12), sphere({ p: [0, cy + 0.245, 0.08], s: [0.25, 0.09, 0.14] }, 16, 10),
    ...[-1, 1].map(s => sphere({ p: [s*0.2, cy + 0.1, -0.07], s: [0.14, 0.17, 0.2] }, 16, 12))],
    [...guscio(), ...[-1, 1].map(s => sphere({ p: [s*0.2, cy - 0.01, -0.07], s: [0.13, 0.15, 0.19] }, 16, 12)), sphere({ p: [0, cy, -0.13], s: [0.27, 0.2, 0.19] }, 18, 12)]],
  // coda di cavallo: elastico e coda dietro la nuca, sopra il colletto
  // (abbastanza in basso da uscire sotto il cappellino, come nei cappellini veri)
  coda: () => [[], [...guscio(), sphere({ p: [0, cy + 0.07, -0.268], s: [0.05, 0.05, 0.04] }, 10, 8),
    ...[[0.05, -0.305, 0.072, 0.07, 0.068], [-0.04, -0.322, 0.066, 0.08, 0.062], [-0.13, -0.315, 0.056, 0.072, 0.054], [-0.205, -0.3, 0.044, 0.056, 0.044]]
      .map(([y, z, sx, sy, sz]) => sphere({ p: [0, cy + y, z], s: [sx, sy, sz] }, 12, 10))]],
  chignon: cappello => [[sphere({ p: [0, cy + 0.235, -0.16], s: [0.105, 0.095, 0.1] }, 14, 10)],
    // sotto il cappellino lo chignon scende sulla nuca
    [...guscio(), ...(cappello ? [sphere({ p: [0, cy + 0.04, -0.27], s: [0.095, 0.085, 0.08] }, 14, 10)] : [])]],
  // treccine: sottili file di perle dalla nuca fin sopra il colletto
  treccine: () => [[], [...guscio(), ...[-0.18, -0.12, -0.06, 0, 0.06, 0.12, 0.18].flatMap(x => {
    const zb = -0.03 - rz*Math.sqrt(Math.max(0, 1 - (x/(rx + 0.008))**2)) - 0.006;
    return [[0.04, 0.03], [-0.03, 0.028], [-0.1, 0.026], [-0.165, 0.024]].map(([y, r], k) => sphere({ p: [x*(1 + k*0.04), cy + y, zb - k*0.004], s: [r, r*1.3, r] }, 8, 6));
  })]],
  // caschetto: lati fino alla mascella e frangia sopra le sopracciglia
  caschetto: () => [[sphere({ p: [0, cy + 0.2, 0.13], s: [0.24, 0.07, 0.12] })],
    [...guscio(), ...[-1, 1].map(s => sphere({ p: [s*0.215, cy, -0.02], s: [0.085, 0.2, 0.2] }, 14, 12)), sphere({ p: [0, cy, -0.1], s: [0.27, 0.2, 0.18] }, 18, 12)]],
  calvo: () => [[], []],
};
const HAIR = new Map();
// geometria dei capelli per taglio (con o senza cappellino); null per «calvo»
export function geometriaCapelli(taglio, cappello){
  const k = `${taglio}|${cappello ? 1 : 0}`;
  if (HAIR.has(k)) return HAIR.get(k);
  const [cima, resto] = (CAPELLI[taglio] || CAPELLI.corti)(cappello);
  const parti = cappello ? (cima.forEach(g => g.dispose()), resto) : [...cima, ...resto];
  const g = parti.length ? merge(parti) : null;
  if (g) g.userData.armNubsTucked = g.userData.normalsVerified = true;
  HAIR.set(k, g);
  return g;
}

let GEO = null;
function geometrie(){
  if (GEO) return GEO;
  // fascia dei Classici, un po' più larga e bassa: la visiera
  const anello = lathe([[0.258, -0.027], [0.272, -0.029], [0.281, -0.018], [0.283, 0], [0.281, 0.018], [0.272, 0.029], [0.258, 0.027]], 0.93, 40);
  const tesa = (p, s, r) => place(new THREE.CylinderGeometry(1, 1, 0.014, 28), { p, s, r: [r, 0, 0] });
  GEO = {
    // cappellino: calotta sopra i capelli (che sotto sono senza ciuffi) e tesa in avanti
    cappellino: merge([
      place(new THREE.SphereGeometry(1, 28, 10, 0, Math.PI*2, 0, Math.PI/2), { p: [0, cy + 0.12, -0.01], s: [rx + 0.022, 0.21, rz + 0.03] }),
      tesa([0, cy + 0.125, 0.272], [0.17, 1, 0.14], 0.2),
      sphere({ p: [0, cy + 0.33, -0.01], s: [0.022, 0.012, 0.022] }, 8, 6),
    ]),
    visiera: merge([place(anello, { p: [0, cy + 0.145, -0.008], r: [0.05, 0, 0] }), tesa([0, cy + 0.13, 0.29], [0.15, 1, 0.12], 0.26)]),
    // occhiali sportivi: lente avvolgente davanti agli occhi (segue l'ovale della testa) e montatura sopra, fino alle orecchie
    lenti: place(new THREE.CylinderGeometry(0.284, 0.284, 0.054, 24, 1, true, -0.78, 1.56), { p: [0, cy + 0.034, 0], s: [1, 1, 0.87] }),
    montatura: merge([
      place(new THREE.CylinderGeometry(0.29, 0.29, 0.012, 24, 1, true, -0.8, 1.6), { p: [0, cy + 0.064, 0], s: [1, 1, 0.87] }),
      ...[-1, 1].map(s => place(new THREE.CylinderGeometry(0.281, 0.281, 0.01, 10, 1, true, s > 0 ? 0.78 : -1.58, 0.8), { p: [0, cy + 0.05, 0], s: [1, 1, 0.87] })),
    ]),
    // girocollo (maglietta, canotta, vestito) al posto del colletto della polo
    girocollo: lathe([[0.132, 0.562], [0.12, 0.584], [0.096, 0.6], [0.074, 0.598], [0.066, 0.584]], DEPTH + 0.02),
    // motivi della maglia: anelli appena fuori dal busto, che ne seguono il profilo
    fascia: lathe([[0.226, 0.266], [0.236, 0.27], [0.2375, 0.32], [0.236, 0.37], [0.226, 0.374]], DEPTH),
    righe: merge([0.2, 0.29].map(y => lathe([[0.224, y - 0.016], [0.234, y - 0.013], [0.2345, y + 0.013], [0.224, y + 0.016]], DEPTH))),
    bordo: lathe([[0.214, 0.076], [0.232, 0.082], [0.2315, 0.122], [0.22, 0.127]], DEPTH),
    // gonna: dalla vita, svasata
    gonna: lathe([[0.001, -0.165], [0.2, -0.168], [0.275, -0.172], [0.283, -0.158], [0.256, -0.07], [0.228, 0.03], [0.206, 0.1], [0.196, 0.15]], DEPTH),
    // manico con l'overgrip: un po' più grosso e con il nastro a spirale (anelli sottili)
    overgrip: merge([
      place(new THREE.CylinderGeometry(0.0236, 0.0236, 0.18, 10), { p: [0, 0.112, 0], r: [0, Math.PI/10, 0] }),
      place(new THREE.CylinderGeometry(0.019, 0.022, 0.02, 8), { p: [0, 0.21, 0], r: [0, Math.PI/8, 0] }),
      ...[0.04, 0.07, 0.1, 0.13, 0.16, 0.19].map(y => place(new THREE.TorusGeometry(0.0238, 0.0026, 4, 12), { p: [0, y, 0], r: [Math.PI/2 + 0.22, 0, 0] })),
    ]),
  };
  for (const g of Object.values(GEO)) g.userData.armNubsTucked = g.userData.normalsVerified = true;
  return GEO;
}
// per le prove: le geometrie condivise (si costruiscono una volta sola)
export const geometrieGeneriche = () => geometrie();

/* ---------- applicazione a un attore ---------- */
const cerca = (root, name) => { let f = null; root?.traverse(o => { if (!f && o.name === name) f = o; }); return f; };
function nuova(parent, name, cast = false){
  const m = new THREE.Mesh(undefined, undefined);
  m.name = name; m.visible = false;
  m.castShadow = cast; m.receiveShadow = true;
  m.userData.natpfMaterial = true; m.userData.natpfGenerico = true;
  m.userData.staticBrowsTucked = m.userData.staticEyesTucked = true;
  parent.add(m);
  return m;
}
// pezzi dell'attore e i valori di prima (per tornare a un Classico): una volta per attore
function prepara(actor){
  const model = actor.model, L = actor.natpfLimbs, head = actor.parts?.head || cerca(model, 'Head'), torso = actor.parts?.torso || cerca(model, 'Torso');
  const capelli = cerca(head, 'NatpfCapelli'), colletto = cerca(torso, 'NatpfColletto'), pantaloncini = cerca(torso, 'NatpfPantaloncini');
  const S = {
    capelli, fascia: cerca(head, 'NatpfFascia'), colletto, pantaloncini,
    abbottonatura: cerca(torso, 'NatpfAbbottonatura'), bottoni: cerca(torso, 'NatpfBottoni'),
    copricapo: nuova(head, 'NatpfCopricapo', true), lenti: nuova(head, 'NatpfOcchialiLenti'), montatura: nuova(head, 'NatpfOcchialiMontatura'),
    motivo: nuova(torso, 'NatpfMotivo'),
    base: { capelli: capelli?.geometry || null, colletto: colletto?.geometry || null, pantaloncini: pantaloncini?.geometry || null,
      scala: (actor.rig?.baseModelScale || model.scale).clone(), contenitore: L?.container.scale.x || 1 },
    braccia: (L?.arms || []).map(a => ({ a, manica: a.upper.group.children.find(c => /^NatpfManica/.test(c.name)), spalla: a.upper.group.children.find(c => /^NatpfSpallaPolo/.test(c.name)),
      polsino: a.fore.group.children.find(c => /^NatpfPolsino/.test(c.name)) })),
    gambe: (L?.legs || []).map(l => {
      const calza = l.shin.group.children.find(c => /^NatpfCalza/.test(c.name)), extra = l.shin.extras.find(x => x.mesh === calza);
      return { l, orlo: l.thigh.group.children.find(c => /^NatpfOrlo/.test(c.name)), calza, extra, offset: extra?.offset ?? 0 };
    }),
    racchetta: null,
  };
  const R = actor.racketMesh;
  if (R){
    const parti = {}; R.traverse(o => { if (/^Natpf(Telaio|Gola|Manico|Fondello|Corde)$/.test(o.name)) parti[o.name.slice(5)] = o; });
    S.racchetta = { parti, materiali: Object.fromEntries(Object.entries(parti).map(([k, o]) => [k, o.material])), manico: parti.Manico?.geometry || null };
  }
  return S;
}
const CORDE = new Map();
const materialeCorde = c => { if (!CORDE.has(c)) CORDE.set(c, new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.9 })); return CORDE.get(c); };
// spessore di un segmento di braccio o gamba e dei suoi pezzi (come le mascotte, natpf_lob_drop.applyMascot)
function spessore(seg, k){ seg.thick = k; for (const c of seg.group.children) if (c !== seg.body && c.isMesh) c.scale.setScalar(k); }
const ALTA = { scala: 1.75, offset: 0.08 };   // calze alte: più lunghe sullo stinco (sotto il ginocchio)

// Veste l'attore con il personaggio id (le slot dei colori le ha già messe applyNatpfLook). toyMaterial: i materiali del
// personaggio (natpf_character). true se l'ha applicato.
export function applicaPersonaggio(actor, id, { toyMaterial } = {}){
  const p = personaggioGenerico(id);
  if (!p || !actor?.model) return false;
  const S = actor.natpfGenerico || (actor.natpfGenerico = prepara(actor)), G = geometrie();
  const { corpo, abbigliamento: A, racchetta, manico } = p.aspetto, look = lookGenerico(id);
  // forma: scala del modello (il rig del corpo la tiene come base e ci mette sopra lo schiacciamento dei salti) e arti
  const F = FORME[corpo.forma] || FORME.media, b = S.base.scala;
  actor.rig?.baseModelScale?.set(b.x*F.larghezza, b.y*F.altezza, b.z*F.larghezza);
  actor.model.scale.set(b.x*F.larghezza, b.y*F.altezza, b.z*F.larghezza);
  const L = actor.natpfLimbs;
  if (L) L.container.scale.setScalar(S.base.contenitore*F.altezza);
  // testa: capelli, copricapo, occhiali
  const testa = A.testa.tipo, cappello = testa === 'cappellino';
  if (S.capelli){
    const g = geometriaCapelli(corpo.capelli.taglio, cappello);
    if (g){ S.capelli.geometry = g; S.capelli.visible = true; } else S.capelli.visible = false;
  }
  if (S.fascia) S.fascia.visible = testa === 'fascia';
  S.copricapo.visible = cappello || testa === 'visiera';
  if (S.copricapo.visible){ S.copricapo.geometry = cappello ? G.cappellino : G.visiera; S.copricapo.material = toyMaterial(look.band, 'cloth'); }
  const occhiali = A.occhiali.tipo === 'sportivi';
  S.lenti.visible = S.montatura.visible = occhiali;
  if (occhiali){ S.lenti.geometry = G.lenti; S.lenti.material = toyMaterial(0x18202c, 'graphite'); S.montatura.geometry = G.montatura; S.montatura.material = toyMaterial(hex(A.occhiali.colore), 'cloth'); }
  // busto: colletto della polo o girocollo, abbottonatura solo sulla polo, motivo, pantaloncini o gonna
  const polo = A.maglia.tipo === 'polo', senzaManiche = A.maglia.tipo === 'canotta' || A.maglia.tipo === 'vestito';
  if (S.colletto) S.colletto.geometry = polo ? S.base.colletto : G.girocollo;
  if (S.abbottonatura) S.abbottonatura.visible = polo;
  if (S.bottoni) S.bottoni.visible = polo;
  const motivo = A.maglia.motivo;
  S.motivo.visible = motivo !== 'tinta';
  if (S.motivo.visible){ S.motivo.geometry = G[motivo]; S.motivo.material = toyMaterial(hex(A.maglia.coloreMotivo), 'cloth'); }
  const gonna = A.basso.tipo === 'gonna';
  if (S.pantaloncini) S.pantaloncini.geometry = gonna ? G.gonna : S.base.pantaloncini;
  // braccia: maniche (non con canotta e vestito: spalle nude), polsini
  const pelle = toyMaterial(look.skin, 'skin');
  for (const { a, manica, spalla, polsino } of S.braccia){
    if (manica) manica.visible = !senzaManiche;
    if (spalla && senzaManiche) spalla.material = pelle;
    // (a.sign < 0: il braccio destro, quello della racchetta)
    const tipo = A.polsini.tipo;
    if (polsino) polsino.visible = tipo === 'entrambi' || (tipo === 'destro' && a.sign < 0) || (tipo === 'sinistro' && a.sign > 0);
    spessore(a.upper, F.arti); spessore(a.fore, F.arti);
  }
  // gambe: orlo dei pantaloncini (non con la gonna), calze corte, alte o invisibili
  for (const { l, orlo, calza, extra, offset } of S.gambe){
    spessore(l.thigh, F.arti); spessore(l.shin, F.arti);
    if (orlo) orlo.visible = !gonna;
    if (calza){
      calza.visible = A.calze.tipo !== 'invisibili';
      const alta = A.calze.tipo === 'alte';
      calza.scale.set(F.arti, F.arti*(alta ? ALTA.scala : 1), F.arti);
      if (extra) extra.offset = alta ? ALTA.offset : offset;
    }
  }
  // racchetta e manico
  const R = S.racchetta;
  if (R){
    const { Telaio, Gola, Manico, Fondello, Corde } = R.parti, telaio = toyMaterial(hex(racchetta.colore), 'graphite'), accento = toyMaterial(hex(racchetta.accento), 'graphite');
    if (Telaio) Telaio.material = telaio;
    if (Gola) Gola.material = racchetta.telaio === 'bicolore' ? accento : telaio;
    if (Fondello) Fondello.material = accento;
    if (Manico){ Manico.material = toyMaterial(hex(manico.colore), 'grip'); Manico.geometry = manico.tipo === 'overgrip' ? G.overgrip : R.manico; }
    if (Corde) Corde.material = materialeCorde(hex(racchetta.corde));
  }
  actor.natpfPersonaggio = id;
  return true;
}

// Di nuovo un Classico (o una mascotte): tutto com'era prima del primo personaggio. Le slot dei colori le rimette
// applyNatpfLook. Un attore mai vestito da personaggio non viene toccato.
export function togliPersonaggio(actor){
  const S = actor?.natpfGenerico;
  if (!S || !actor.natpfPersonaggio) return false;
  const b = S.base.scala;
  actor.rig?.baseModelScale?.copy(b);
  actor.model.scale.copy(b);
  if (actor.natpfLimbs) actor.natpfLimbs.container.scale.setScalar(S.base.contenitore);
  if (S.capelli){ S.capelli.geometry = S.base.capelli; S.capelli.visible = true; }
  if (S.fascia) S.fascia.visible = true;
  S.copricapo.visible = S.lenti.visible = S.montatura.visible = S.motivo.visible = false;
  if (S.colletto) S.colletto.geometry = S.base.colletto;
  if (S.abbottonatura) S.abbottonatura.visible = true;
  if (S.bottoni) S.bottoni.visible = true;
  if (S.pantaloncini) S.pantaloncini.geometry = S.base.pantaloncini;
  for (const { a, manica, polsino } of S.braccia){ if (manica) manica.visible = true; if (polsino) polsino.visible = true; spessore(a.upper, 1); spessore(a.fore, 1); }
  for (const { l, orlo, calza, extra, offset } of S.gambe){
    spessore(l.thigh, 1); spessore(l.shin, 1);
    if (orlo) orlo.visible = true;
    if (calza){ calza.visible = true; calza.scale.set(1, 1, 1); if (extra) extra.offset = offset; }
  }
  const R = S.racchetta;
  if (R){ for (const [k, o] of Object.entries(R.parti)) o.material = R.materiali[k]; if (R.parti.Manico) R.parti.Manico.geometry = R.manico; }
  actor.natpfPersonaggio = null;
  return true;
}
