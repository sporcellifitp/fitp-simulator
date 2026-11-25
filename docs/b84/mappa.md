# Mappa dei colori e dei componenti · Tennis Simulator (edizione generica)

Per chi ridisegna l'interfaccia con **solo CSS in più**. Fonte: i fogli di `natpf-tennis/` così come sono oggi (nessun file del
repository toccato), più una sonda nel gioco vero che dice quali regole colorano davvero gli elementi visibili nelle 9 schermate
della vetrina. Abbreviazioni dei file: `ui` = natpf-ui.css, `natpf` = natpf.css, `hud` = natpf-hud.css, `round` = natpf-round.css,
`flow` = natpf-flow.css, `styles` = styles.css, `servizio` = natpf-servizio.css, `tastiera` = natpf-tastiera.css.
Ordine di caricamento (index.html:29-36): styles → natpf → hud → round → flow → ui → tastiera → servizio.

**Numeri.** 785 dichiarazioni con un colore scritto (hex, rgb/rgba, gradienti, `#fff`, `white/black`): 53 sono definizioni di
token in `:root`, 732 sono colori scritti a mano (181 nel motore base `styles.css`, quasi tutti coperti dalle regole `natpf*`).
Nelle 9 schermate gli elementi visibili ricevono **212 dichiarazioni di colore effettive: 130 passano da un token (61 %), 82 sono
scritte a mano (39 %)**. Quelle 82 sono il lavoro vero di un ridisegno: §2 le elenca tutte, con la specificità.

## 1. I token di oggi

### 1.1 natpf-ui.css `:root` (ui:15-52) · menu, pagine, fogli, guida, allenamento, card «Pronto»

| Token | Oggi | Usi | Dove si vede |
|---|---|---|---|
| `--font-display` / `--font-text` | Barlow Condensed… / Barlow… | 157 / 88 | titoli, voci, tessere / descrizioni |
| `--ink-950` | #050a1c | 7 | fondo foto e animazione della guida, setup-cam |
| `--ink-900` | #0a1330 | 24 (20 come `color`) | testo scuro su chiaro (segmento scelto, distintivi) |
| `--ink-800` · `--ink-700` | #101c44 · #182a5f | 1 · 2 | cerchio dei ritratti VS · fondo animazione guida |
| `--panel` · `--panel-solid` | rgba(10,19,48,.88) · #0d1838 | 15 · 11 | coach, chip telefono · fondo dei fogli e della guida |
| `--line` · `--line-strong` | rgba(176,194,255,.16) · .34 | 31 · 46 | bordi di tessere, righe, pulsanti fantasma |
| `--text` · `--text-2` · `--text-3` | #f4f6fc · #b6c1e0 · #7e8bb3 | 81 · 83 · 30 | testo · descrizioni · scorciatoie, didascalie |
| `--ball` · `--ball-ink` | #e3ff36 · #0a1330 | 138 · 20 | «Gioca», scelto, passo attivo, contorni di fuoco · testo sul giallo |
| `--pink` | #ff3d8b | 27 | «Simulator», VS, occhielli dei fogli, «Nuovo giocatore» (lobby) |
| `--blue` | #2f6bff | 1 | solo la tendina di transizione (ui:928) |
| `--ok` · `--warn` · `--bad` | #36e07a · #ffc640 · #ff4f61 | 38 · 23 · 11 | passi fatti ✓, coach «Riprova», chip «telefono scollegato» |
| `--gold` · `--silver` · `--bronze` | #ffd257 · #d6dcea · #e39a62 | 3 · 2 · 3 | medaglie dei minigiochi (materiale, non tema) |
| `--r-s/m/l/pill`, `--shadow` | 10/16/22/999 px · 0 18px 44px rgba(2,6,22,.45) | 4/31/23/57 · 18 | forme |

### 1.2 natpf.css `--lb-*` (natpf:4-16) · lobby di base, fogli del telefono, pulsanti tondi

`--lb-font` Bahnschrift, DIN Alternate, Barlow Semi Condensed, Arial Narrow, Segoe UI… (24 usi) · `--lb-navy` #071233 (16, quasi
sempre come **testo sul giallo**: «?», «TU», «Avversario») · `--lb-panel` rgba(9,18,52,.86) (9) · `--lb-blue` #16378f (2: pausa al
passaggio) · `--lb-line` rgba(166,182,220,.28) (24) · `--lb-ink` #f3f6fb (24: tabellone, pausa) · `--lb-muted` #a6b6dc (25: passi
del telefono) · `--lb-ball` #e8ff3a (44: tabellone, link del foglio, punti) · `--lb-pink` #ff3d8b (8) · `--lb-ok` #4cff8a (7) ·
`--lb-cut` (forma, messo a `none` da round:5).

### 1.3 natpf-hud.css `--hud-*` (hud:5-19) · partita, banner, fine partita

`--hud-font` = `var(--lb-font, …)` (38) · `--hud-navy` #071233 (7: fondo di html/body) · `--hud-panel` rgba(7,18,51,.88) (8) ·
`--hud-panel-2` rgba(22,55,143,.92) (2) · `--hud-line` rgba(166,182,220,.32) (6) · `--hud-ink` #f3f6fb (10) · `--hud-muted`
#a6b6dc (8) · `--hud-ball` #e8ff3a (36: «Vince Ada!», «Gioca ancora», icona, pillola classifica) · `--hud-pink` #ff3d8b (17) ·
`--hud-cyan` #39d4ff (5) · `--hud-ok` #4cff8a (5: «Partita tua!») · `--hud-cut-*` (forme, `none` da round:6-7).

