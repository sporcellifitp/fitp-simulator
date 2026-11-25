# B85 · Personaggi 3D veri (prova del 25/11/2026)

**Richiesta dell'utente (25/11, dopo la giuria):** «Mi fanno tutti schifo. Perché non hai lavorato con modelli 3D?»;
stile scelto **«Cartoon 3D curato»** (proporzioni da cartoon moderno, corpo atletico, materiali morbidi, abbigliamento
sportivo vero, qualità da gioco per console, lontano dal gioco di riferimento), poi: «Vorrei però delle facce non troppo
cartoon. Qualcosa anche di più cazzuto, accattivante, quindi non solo personaggi molli, sbizzarrisciti».

Prodotto: FIERA di base (registro in `docs/PRODOTTI_FIERA_E_ONLINE.md` §3). **Il gioco non è cambiato**: la prova
sostituisce i file delle mascotte solo dentro il browser di prova.

![tavola](tavola.jpg)

## Cosa è stato fatto

1. **Sei disegni di riferimento** (Higgsfield, `gpt_image_2_6`, 2:3): tennisti diversi per età, corpo, viso e colori,
   in posa A, di fronte, su fondo neutro, senza marchi né scritte. Facce realistiche con un filo di stile, sguardi duri.
   `img/disegno-1-treccia.jpg` … `img/disegno-6-caschetto.jpg`.
2. **Sei modelli 3D** dai disegni (`meshy_v7_image_to_3d`: posa A, 20.000 triangoli, texture, scheletro; 44 crediti
   l'uno). Escono con **lo stesso scheletro di 24 ossa di Lob e Drop** (stessi nomi: Hips, Spine02, …, RightToeBase):
   quindi usano senza altro lavoro il rig del gioco (`natpf_mascot_rig.js`), cioè corsa, colpi, servizio, schiacciata,
   esultanza, mancini, Player 2, moviola.
3. **Alleggeriti** con lo strumento già nel repository (`natpf-tennis/scripts/mascotte-modelli.py --solo lob`): texture
   1024 WebP, attributi compressi. Da circa 5 MB a **0,73–0,89 MB** a personaggio. File in `modelli/` (non nel gioco).
4. **Prova nella scena vera** (`strumenti/scena3d.mjs`): vite, edizione fiera con «Lob & Drop», partita a 1280×720,
   SwiftShader. I due file delle mascotte sono serviti al posto dei modelli nuovi; nel modulo del rig, solo per la prova,
   tre misure da persona invece che da pupazzo: altezza in campo (scala 1,06: 1,80–1,91 m), braccio che non si allunga
   (`ARM_MAX_STRETCH` 1,04 invece di 3,5) e riposo della mano libera all'altezza della coscia, forma della testa
   piccola per la racchetta. Poi gioco automatico in tempo reale: servizio, scambi, dritto e rovescio girano.

## Misure (scena «fiera», 1280×720, SwiftShader)

| | chiamate di disegno | triangoli |
|---|---|---|
| oggi con Lob e Drop | 153 | 1.444.362 |
| con due personaggi 3D nuovi | 153 | 1.468.032 – 1.469.400 |
| senza attori | 137 | 1.423.436 |

Peso: 0,73–0,89 MB a personaggio con 20.000 triangoli (Lob e Drop: ~0,32 MB con ~8.200). Con 6 personaggi nel
pacchetto ~5 MB: lo zip Cloudflare è a ~24 MB su 25, quindi o si scende a ~8.000 triangoli (~0,35 MB l'uno) o i
personaggi si caricano a parte (come le mascotte: solo quando servono).

## Cosa si vede e cosa manca (onesto)

- Visi, corpi e vestiti reggono il primo piano e in campo i personaggi si leggono bene; tutti tengono la racchetta.
- **Gambe rigide**: lo strumento delle mascotte fa di gamba e piede un pezzo solo (le mascotte non piegano il
  ginocchio). Per una persona servono ginocchia che si piegano (due ossa per gamba, come le braccia).
- **Materiale**: è quello delle mascotte (luce propria alta): sul bianco brucia un po' (n. 6). Per le persone va
  abbassata.
- **Viso fermo**: niente sguardo né espressioni (il viso dinamico del gioco è fatto per la testa a sfera).
- Pose di posa A ereditate: in qualche fotogramma le spalle restano un po' alte.
- Non provato: GPU vera, Android, ledwall, card di fine partita (le mascotte ballano solo su Windows), doppio 2v2 con
  quattro modelli, tempi di caricamento.

## Lavori Higgsfield

Id in `higgsfield-jobs.txt` (da togliere a mano dalla cronologia, regola dell'utente del 25/11). Spesa: 6 immagini
(~4,5 crediti) + 6 modelli (264 crediti): 268,5 crediti in tutto. Progetto Higgsfield cancellato il 25/11.
