// B86 · verso di gioco dei personaggi (difetto del 27/11, trovato facendo le foto per il trailer).
// Il motore gira la radice di ogni personaggio una volta sola, quando lo crea (game_engine.js, _createActor: chi sta
// dal lato sideSign > 0 guarda la rete con π, l'altro con 0), e in partita non la tocca più. I menu che mettono in posa
// i personaggi nella scena (Super Shot, Campo base) li girano verso la camera: uscendo dal menu vanno rimessi nel verso
// di gioco, se no chi gioca resta girato verso la camera per tutta la partita (servizio e colpi «al contrario», ritratto
// di spalle a fine partita). Solo il disegno: posizioni, fisica e colpi non dipendono da questa rotazione.
export const versoDiGioco = a => (a?.sideSign > 0 ? Math.PI : 0);

export function rimettiVersoDiGioco(engine){
  for (const a of [engine?.player, engine?.opponent]) if (a?.root?.rotation) a.root.rotation.y = versoDiGioco(a);
}
