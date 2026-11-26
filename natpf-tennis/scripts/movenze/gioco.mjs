// B86 movenze · Le stesse misure sul gioco: dalla cattura delle ossa (strumento misura-gioco.mjs: ossa nel mondo a 60 Hz
// in uno scambio vero) alla sequenza canonica di un attore (la rete a +z, la sinistra a +x, destro).
import { G, NG } from './scheletro.mjs';
const mid = (a, b) => [(a[0] + b[0])/2, (a[1] + b[1])/2, (a[2] + b[2])/2];
// attore 'A' (chi gioca, z > 0) o 'B' (CPU, z < 0). Restituisce { fps, seq, t, fr } con seq[i] = giunti canonici riferiti
// alla posizione del motore (a terra), oppure null se la cattura non ha le ossa (personaggi del codice: vedi parti())
export function attore(D, chi){
  const O = Object.fromEntries(D.ossa.map((n, i) => [n, i])), seq = [], fr = [];
  for (const f of D.frames){
    const a = f[chi]; if (!a?.b) return null;
    const sg = a.p[2] > 0 ? -1 : 1, m = a.sx < 0 ? -1 : 1, k = 1/(a.sc || 1);
    const P = n => { const b = a.b[O[n]]; return [sg*m*(b[0] - a.p[0])*k, (b[1] - a.p[1])*k, sg*(b[2] - a.p[2])*k]; };
    // mancino: i lati si scambiano (la sequenza canonica è di un destro)
    const L = m < 0 ? 'Right' : 'Left', R = m < 0 ? 'Left' : 'Right';
    const J = new Array(NG);
    J[G.lhip] = P(L + 'UpLeg'); J[G.rhip] = P(R + 'UpLeg'); J[G.pelvis] = mid(J[G.lhip], J[G.rhip]);
    J[G.lsh] = P(L + 'Arm'); J[G.rsh] = P(R + 'Arm'); J[G.chest] = mid(J[G.lsh], J[G.rsh]);
    J[G.head] = mid(P('Head'), P('head_end')); J[G.nose] = J[G.head];
    J[G.lel] = P(L + 'ForeArm'); J[G.lwr] = P(L + 'Hand'); J[G.rel] = P(R + 'ForeArm'); J[G.rwr] = P(R + 'Hand');
    J[G.lkn] = P(L + 'Leg'); J[G.lank] = P(L + 'Foot'); J[G.ltoe] = P(L + 'ToeBase'); J[G.rkn] = P(R + 'Leg'); J[G.rank] = P(R + 'Foot'); J[G.rtoe] = P(R + 'ToeBase');
    seq.push(J); fr.push(f);
  }
  return { fps: 60, n: seq.length, seq, fr, scala: D.frames[0][chi].sc };
}
// colpi di un attore: indice del fotogramma, tipo (dritto, rovescio, servizio), punto d'impatto canonico
export function colpi(D, chi){
  const out = [];
  D.frames.forEach((f, i) => {
    if (f.hit?.chi !== chi) return;
    const a = f[chi], sw = a.sw || D.frames[i + 1]?.[chi]?.sw, sg = a.p[2] > 0 ? -1 : 1, m = a.sx < 0 ? -1 : 1, k = 1/(a.sc || 1);
    const tipo = !sw ? '?' : sw[5] || sw[4] === 'serve' ? 'servizio' : sw[3] === 'overhead' ? 'schiacciata' : sw[3] === 'backhand' ? 'rovescio' : 'dritto';
    out.push({ i, t: f.t, tipo, colpo: sw?.[4] || '', volee: f.hit.volee, palla: [sg*m*(f.hit.p[0] - a.p[0])*k, f.hit.p[1]*k, sg*(f.hit.p[2] - a.p[2])*k], l: sw ? sw[0] + sw[1]/sw[2] : null, durata: sw?.[2] });
  });
  return out;
}
