# Fase 4 · dieci direzioni del menu principale (consegna, in attesa della scelta)

- Dieci direzioni dal vivo (privata): https://claude.ai/artifact/2ApmUWB1viVMn5RmhGrgbW — galleria, poi `#a` … `#j` per
  il menu con descrizione e scheda di stile (logo, palette, caratteri, componenti, icone, telecomando, superfici, movimento).
- Riferimenti e sintesi (privata): https://claude.ai/artifact/JJMZxYnhQzNKvqAHuQYW7i
- Codice: `natpf-tennis/prototipi/super-shot-identita/` (una direzione per file in `d/`; regole in `LEGGIMI.md`). Il gioco,
  la fiera e il branch `natpf-simulator` non sono toccati.
- Documenti: `brief.md` (risposte della fase 0), `audit.md` (fase 1), `ricerca.md` e `ricerca/` (fase 2), `sintesi.md`
  (pattern e matrice), `direzioni.md` (schede di progetto).

| | Direzione | In una riga |
|---|---|---|
| A | Diretta | il menu come la grafica di una diretta TV: barre da tabellone, sovrimpressione, pallino del servizio; fondo chiaro |
| B | Pianta | il campo visto dall'alto è la griglia del menu; le pedine corrono dove punti |
| C | Blocchi | blocchi di colore pieno, uno per compito, icone grandi e labbro da tasto; personaggio sulla sua lastra |
| D | Terra | terra rossa al sole, voci come righe di gesso su un pannello oltremare, tricolore sottile |
| E | Manifesto | SUPER SHOT gigante dietro i personaggi, menu tipografico su cobalto |
| F | Hub | schede in alto e mosaico con il riquadro GIOCA che contiene il personaggio |
| G | Campetto | campetto dipinto di giorno, voci come nastri adesivi, logo stencil |
| H | Segnali | segnaletica di un grande evento: pittogrammi pieni in quadrati di colore |
| I | Studio | lo studio prende il colore del personaggio; frecce per cambiarlo |
| J | Stadio | stadio luminoso, striscia da console in basso, camera che cambia inquadratura a ogni voce |

Comuni a tutte (scelte dell'utente): lime per GIOCA, voci di oggi, telecomando del prototipo C (nella scheda di ogni
direzione, ricolorato, stessa struttura).

## Controllo fatto
- Chromium senza scheda video (SwiftShader), TV 1920 × 1080: ogni menu e ogni scheda fotografati e guardati; fuoco su una
  voce diversa da GIOCA controllato; nessun errore in console (solo il 404 atteso di `media/formato.txt` in locale).
- Pagina con le copie dei modelli in base64 (come quella pubblicata): modelli caricati, cambio di personaggio di I
  funzionante, galleria a 1400 e 400 px senza scorrimento orizzontale.

## Non verificato
- Le pagine pubblicate non aperte nel visualizzatore di claude.ai da qui.
- Nessuna prova su PC con scheda video, TV, Chromecast o telefono vero; D, G e J usano ombre vere (più pesanti).
- Behance: progetti scelti dalle copertine, immagini interne non guardate (pagine 403).

## Prossimo passo
Scelta dell'utente: una direzione o una combinazione. Poi (fase 6): design system, palette e tipografia definitive,
componenti, menu principale nel gioco dietro un interruttore, altre schermate, telecomando adattato senza cambiarne
struttura e flusso, verifiche.

## Scelta dell'utente (01/12/2026)

> «Salva nella repo quanto fatto. A, J ed I mi piacciono molto. Dovrei vederli sviluppati meglio con le diverse sezioni
> fino a provare un match»

Fatto: tutto il lavoro è nel repository (strumenti in `natpf-tennis/prototipi/super-shot-identita/strumenti/`, dati della
ricerca in `ricerca/dati/`; le immagini di terzi restano solo nella pagina dei riferimenti). In corso: il percorso completo
di A · Diretta, J · Stadio e I · Studio in `natpf-tennis/prototipi/super-shot-percorso/` (quindici schermate, telefono
simulato con la struttura del prototipo C, partita giocabile a tempismo).
