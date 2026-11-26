// B86 · Proporzioni dei personaggi in campo (solo l'aspetto). Richiesta dell'utente del 25–26/11/2026: «i personaggi
// sembrano troppo alti rispetto al campo». Misura a 1440×900 in terza persona (docs/b86/personaggi.md): il personaggio
// vicino era alto 153 px su un campo largo 839 px alla sua riga di fondo (rapporto 0,183 con i personaggi del generico);
// con SCALA_GENERICO 0,91 scende a 0,166, dentro la fascia voluta 0,162–0,168.
//
// UNA scala sola per tutto il personaggio: si scala la radice dell'attore (corpo, braccia e gambe, racchetta e il suo
// perno, arco dello swing, modelli 3D e mascotte), quindi corpo e racchetta restano coerenti tra loro e con le pose. Il
// gioco non la vede: fisica, colpi, portata, movimento e CPU leggono actor.pos e numeri fissi, mai la radice disegnata.
// Il segno della scala x resta quello del mancino (natpf_hand.js specchia la radice con la scala x negativa).
// In prima persona chi gioca resta a scala 1 (avambracci, mani e racchetta davanti alla camera come prima).
//
// Solo nel generico: la scala viene dal pacchetto dell'edizione (aspetto.scalaPersonaggi); la fiera ha 1 e resta identica.
// Le cose disegnate a un'altezza fissa sopra il personaggio (scritta del colpo, gocce di sudore, stelline, ombra di
// contatto) seguono la stessa scala (sopraTesta, scalaDi).
import { edizione } from './natpf_edition.js';

export const SCALA_GENERICO = 0.91;
let forzata = null;
// Per le prove (e nel browser di prova): forza la scala (null torna a quella dell'edizione)
export function impostaScalaVisiva(k){ forzata = Number.isFinite(Number(k)) && Number(k) > 0 && k !== null ? Number(k) : null; return scalaVisiva(); }
// Scala dei personaggi dell'edizione in uso (1 se il pacchetto non la dice)
export function scalaVisiva(ed = edizione()){
  if (forzata != null) return forzata;
  const k = Number(ed?.aspetto?.scalaPersonaggi);
  return Number.isFinite(k) && k > 0 ? k : 1;
}
// B86 · Passi «piantati» nella corsa (pacchetto: aspetto.passi; player_body_animation legge actor.natpfPassi, messo da
// updateNatpfCharacters): il piede a terra non scivola sul campo
let passiForzati = null;
export function impostaPassi(on){ passiForzati = on == null ? null : !!on; return passiForzati; }
export const passiPiantati = (ed = edizione()) => (passiForzati != null ? passiForzati : ed?.aspetto?.passi === true);
// Altezza (metri) di una cosa disegnata sopra il personaggio, alla scala dei personaggi
export const sopraTesta = (h, ed) => h*scalaVisiva(ed);
// Scala di un attore così come è disegnato (valore assoluto della scala della radice; 1 senza radice)
export const scalaDi = actor => Math.abs(actor?.root?.scale?.y || 1) || 1;
// Mette la scala k alla radice dell'attore tenendo il segno della x (mancino). Niente se è già quella.
export function applicaScala(actor, k = scalaVisiva()){
  const s = actor?.root?.scale;
  if (!s || !(k > 0)) return false;
  if (Math.abs(Math.abs(s.y) - k) < 1e-9 && Math.abs(Math.abs(s.x) - k) < 1e-9 && Math.abs(Math.abs(s.z) - k) < 1e-9) return false;
  s.set((s.x < 0 ? -1 : 1)*k, k, k);
  return true;
}
