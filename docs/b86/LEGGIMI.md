# B86 · Super Shot: interfaccia nuova dell'edizione generica (26/11/2026)

Prodotto: **ONLINE / generico** (il gioco per casa, prima «Tennis Simulator», ora **Super Shot**). La fiera (NATPF
Simulator, torino-2026) resta com'era, con la sua pagina dello stand (scelta dell'utente: «solo per tennis simulator»).
Regole dell'utente valide per tutto il blocco: niente commit né push se non lo chiede; gameplay identico (fisica,
statistiche, punteggio, IA, controlli, tracking, LAN, dispositivi); il nome del gioco commerciale di riferimento non si
scrive.

## Cosa c'è

| Area | File | Cosa |
|---|---|---|
| Menu e flusso | `natpf-tennis/src/natpf/natpf_super_shot.js`, `natpf-tennis/natpf-super-shot.css` | Tre schermate, una domanda ciascuna: **Menu** («Gioca» grande contro il computer con la riga di quello che parte, due modi, quattro funzioni secondarie), **Chi gioca?** (nastro dei personaggi, livello dell'avversario), **Pronti a giocare** (racchetta: QR, telefono pronto, webcam; durata: scegliere la durata fa partire). Più lo **Spogliatoio**. Le scelte passano dai controlli della lobby di sempre (una sola fonte). |
| Avvio | `natpf_ui.js` | Super Shot acceso di base nel generico (`?menu=vecchio` per il menu di prima); il Campo base del B85 solo con `?menu=campobase` (`natpf_campo_base.js`); fiera mai. Prove automatiche: menu di prima salvo `?menu=nuovo`. |
| Tasti | `natpf_lobby.js` (`_key`) | Frecce (il pulsante più vicino nella direzione), Invio, Esc/Indietro passano a Super Shot quando è in vista e non c'è un foglio sopra. |
| Nome | `edizioni/generico.js`, `index.html`, `site/js/tennis/edizione-telefono.js` | «Super Shot» (titolo, intro, pagina del telefono). Le chiavi salvate `tennis-simulator.*` restano. |
| Pagine secondarie | `natpf-super-shot.css` (sezione finale) | Minigiochi, Classifiche, Impostazioni, Collega, guida, telefono, pausa, fine partita: colori e pulsanti pieni di Super Shot, testi più grandi; solo con `html.con-super-shot`. |
| Cosmetici | `natpf_cosmetici.js`, `natpf_cosmetici_modello.js`, `natpf_character.js` | Racchetta, scarpe, abbigliamento del giocatore di questo computer; anteprima, Salva, Annulla; chiave `tennis-simulator.cosmetici` (versione 1), separata dai dati del gioco; solo materiali; con i personaggi 3D solo la racchetta. |
| Fine partita | `natpf_super_shot.js` | «Rivincita/Gioca ancora» a fuoco (Invio o OK del telecomando). |
| Tabellone | `natpf-round.css` (blocco B86), `edizioni/*.js` (`tabellone`), `natpf_edition.js` (`tabelloneStriscia`, `data-ed-striscia`), `natpf_ui.js` | Striscia orizzontale in alto al centro nel generico (nomi, game, punti, formato al centro); nella stessa TV una striscia sola. La fiera ha il riquadro di sempre (identico pixel per pixel). Prova: `tools/e2e/natpf-tabellone.mjs` (fiera 41/41, generico 32/32). |
| Aura shot | `natpf_aura_campo.js`, `edizioni/*.js` (`colpi.auraShot`), scritte in `natpf_shot_feedback.js`, `natpf_power_hud.js`, `natpf_match_stats.js`, `natpf_trofei.js`, `natpf_super_hint.js`, `natpf_onboarding.js`, `natpf_lang.js`, `natpf_phone_racket.js` | Solo sul colpo super (non più sui colpi oltre 110 km/h), con ogni personaggio, mai davanti alla palla, generatore casuale suo (non tocca il caso della partita). Prova: stesso scambio con aura accesa e spenta, palla e punteggio identici (`test/natpf-b86-aura-shot.test.mjs`, `tools/e2e/natpf-b86-aura-shot.mjs`). |
| Personaggi | `natpf_proporzioni.js`, `natpf_contatto_visivo.js`, `natpf_character.js`, `player_body_animation.js`, `racket_kinematics.js`, `natpf_persona_colpi.js`, `natpf_mascot_rig.js`, `game_engine.js` (hook di disegno) | Scala unica 0,91 (solo disegno), racchetta incontro alla palla nel fotogramma del colpo, piatto aperto nel tagliato, salto al servizio, split-step, passi piantati. Dettagli e numeri: `docs/b86/personaggi.md`. Prova: impronta dello scambio uguale con e senza (`scripts/audit/b86-scala.mjs`, `test/natpf-b86-personaggi.test.mjs`). |

| Movenze | `natpf_movenze.js`, `natpf_movenze_dati.js`, `natpf_movenze_toy.js`, `scripts/movenze/` | Corpo intero da clip ricavate dallo scheletro di un giocatore vero (video di riferimento Higgsfield, MediaPipe Pose offline). Analisi e numeri: `docs/b86/movenze.md`; piano: `docs/b86/piano-movenze.md`. |
| CPU e servizio | `game_engine.js`, `natpf_edition.js` (`gioco`), `natpf_skill.js`, `natpf_legend.js`, `natpf_net_play.js`, `natpf_impact.js` | Solo generico (approvato dall'utente il 26/11): la CPU colpisce a 0,7 m (decide a 1,32 come prima), lancio del servizio a 2,8 m. Numeri prima/dopo: `docs/b86/cpu-servizio.md`. |
| Campi | `natpf_superfici.js`, `natpf_qualita.js`, `natpf_prova_grafica.js`, `natpf_campo_aperto.js`, `natpf_campi_aperti.js`, `natpf_arena.js`, `natpf_camera.js`, `natpf_lobby.js`, `index.html`, `edizioni/*.js` (`grafica`), `site/js/tennis/arena.js` (solo immagini caricate una volta) | Campi del generico più nitidi e ricchi: righe, superfici, rete, cielo, nuvole, prato, chiome e spalti calcolati negli shader; occlusione, ombre a terra, riflessi; livelli di qualità Alta, Media, Bassa (automatici, Opzioni, `?grafica=`) e prova delle prestazioni (`?prova=grafica`). Fiera identica pixel per pixel. Analisi: `docs/b86/campi-analisi.md`; lavoro e numeri: `docs/b86/campi.md`. |

## Prove

Vedi `docs/b86/verifiche.md` (scritto a fine blocco con i numeri).
