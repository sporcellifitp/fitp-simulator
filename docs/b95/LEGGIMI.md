# B95 · Identità di Super Shot, blocco 1 dell'audit (29/11/2026)

Prodotto: **ONLINE** (Super Shot, edizione generica). La fiera resta identica. Origine: audit «AUDIT COMPLETO DEL GIOCO»
del 29/11 (risultati nella chat, nessun file); l'utente ha detto «Si» al blocco 1.

## B95.1 · Niente personaggi «classici» mentre arrivano quelli 3D

Prima (visto nel browser, programma Windows simulato): al primo menu e a ogni personaggio scelto in «Chi gioca» si vedevano
per qualche secondo i tennisti disegnati nel codice (Leo e Omar, o quello scelto una volta), con il nome del personaggio 3D,
finché il modello non arrivava. Cause: la lista 3D si accendeva solo al primo disegno del menu di Super Shot; i modelli si
chiedevano solo quando servivano; nell'attesa `mascotModelFor` mostrava il tennista (`natpf_character.js`); il menu
ridisegnava al più una volta al secondo.

Ora, solo dove il pacchetto ha `personaggi.attesa3d: 'nascosto'` (generico; la fiera `null`, come sempre):
- `avviaSuperShot`: lista in campo da subito e `precaricaModelli` (nuovo, `natpf_mascot_models.js`): tutti gli 11 modelli,
  uno dopo l'altro, prima i due in campo; a ogni modello il menu si ridisegna;
- `mascotModelFor`: mentre il modello di un personaggio 3D è in arrivo non si vede nessuno (né il tennista né la sua
  racchetta); se il modello non arriva (errore) torna il tennista, come prima; quando arriva si ridisegna subito.

## B95.2 · Nomi dei personaggi 3D su tabellone e fine partita

Prima: in campo Fulmine e Aura, sul tabellone e nella fine partita LEO e OMAR (nomi dei tennisti del codice). Ora
`nomi3dInCampo()` (`natpf_personaggi3d.js`) dà i nomi dei 3D in campo; `scoreboardView` (opzione `nomi3d`, senza la
linguetta del colore della maglia del codice) e `NatpfUi.castNames()` li usano. Stesse regole di prima: solo nel generico,
contro il computer, in singolo; chi ha scritto il suo nome resta con il suo nome.

## Prove

- `test/natpf-b95-identita.test.mjs` (6); `natpf-b86-difetti` aggiornato (riga dei nomi). Gioco 2245/2245, sito 347/347,
  build generica e della fiera ok. Impronte: fiera `afbcac23abc18ad4`, generico `62f5d8e1fff28dfb` (identiche).
- Browser (Chromium senza scheda video, programma Windows simulato con un finto `window.natpfDesktop`): menu con Fulmine e
  Aura senza tennisti prima; in «Chi gioca» un personaggio non ancora arrivato lascia il posto vuoto (niente tennista, niente
  racchetta sospesa), poi compare. Senza scheda video ogni modello impiega ~4 s; su un PC vero molto meno (non misurato).
- Non verificato: programma Windows vero, PC con scheda video. Resta per un attimo la scia dello swing del menu.