### 1.4 Altri token sparsi

- **round:4-13** `--q-green` #3be37f, `--q-yellow` #ffd23f, `--q-red` #ff4d5e (voti del colpo, barra dell'energia), `--r-card` 26px.
- **styles:1-13** `--nt-*` (motore base: ciano, giallo, verde, `--nt-font`): nel generico non dipingono niente di visibile (solo
  `--nt-font` arriva a qualche elemento e poi viene coperto).
- **Locali** (ridefiniti su un elemento, quindi NON li cambia un `:root`): `.end-card { --frame; --ink }` (hud:1048-1049) e le
  cornici per livello `.end-card[data-frame="bambini|facile|evento|pro|leggenda"] { --frame }` (hud:1075-1079); `--cal-off`
  (ui:1518); `--who` (ui:1279, colore del giocatore nella sfida); `--m` (medaglie, ui:1212/1229).
- **Scritti dal JS in linea** (`style="--x:…"`): `--sb-tab` linguetta colorata del giocatore nel tabellone (natpf_scoreboard.js:144
  e :170, rosa #ff4f8b / viola #8e5bd9 nelle schermate), `--art` fondo del ritratto della card di fine (natpf_end_card.js:56,
  ART_BG, verde #24521c per «Evento»), `--v` / `--p` (avanzamento). Si sovrascrivono solo con `!important` in un foglio (che batte lo
  stile in linea non importante), per esempio `:root[data-edizione="generico"] .sb-row[data-sb-tab] { --sb-tab: … !important }`.

### 1.5 Lo stesso colore con nomi diversi (oggi)

| Ruolo | ui | lb / hud / round | ΔE |
|---|---|---|---|
| giallo palla | `--ball` #e3ff36 | `--lb-ball` = `--hud-ball` #e8ff3a | 2,2 |
| testo | `--text` #f4f6fc | `--lb-ink` = `--hud-ink` #f3f6fb | 0,6 |
| testo secondario | `--text-2` #b6c1e0 | `--lb-muted` = `--hud-muted` #a6b6dc | 5,9 |
| verde | `--ok` #36e07a | `--lb-ok` = `--hud-ok` #4cff8a · `--q-green` #3be37f | 12,3 · 1,6 |
| rosso | `--bad` #ff4f61 | `--q-red` #ff4d5e | 1,5 |
| giallo «buono» | `--warn` #ffc640 | `--q-yellow` #ffd23f | 7,5 |
| inchiostro sul giallo | `--ball-ink` = `--ink-900` #0a1330 | `--lb-navy` #071233 · card di fine #0b1a52 | 3,0 · 19 |
| fondo | `--panel-solid` #0d1838 | `--lb-navy` = `--hud-navy` #071233 | 3,0 |

**Chi dipinge cosa** (sonda, regole effettive sugli elementi visibili): menu, modalità, «Pronto», Opzioni → quasi solo `ui`
(`--text*`, `--ball`, `--pink`, `--line*`, `--ok`, `--bad`); `lb` solo per «?», «TU», «VS», «Simulator» nell'intestazione;
foglio del telefono → `lb` (occhiello, etichetta, passi, link) + `ui` (fondo del foglio); guida → `ui`; HUD → `lb` (tabellone,
pausa) + `--q-green`; fine partita → `hud` (`--hud-ball`) + molto scritto a mano.
Caratteri: `--font-display/--font-text` (Barlow, locali) nel menu; `--lb-font/--hud-font` (Bahnschrift su Windows, altrove i
ripieghi di sistema) in tabellone, pausa, banner e fine partita.

## 2. Colori scritti a mano, per componente (quelli che si vedono)

Ogni riga: selettore, specificità (id, classi, tipi), valore di oggi, file:riga. Sono le regole che `ponte.css` riporta ai `--tn-*`
(con lo stesso selettore). «sorella» = regola con la stessa specificità che va ricopiata DOPO perché oggi vince per ordine (§3).

#### Sfondo dietro la scena e velo del menu

