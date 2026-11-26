// B86 movenze · I video di riferimento (generati apposta, restano fuori dal gioco) e come leggerli. Fotogrammi a 24 fps
// contati da 0. Verificato sui fotogrammi (docs/b86/movenze.md §1.1): tutti destri; i due video chiesti come «rovescio»
// (2 e 3) sono in realtà DRITTI a una mano: un rovescio a due mani di riferimento non c'è.
//   rete: gradi da girare intorno alla verticale perché la rete vada a +z (0 verso la camera, 90 a destra, -90 a sinistra)
//   attesa: tratto in cui il giocatore è fermo in posizione d'attesa (inclinazione della camera, verso del bacino)
//   contatto: fotogramma dell'impatto visto sui fotogrammi (palla sulla racchetta o racchetta appena passata)
export const RIFERIMENTI = Object.freeze({
  '0-dritto-lato': { colpo: 'dritto', vista: 'di lato, da dietro a sinistra', rete: -90, attesa: [0, 8], contatto: 68, affina: true },
  '1-dritto-34': { colpo: 'dritto', vista: 'di fronte', rete: 0, attesa: [0, 14], contatto: 73, affina: true },
  '2-rovescio-lato': { colpo: 'dritto', vista: 'di lato, dalla destra del giocatore', rete: 90, attesa: [0, 10], contatto: 41, affina: true },
  '3-rovescio-34': { colpo: 'dritto', vista: 'di fronte', rete: 0, attesa: [0, 18], contatto: 66, affina: true },
  '4-servizio-lato': { colpo: 'servizio', vista: 'di lato, da lontano (giocatore alto 45 px)', rete: -90, attesa: [0, 10], contatto: 50 },
  '5-servizio-34': { colpo: 'servizio', vista: 'dall\'alto, di lato', rete: 90, attesa: [0, 12], contatto: null },
  '6-passi-destra': { colpo: 'passi', vista: 'di fronte, da lontano', rete: 0, attesa: [0, 6], affina: true },
  '7-passi-sinistra': { colpo: 'passi', vista: 'di fronte, da lontano', rete: 0, attesa: [0, 10], affina: true },
});

// CLIP del gioco: da quale video, quali fotogrammi (mappa: i fotogrammi del video nell'ordine in cui entrano nella clip;
// serve a togliere le attese del riferimento che il gioco non ha), fasi (fotogrammi del VIDEO), tratti d'appoggio dei
// piedi letti sui fotogrammi (fotogrammi del video), chiavi della racchetta (fotogramma del video, verso dal manico alla
// testa, normale del piatto: lette sui fotogrammi, nel sistema canonico: +z la rete, +x la sinistra del giocatore).
const serie = (a, b, p = 1) => { const o = []; for (let i = a; i <= b; i += p) o.push(i); return o; };
const PRONTA = [[0.25, 0.7, 0.65], [1, 0, -0.35]];
export const CLIP = Object.freeze({
  dritto: {
    da: '2-rovescio-lato', cartella: 'scheletri24', mappa: serie(0, 66),
    fasi: { pronto: 5, giro: 6, carica: 28, avanti: 37.5, contatto: 41, chiusura: 53, fine: 62 },
    appoggi: { l: [[0, 25], [31, 90]], r: [[0, 13], [22, 40], [62, 80]] }, centro: [31, 41],
    // Vista di lato: la distanza di lato (x) del braccio della racchetta è lungo l'asse di profondità della camera, quello
    // che MediaPipe stima peggio (polso a 0,13 m dal bacino nella carica e 0,20 m all'impatto). Le due viste di fronte (video
    // 1 e 3) danno 0,45–0,50 m nella carica e 0,40–0,47 m all'impatto: scarto (m) aggiunto al polso, al gomito per 0,6
    lato: { polso: 'rwr', gomito: 'rel', spalla: 'rsh', x: [[0, 0], [12, 0], [18, -0.1], [24, -0.28], [30, -0.32], [34, -0.2], [37, -0.06], [39, -0.1], [41, -0.25], [43, -0.2], [46, 0], [66, 0]] },
    racchetta: [[0, ...PRONTA], [8, ...PRONTA], [18, [0, 0.85, 0.5], [1, 0, -0.2]], [23, [-0.1, 0.95, -0.25], [1, 0, 0]], [28, [-0.1, 0.9, -0.45], [1, 0, 0.1]],
      [31, [-0.2, 0.65, -0.72], [0.9, -0.3, 0]], [34, [-0.25, 0.3, -0.92], [0.5, -0.8, 0]], [36, [-0.3, 0.05, -0.95], [0.2, -0.95, 0]], [38, [-0.45, -0.35, -0.82], [0.3, -0.6, 0.7]],
      [40, [-0.9, -0.15, -0.35], [-0.2, -0.1, 1]], [41, [-0.97, 0.05, 0.2], [0.1, 0.05, 1]], [42, [-0.4, 0.45, 0.8], [0.7, 0, 0.7]], [44, [0, 0.85, 0.5], [1, 0, 0.2]],
      [46, [0.5, 0.6, -0.2], [0.3, 0.6, 0.7]], [49, [0.45, -0.3, -0.85], [0.1, 0.95, -0.3]], [53, [0.45, -0.3, -0.85], [0.1, 0.95, -0.3]], [58, [0.35, 0.5, -0.4], [0.8, 0.3, 0.3]], [66, ...PRONTA]],
  },
  servizio: {
    da: '5-servizio-34', cartella: 'scheletri', mappa: [...serie(18, 33), 36, 40, 44, 48, 51, 53, ...serie(55, 80)],
    fasi: { pronto: 19, lancio: 24, trofeo: 44, spinta: 55, contatto: 63, chiusura: 72, fine: 80, giro: 19 },
    appoggi: { l: [[0, 56], [66, 120]], r: [[0, 56], [80, 120]] }, centro: [18, 50],
    racchetta: [[18, [0.05, 0.25, 0.95], [1, 0, 0]], [24, [0.05, 0.2, 0.97], [1, 0, 0]], [29, [-0.2, -0.75, -0.6], [1, 0, 0]], [33, [-0.3, 0.1, -0.95], [0.9, 0.3, 0]],
      [44, [0.15, 0.95, -0.1], [0.9, -0.1, 0.4]], [53, [0.15, 0.95, -0.1], [0.9, -0.1, 0.4]], [58, [0.25, -0.9, -0.35], [0.9, 0.2, 0]], [61, [0.1, 0.5, -0.8], [0.9, 0, 0.3]],
      [63, [0.05, 0.96, 0.25], [0, -0.25, 1]], [66, [0.3, -0.3, 0.9], [0.2, 0.8, 0.5]], [70, [0.6, -0.75, 0.2], [0.6, 0.5, 0.6]], [80, ...PRONTA]],
  },
});