| Selettore | Spec. | Oggi (proprietà: valore) | file:riga |
|---|---|---|---|
| `#canvas-container` | 1,0,0 | background: linear-gradient(180deg, #040a1c, #0b1a4d 60%, #071233) | hud:26 |
| `#title-modal.natpf-lobby` | 1,1,0 | background: linear-gradient(90deg, rgba(5, 10, 28, 0.88) 0%, rgba(5, 10, 28, 0.55) 55%, rgba(5, 10, 28, 0.35) 100%), linear-gradient(180deg, rgba(5, 10, 28, 0.6) 0%, transparent 20%, transparent 78%, rgba(5, 10, 28, 0.85) 100%) | ui:561 |

#### Menu principale: voci e «Gioca»

| Selettore | Spec. | Oggi (proprietà: valore) | file:riga |
|---|---|---|---|
| `#title-modal .menu-item` | 1,1,0 | background: rgba(13, 24, 56, 0.78) | ui:637 |
| `#title-modal .menu-item:hover`<br>`#title-modal .menu-item:focus-visible` | 1,2,0 | background: rgba(24, 42, 95, 0.92) | ui:649 |
| `#title-modal .menu-item.menu-primary` | 1,2,0 | box-shadow: 0 14px 36px rgba(227, 255, 54, 0.22) | ui:653 |
| `#title-modal .menu-item.menu-primary .mi-text > span` | 1,3,1 | color: rgba(10, 19, 48, 0.72) | ui:655 |
| `#title-modal .menu-item.menu-primary:hover`<br>`#title-modal .menu-item.menu-primary:focus-visible` | 1,3,0 | background: #efff7a; border-color: #efff7a | ui:658 |
| `#title-modal .menu-item.menu-primary:focus-visible` | 1,3,0 | box-shadow: 0 0 0 3px #fff, 0 14px 36px rgba(227, 255, 54, 0.3) | ui:659 |

#### Tessere (modalità, chi gioca)

| Selettore | Spec. | Oggi (proprietà: valore) | file:riga |
|---|---|---|---|
| `#title-modal .lobby-tile` | 1,1,0 | background: rgba(13, 24, 56, 0.82) | ui:682 |
| `#title-modal .lobby-tile:hover` | 1,2,0 | background: rgba(24, 42, 95, 0.9) | ui:689 |
| `#title-modal .lobby-tile.selected` | 1,2,0 | background: rgba(24, 42, 95, 0.95) | ui:691 |
| `#title-modal .lobby-tile .tile-icon` | 1,2,0 | background: rgba(255, 255, 255, 0.07) | ui:706 |
| `#title-modal .lobby-tile .tile-tag` | 1,2,0 | background: rgba(255, 61, 139, 0.16); color: #ff8fbb | ui:708 |
| `#title-modal .mode-facts li` | 1,1,1 | background: rgba(255, 255, 255, 0.07) | ui:713 |
| `#title-modal .lobby-join input` | 1,1,1 | background: rgba(5, 10, 28, 0.7) | ui:780 |

#### Righe (Campo, Personaggio, Opzioni), «Altre impostazioni», pulsanti a segmenti

| Selettore | Spec. | Oggi (proprietà: valore) | file:riga |
|---|---|---|---|
| `#title-modal .match-more-btn` | 1,1,0 | background: rgba(13, 24, 56, 0.45) | ui:733 |
| `#title-modal .match-more-btn:hover` | 1,2,0 | background: rgba(13, 24, 56, 0.7) | ui:739 |
| `#title-modal .lobby-row` | 1,1,0 | background: rgba(13, 24, 56, 0.7) | ui:743 |
| `#title-modal .lobby-seg` | 1,1,0 | background: rgba(255, 255, 255, 0.06) | ui:745 |
| `#title-modal .lobby-seg .seg-btn:hover`<br>`#title-modal .lobby-seg .nt-green-choice:hover` | 1,3,0 | background: rgba(255, 255, 255, 0.08) | ui:760 |
| `#title-modal .lobby-seg .seg-btn.selected`<br>`#title-modal .lobby-seg .nt-green-choice.selected` | 1,3,0 | background: var(--text) (token) | ui:761-762 · sorella |
| `#title-modal .lobby-seg .seg-btn.seg-fs` | 1,3,0 | background: rgba(227, 255, 54, 0.16) | ui:1499 |
| `#title-modal .lobby-seg .seg-btn.seg-fs:hover` | 1,4,0 | background: rgba(227, 255, 54, 0.26) | ui:1501 |
| `#title-modal .lobby-seg .seg-btn.seg-fs.on` | 1,4,0 | background: var(--text) (token) | ui:1502 · sorella |
| `#title-modal .slot-tag` | 1,1,0 | background: rgba(255, 255, 255, 0.1) | ui:774 |
| `#title-modal .court-card` | 1,1,0 | background: rgba(13, 24, 56, 0.82) | ui:2477 |
| `#title-modal .court-card:hover` | 1,2,0 | background: rgba(24, 42, 95, 0.9) | ui:2484 |
| `#title-modal .court-card.selected` | 1,2,0 | background: rgba(24, 42, 95, 0.95) | ui:2486 |
| `#title-modal .char-card` | 1,1,0 | background: rgba(13, 24, 56, 0.82) | ui:2518 |
| `#title-modal .char-card:hover` | 1,2,0 | background: rgba(24, 42, 95, 0.9) | ui:2524 |
| `#title-modal .char-card.selected` | 1,2,0 | background: rgba(24, 42, 95, 0.95) | ui:2526 |
| `#title-modal .char-arrow` | 1,1,0 | background: rgba(255, 255, 255, 0.06) | ui:2528 |
| `#title-modal .char-arrow:hover` | 1,2,0 | background: rgba(255, 255, 255, 0.14) | ui:2529 |
| `#title-modal .natpf-warn` | 1,1,0 | background: rgba(255, 198, 64, 0.12); border: 1px solid rgba(255, 198, 64, 0.4); color: #ffe4a3 | ui:605 |

#### Pulsanti della lobby e dei fogli (Gioca, Entra, Torna al campo, Riscaldati)

| Selettore | Spec. | Oggi (proprietà: valore) | file:riga |
|---|---|---|---|
| `.natpf-lobby .lobby-secondary`<br>`.natpf-sheet .lobby-secondary` | 0,2,0 | background: rgba(255, 255, 255, 0.1) | ui:876 |
| `.natpf-lobby .lobby-primary`<br>`.natpf-sheet .lobby-primary`<br>`#victory-modal .nt-footer-btn.primary` | 0,2,0 / 1,2,0 | box-shadow: 0 8px 22px rgba(227, 255, 54, 0.22) | ui:883 |
| `.natpf-lobby .lobby-primary:hover`<br>`.natpf-sheet .lobby-primary:hover` | 0,3,0 | background: #efff7a | ui:885 |
| `.natpf-lobby .lobby-secondary:hover`<br>`.natpf-lobby .lobby-ghost:hover`<br>`.natpf-sheet .lobby-secondary:hover`<br>`.natpf-sheet .lobby-ghost:hover`<br>`.natpf-sheet .nt-pill-btn:hover` | 0,3,0 | background: rgba(255, 255, 255, 0.12) | ui:886 |
| `.natpf-lobby .lobby-secondary.new-player`<br>`.natpf-sheet .lobby-secondary.new-player` | 0,3,0 | background: var(--pink); border-color: var(--pink); color: #fff | ui:1029 · sorella |
| `.btn` | 0,1,0 | background: rgba(255, 255, 255, 0.08) | ui:68 |
| `.btn:hover` | 0,2,0 | background: rgba(255, 255, 255, 0.14) | ui:74 |
| `.btn-primary` | 0,1,0 | background: var(--ball); box-shadow: 0 8px 22px rgba(227, 255, 54, 0.22) | ui:78 · sorella |
| `.btn-primary:hover` | 0,2,0 | background: #efff7a; box-shadow: 0 10px 28px rgba(227, 255, 54, 0.32) | ui:79 |
| `.btn-ghost` | 0,1,0 | background: transparent | ui:80 · sorella |
| `.btn-ghost:hover` | 0,2,0 | background: rgba(255, 255, 255, 0.06) | ui:81 |
| `.coach-actions .btn` | 0,2,0 | background: var(--panel) (token) | ui:170 · sorella |
| `.seg` | 0,1,0 | background: rgba(255, 255, 255, 0.06) | ui:85 |
| `.seg .seg-btn:hover` | 0,3,0 | background: rgba(255, 255, 255, 0.06) | ui:97 |
| `.seg .seg-btn.selected`<br>`.seg .seg-btn[aria-pressed="true"]` | 0,3,0 | background: var(--text) (token) | ui:98-99 · sorella |

#### Fogli e modali (telefono, guida «Come si gioca», pausa)

| Selettore | Spec. | Oggi (proprietà: valore) | file:riga |
|---|---|---|---|
| `.nt-modal-backdrop.natpf-sheet-backdrop` | 0,2,0 | background: rgba(4, 10, 28, 0.74) | natpf:455 |
| `.natpf-sheet-backdrop .natpf-sheet` | 0,2,0 | background: linear-gradient(180deg, #13214f 0%, var(--panel-solid) 100%) | ui:942 |
| `.natpf-steps li` | 0,1,1 | background: rgba(166, 182, 220, 0.1) | natpf:545 |
| `.natpf-steps li.done` | 0,2,1 | background: rgba(76, 255, 138, 0.18) | natpf:562 |
| `.natpf-dots i` | 0,1,1 | background: rgba(166, 182, 220, 0.25) | natpf:677 |
| `.natpf-sheet .pause-grid button` | 0,2,1 | background: rgba(255, 255, 255, 0.05) | ui:1014 |
| `.natpf-sheet .pause-grid button:hover` | 0,3,1 | background: rgba(255, 255, 255, 0.1) | ui:1021 |
| `.natpf-tutorial` | 0,1,0 | background: rgba(4, 8, 24, 0.72) | ui:1800 |

#### Allenamento e HUD della partita

| Selettore | Spec. | Oggi (proprietà: valore) | file:riga |
|---|---|---|---|
| `.coach-stages li` | 0,1,1 | background: rgba(255, 255, 255, 0.22) | ui:151 |
| `.natpf-scoreboard .sb-box` | 0,2,0 | background: rgba(5, 10, 28, 0.84); box-shadow: inset 0 0 0 1px rgba(166, 182, 220, 0.18), 0 0.2em 0.7em rgba(0, 0, 0, 0.45) | round:410-411 |
| `.natpf-scoreboard .sb-points` | 0,2,0 | color: #0a1330 | round:476 |
| `.natpf-scoreboard .sb-tag` | 0,2,0 | background: rgba(77, 215, 255, 0.14); box-shadow: inset 0 0 0 1px rgba(77, 215, 255, 0.6); color: #4dd7ff | round:503-505 |
| `.natpf-scoreboard .sb-tag[data-sb-tag="decisive"]` | 0,3,0 | background: #ff4d94; box-shadow: 0 0 0.6em rgba(255, 77, 148, 0.55); color: #fff | round:514-516 |
| `.natpf-pause-btn` | 0,1,0 | background: rgba(7, 18, 51, 0.82) | round:623 |
| `.natpf-meters .meter` | 0,2,0 | background: rgba(5, 9, 28, 0.72) | ui:1607 |
| `.natpf-meters .meter-bar` | 0,2,0 | background: rgba(255, 255, 255, 0.14) | ui:1609 |
| `.natpf-cue-hint` | 0,1,0 | background: rgba(7, 18, 51, 0.88); color: #f3f6fb | hud:1519-1521 |
| `.natpf-gesture` | 0,1,0 | background: rgba(7, 18, 51, 0.86); box-shadow: inset 0 0 0 2px rgba(166, 182, 220, 0.4); color: #f3f6fb | hud:1495-1497 |
| `.natpf-gesture b` | 0,1,1 | background: #e8ff3a; color: #071233 | hud:1561-1562 |
| `.natpf-gesture small` | 0,1,1 | color: #a6b6dc | hud:1577 |
| `.center-banner-streak` | 0,1,0 | background: linear-gradient(90deg, rgba(7, 18, 51, 0) 0, rgba(7, 18, 51, 0.88) 18%, rgba(7, 18, 51, 0.88) 82%, rgba(7, 18, 51, 0) 100%); border-top/bottom: 2px solid rgba(232, 255, 58, 0.55) | hud:284-286 |

#### Avvisi in campo

| Selettore | Spec. | Oggi (proprietà: valore) | file:riga |
|---|---|---|---|
| `.natpf-hot-rally` | 0,1,0 | background: rgba(7, 18, 51, 0.85); color: #ffd23f; box-shadow: inset 0 0 0 max(1px, 0.25cqh) #ffd23f, 0 0 1.5cqh rgba(255, 210, 63, 0.35) | ui:1980-1981 |
| `.natpf-hot-rally[data-level="3"]` | 0,2,0 | color: #ff4d5e; box-shadow: inset 0 0 0 max(2px, 0.35cqh) #ff4d5e, 0 0 2.5cqh rgba(255, 77, 94, 0.55) | ui:1988 |
| `.natpf-serve-coach` | 0,1,0 | background: rgba(7, 18, 51, 0.92); color: #fff; box-shadow: inset 0 0 0 max(2px, 0.35cqh) #ffd23f, 0 0.4cqh 2cqh rgba(0, 0, 0, 0.45) | ui:2001 |
| `.natpf-phone-hold` | 0,1,0 | background: rgba(7, 18, 51, 0.94); color: #f3f6fb | ui:894 |

#### Card di fine partita

| Selettore | Spec. | Oggi (proprietà: valore) | file:riga |
|---|---|---|---|
| `#victory-modal.has-stats .natpf-end-card` | 1,2,0 | background: radial-gradient(120% 90% at 50% 0%, #1b3fa8 0%, #0b1a52 55%, #070f33 100%); color: #fff | hud:763-765 |
| `#victory-modal.has-stats .end-titles .skill-card-header` | 1,3,0 | background: rgba(255, 255, 255, 0.12) | hud:786 |
| `#victory-modal.has-stats .end-sub`<br>`#victory-modal.has-stats .end-games span` | 1,2,0 / 1,2,1 | color: #c9d3f5 | hud:807, hud:828 |
| `#victory-modal.has-stats .end-games` | 1,2,0 | background: rgba(255, 255, 255, 0.1) | hud:817 |
| `#victory-modal.has-stats .end-games b` | 1,2,1 | color: #fff | hud:820 |
| `.end-tile` | 0,1,0 | background: rgba(255, 255, 255, 0.09) | hud:853 |
| `.end-ico svg` | 0,1,1 | stroke: #0b1a52 | hud:868 |
| `.end-tile[data-tone="pink"] .end-ico` | 0,3,0 | background: #ff4d94 | hud:871 |
| `.end-tile[data-tone="pink"] .end-ico svg` | 0,3,1 | stroke: #fff | hud:872 |
| `.end-tile[data-tone="cyan"] .end-ico` | 0,3,0 | background: #4dd7ff | hud:873 |
| `.end-num`<br>`.end-lab` | 0,1,0 | color: #fff | hud:875, hud:881 |
| `#victory-modal.has-stats .end-pill` | 1,2,0 | background: rgba(232, 255, 58, 0.16) | hud:899 |
| `#victory-modal.has-stats.natpf-lost .end-pill`<br>`#victory-modal.has-stats.stats-split .end-pill` | 1,3,0 | background: rgba(77, 215, 255, 0.16); color: #4dd7ff | hud:905-906 |
| `#victory-modal.has-stats .nt-footer-btn.secondary` | 1,3,0 | border-color: rgba(255, 255, 255, 0.35); color: #fff | hud:933-935 |
| `#victory-modal.has-stats .nt-footer-btn.new-player` | 1,3,0 | background: #ff4d94; color: #fff | hud:939-940 |
| `#victory-modal.has-stats .nt-footer-btn.primary` | 1,3,0 | color: #0b1a52 | hud:944 |
| `.end-card` | 0,1,0 | --ink: #0b1a52; color: #fff | hud:1049, hud:1064 |
| `.end-card::before` | 0,1,0 | background: radial-gradient(120% 100% at 30% 0%, #1d3f9f 0%, #0d1d5a 60%, #091445 100%) | hud:1072 |
| `.end-card .card-name`<br>`.trophy-txt b` | 0,2,0 / 0,1,1 | color: #fff | hud:1254, hud:1304 |
| `.end-card .card-sub`<br>`.trophy-txt em` | 0,2,0 / 0,1,1 | color: #c9d3f5 | hud:1262, hud:1309 |
| `.card-record` | 0,1,0 | background: rgba(255, 255, 255, 0.1); color: #fff | hud:1319-1320 |
| `.card-next` | 0,1,0 | color: #4dd7ff | hud:1326 |

#### Restano scritti a mano (non visibili nelle 9 schermate o voluti), con file:riga

- **Avvisi del foglio del telefono**: `.natpf-warn` bordo #ffc04d, fondo rgba(255,192,77,.12), testo #ffd58a (natpf:688-690),
  `.natpf-sheet .natpf-warn` #ffe4a3 (ui:1032); `.natpf-dots i.ko` #ff6b5e (natpf:683); `.natpf-qr-ok` #16a34a, `-wait` #9aaab8 (natpf:591-596).
- **QR**: `.natpf-qr`, `.natpf-sheet .natpf-qr`, `#title-modal .connect-qr .natpf-qr`, `.natpf-phone-hold .hold-qr` fondo #fff
  (natpf:584, ui:1185, ui:788, ui:912): deve restare chiaro (lettura del QR).
- **HUD, stati**: voti speciali `.timing-grade.q-super` #ffb020 e `q-cpu` #fff **con !important** (ui:1624-1628: per cambiarli
  serve `!important`); colpo super `.natpf-meters .meter-power*` arancio (ui:1618-1620); `.natpf-super-hint` (ui:1634);
  `.natpf-gesture[data-state]` verde/giallo/rosso #3be37f/#ffd23f/#ff4d5e (hud:1581-1602); `.natpf-cue-hint b` e `.cue-dot.now`
  #39e58c (hud:1540-1553: **è il verde dell'anello 3D**, va cambiato insieme a CUE_COLORS nel JS, non da solo);
  `.center-banner-text.style-won + .center-banner-sub` #0f7a3c (hud:354); linguette per personaggio `.sb-row[data-sb-look=drop|lob]`
  #2b7fe6 / #ffdd1f (round:433-436); `.pl-avatar-badge` rgba(4,10,28,.85) **!important** (hud:81); `.natpf-hot-rally[data-level="2"]` #ff9a3d (ui:1987).
- **Fine partita, materiali**: cornici di livello `--frame` (hud:1048, 1075-1079), medaglie bronzo/argento/oro (hud:1294-1300),
  corona #ffd84d (hud:1226), `--art` (JS), `.card-badge` perso (hud:1215), card a due giocatori `.end-player*` (hud:965-1006,
  1365-1384), classifica di oggi `.db-*` (ui:2442-2449), voto rivincita `.victory-rematch` (ui:1994-1996).
- **Sfida 1v1 e stesso schermo** (50): natpf:365,448,879,959-971,1021-1040 · hud:142,206,554,560 · ui:1176,1282-1324,1383-1462,1657-1658,2128-2131.
- **Allenamento, lezione, prematch, rivincita, intro** (50): ui:195-394, 480-539, 2003-2008.
- **Minigiochi e risultati** (16): ui:1204-1257. **Calibrazione dell'area (ledwall)** (18): ui:1484, 1518-1570, 2183-2207.
- **Tastiera a schermo** (28): tastiera:24-98. **Suggerimento del servizio** (19): servizio:12-155 (palla #e8ff3a, alone giallo, bordo #4dd7ff).
- **Fiera e stand** (24, nascosti nel generico): ui:2093, 2142-2169, 2222-2282, 2425-2430. **Diagnostica** (31): flow:290-458, ui:1779-1783.
- **Motore base** `styles.css` (181): coperto dalle regole `natpf*`; nelle schermate si vede solo `.victory-result-banner`
  text-shadow rgba(0,0,0,.7) (styles, testo «Vince Ada!»).

## 3. Cosa sovrascrivere per cambiare TUTTO il colore, e cosa no

**a) I token.** Ridefinirli sotto `:root[data-edizione="generico"]` (0,2,0) batte `:root` (0,1,0) in qualunque ordine. Bastano i
tre gruppi del §1 più `--q-*`: ricolorano il 61 % di ciò che si vede. I token locali (`--frame`, `--ink` della card) vanno ridefiniti
sul loro selettore (`.end-card` 0,1,0; `.end-card[data-frame]` 0,2,0); quelli in linea dal JS (`--sb-tab`, `--art`) solo con `!important`.

**b) I colori a mano (§2).** La trappola è la specificità: un selettore più forte dell'originale vince anche sui suoi stati
(`:hover`, `.selected`, `.menu-primary`…) e rompe l'interfaccia (esempio: `.menu-item` più forte di `.menu-item.menu-primary`
→ «Gioca» diventa scuro). Due modi sicuri:
1. **(usato in ponte.css)** stesso selettore dell'originale con il prefisso `:where(:root[data-edizione="generico"])`, che vale
   (0,0,0): specificità identica, vince solo perché il foglio è caricato **per ultimo**. Così sostituisce esattamente la regola di
   oggi e gli stati restano com'erano. Attenzione alle **sorelle**: regole con la stessa specificità che oggi vengono dopo
   l'originale e la battono per ordine; vanno ricopiate dopo. In ponte.css sono 7: ui:761-762 (segmento scelto), ui:1502
   (schermo intero acceso), ui:1029 (Nuovo giocatore), ui:78 e ui:80 (`.btn-primary`, `.btn-ghost`), ui:170 (`.coach-actions .btn`),
   ui:98-99 (`.seg .seg-btn.selected`). Trovate con `lavoro/sorelle.mjs` (sui file) e `lavoro/sorelle-dom.mjs` (sul DOM vero).
2. prefisso `:root[data-edizione="generico"]` (+0,2,0): non dipende dall'ordine, ma bisogna ricopiare **tutti** gli stati della
   famiglia (hover, focus, selected, primary, disabled, is-ready…) nello stesso ordine.
Le 5 dichiarazioni con `!important` (hud:81, ui:1624-1628) si cambiano solo con `!important`.

**c) Non si cambia con il CSS** (disegnato nella scena 3D, nei canvas o nel JS):
- **Scena 3D** (three.js): campo, tribune, pubblico, cielo, cartelloni e fasce «TENNIS SIMULATOR» (natpf_arena_generica.js:13-16,
  `COLORI_GRAFICA`), colori dei campi (natpf_campi.js), giocatori e materiali (player_materials.js), **anello del momento giusto**
  attorno alla palla (natpf_timing_cue.js:42 `CUE_COLORS` bianco/#39e58c/#ff5d6c), anello a terra del voto, scritta «TENNIS
  SIMULATOR» in basso nella partita, tabellone dello stadio (natpf_campo_aperto.js). Il fondo del menu è la scena sfocata.
- **Canvas 2D nell'interfaccia**: anteprime dei campi `.court-prev` (natpf_campi.js:100-140), animazione del gesto nella guida
  `.gesture-demo-canvas` (natpf_gesture_demo.js:80 `BALL='#e3ff36'`, :1086 pillole, :1539-1602 etichette), ritratto animato della
  card di fine (dopo l'ingresso), alone e pioggia attorno alla mascotte (natpf_card_fx.js), alone del colpo super (natpf_power_hud.js:65).
- **SVG generati dal JS**: ritratti dei personaggi `.nt-pl-svg`, `.char-svg`, `.card-portrait-svg` (natpf_personaggi_generici.js),
  illustrazione della presa nel foglio del telefono `.natpf-grip` (site/js/tennis/grip-art.js: #2f6bff, #f0c7a0, #e8ff3a… in
  linea; solo `.onb-art .a-*` e `.guide-svg .a-*` hanno classi CSS, natpf:745-784, flow:228-237). Le icone `.mi-icon`,
  `.tile-icon`, `.fs-ico`, `.end-ico` usano `currentColor`/`stroke` CSS: queste sì si ricolorano.
- **Immagini**: foto della presa nella guida (webp), mascotte della card, contenuto del QR.

## 4. Livello unico di token semantici `--tn-*`

**Scelte (blocco 1 di ponte.css), valori di oggi** — una proposta cambia solo queste:

| `--tn-*` | Oggi | Prende il posto di |
|---|---|---|
| `--tn-bg` | #071233 | `--hud-navy`, html/body, fondo dietro la scena |
| `--tn-bg-deep` | #050a1c | `--ink-950`, veli rgba(5,10,28,α) e rgba(4,10,28,α), tabellone, campi di testo |
| `--tn-surface` | #0d1838 | `--panel-solid`, tessere e voci rgba(13,24,56,α) |
| `--tn-surface-2` | #182a5f | `--ink-700`, scelto/hover rgba(24,42,95,α) |
| `--tn-surface-3` | #16378f | `--lb-blue`, `--hud-panel-2`, base della card di fine |
| `--tn-line` · `--tn-line-strong` | rgba(176,194,255,.16) · .34 | `--line`, `--line-strong` |
| `--tn-text` · `-2` · `-3` | #f4f6fc · #b6c1e0 · #7e8bb3 | `--text*`, `--lb-ink`, `--hud-ink` |
| `--tn-accent` · `--tn-accent-ink` | #e3ff36 · #0a1330 | `--ball`, `--ball-ink`, `--ink-900` |
| `--tn-hot` | #ff3d8b | `--pink`, `--lb-pink`, `--hud-pink` |
| `--tn-cool` | #4dd7ff | «1 game», tessere azzurre della fine, `.card-next` |
| `--tn-ok` · `--tn-warn` · `--tn-bad` | #36e07a · #ffc640 · #ff4f61 | `--ok`, `--warn`, `--bad` |
| `--tn-tint` | #ffffff | velature rgba(255,255,255,α) sulle superfici scure (in un tema chiaro: un colore scuro) |
| `--tn-shadow` · `--tn-radius` | 0 18px 44px rgba(2,6,22,.45) · 16px | `--shadow` · `--r-m` (`--r-s` ×0,625, `--r-l` ×1,375, `--r-card` ×1,625) |
| `--tn-font-display` · `--tn-font-text` | Barlow Condensed… · Barlow… | `--font-display`, `--font-text` |

**Varianti (blocco 2, derivate dalle scelte; il blocco 3 le fissa ai valori di oggi)**: `--tn-panel` (oggi rgba(10,19,48,.88)),
`--tn-surface-top` (#13214f, cima dei fogli), `--tn-bg-glow` (#0b1a4d), `--tn-accent-2` (#e8ff3a: `--lb-ball`, `--hud-ball`),
`--tn-accent-hi` (#efff7a, hover di «Gioca»), `--tn-text-muted` (#a6b6dc: `--lb-muted`, `--hud-muted`; `--lb-line` e `--hud-line`
sono questo colore al 28 % e al 32 %), `--tn-text-soft` (#c9d3f5, card di fine), `--tn-ok-2` (#4cff8a), `--tn-ok-3` (#3be37f,
`--q-green`), `--tn-hot-2` (#ff4d94), `--tn-warn-2` (#ffd23f, `--q-yellow`, scambio caldo, servizio), `--tn-bad-2` (#ff4d5e,
`--q-red`), `--tn-cool-2` (#39d4ff, `--hud-cyan`), `--tn-accent-ink-lb` (#071233, `--lb-navy`), `--tn-accent-ink-fine` (#0b1a52),
`--tn-veil` (#040818), `--tn-card-1/2/3` e `--tn-card-in-1/2/3` (sfumature della card di fine), `--tn-font-hud` (Bahnschrift…:
`--lb-font`, `--hud-font`). Senza il blocco 3 ognuna segue la sua scelta (per esempio `--tn-accent-2 = --tn-accent`).

**Mappa dei tre gruppi** (blocco 4): ui → `--ink-950: bg-deep`, `--ink-900: accent-ink`, `--ink-800: mix(surface-2 30 %, surface)`,
`--ink-700: surface-2`, `--panel: tn-panel`, `--panel-solid: surface`, `--line*`, `--text*`, `--ball: accent`, `--ball-ink:
accent-ink`, `--pink: hot`, `--ok/--warn/--bad`, `--shadow`, `--r-*`, font. lb → `--lb-navy: accent-ink-lb`, `--lb-panel:
mix(bg 86 %)`, `--lb-blue: surface-3`, `--lb-line: mix(text-muted 28 %)`, `--lb-ink: text`, `--lb-muted: text-muted`, `--lb-ball:
accent-2`, `--lb-pink: hot`, `--lb-ok: ok-2`, `--lb-font: font-hud`. hud → `--hud-navy: bg`, `--hud-panel: mix(bg 88 %)`,
`--hud-panel-2: mix(surface-3 92 %)`, `--hud-line: mix(text-muted 32 %)`, `--hud-ink: text`, `--hud-muted: text-muted`,
`--hud-ball: accent-2`, `--hud-pink: hot`, `--hud-cyan: cool-2`, `--hud-ok: ok-2`, `--hud-font: font-hud`. round → `--q-green: ok-3`,
`--q-yellow: warn-2`, `--q-red: bad-2`, `--r-card`. Le trasparenze sono `color-mix(in srgb, var(--tn-x) α %, transparent)`: con i
valori di oggi danno esattamente gli rgba di oggi (color-mix è già usato nel gioco, ui:1229 e ui:2074; Electron 45).
Non collegati apposta: `--blue`, `--gold/--silver/--bronze`, `--nt-*`.

## 5. ponte.css e la prova

`analisi/ponte.css` (blocchi: 1 scelte, 2 varianti, 3 fedeltà a oggi, 4 tre gruppi → `--tn-*`, 5 colori a mano → `--tn-*`, 96
regole). Tutto sotto `:root[data-edizione="generico"]`; niente vw/vh/@media/url()/@import. **Una proposta = copia di ponte.css,
blocco 3 cancellato, valori del blocco 1 cambiati** (e, se serve, le poche regole del §2 «restano scritti a mano»).

Prove fatte (stesso gioco, stessa vetrina):
- **Stili calcolati** di tutti gli elementi visibili (579 elementi × 21 proprietà: colori, ombre, fondi, caratteri, misure,
  rettangoli) in 8 stati (menu, modalità, Pronto, Opzioni, telefono, guida, partita, card di fine): **0 differenze** oltre 2/255
  rispetto a oggi (`lavoro/impronta2.mjs`, `confronta-impronte.mjs`); a tolleranza 0 restano solo scarti di 1/255 (#f3f6fb→#f4f6fc,
  arrotondamenti di color-mix).
- **Schermate** `analisi/ponte-shots` contro `oggi`: menu, mode, match, options, match-1024 al massimo 2/255 per pixel, 0,00 % di
  pixel cambiati; telefono max 5/255; partita 0,14 % (pubblico animato della scena 3D; tabellone, energia e pausa uguali);
  fine 0,71 % (solo il ritratto animato nella card). La guida in `oggi` manca (c'è `pausa.png`): la scheda, foto escluse, è identica.
- **Prova con una tavolozza lontana** (blocco 3 tolto, viola/arancio/turchese): `lavoro/prova-shots/foglio.jpg`: si ricolorano
  menu, tessere, righe, fogli, guida, HUD e card di fine; restano com'erano solo le cose del §3c e i materiali della card
  (cornice di livello, medaglie, fondo del ritratto).
- Contrasti di oggi (WCAG): testo su superficie 16,1; text-2 9,7; text-3 5,2; inchiostro sul giallo 16,2; rosa su fondo 5,5;
  bianco su rosa #ff4d94 («Nuovo giocatore») **3,1: solo testo grande**.

Non verificato: gli stati `:hover/:focus` con il puntatore (controllati solo sulle regole e sul DOM, non a schermo); il carattere
Bahnschrift (qui non c'è: si vede il ripiego); un tema chiaro (il blocco `--tn-tint` lo prevede ma non è provato).
Note a margine: (1) nella vetrina la schermata `fine` dipende dal tempo (4 s fissi): a volte è il banner «Partita tua!», a volte
la card mentre entra; per confronti stabili usare la card dopo 6 s (`lavoro/fine-shot.mjs`). (2) Nella schermata `guida` di oggi
(`lavoro/base-shots/guida.png`) sullo sfondo sfocato della scena si legge **«TORINO»**: nel generico l'arena dell'allenamento mostra
una grafica dell'evento; da segnalare, non è CSS.
