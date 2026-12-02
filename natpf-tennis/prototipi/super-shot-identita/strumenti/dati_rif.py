# Genera dati.js per la pagina dei riferimenti: python3 -I dati_rif.py <rif.json> <metodo.json> <uscita/dati.js>
import json, sys
rif = json.load(open(sys.argv[1], encoding='utf-8'))
metodo = json.load(open(sys.argv[2], encoding='utf-8'))
P = [
 ("Il proprio personaggio grande accanto a un menu fermo", "EA FC tiene le voci ferme a sinistra e cambia la scena intorno al calciatore; TopSpin 2K25 mette il giocatore in mezzo al menu. Per noi il personaggio scelto è protagonista e le voci restano grandi e ferme.", ["g15","g01","g42","g33","D16","BE06"]),
 ("Un solo pulsante d'azione, di un colore che non si usa altrove", "Il pulsante verde di FC 25, il PLAY giallo di Brawl Stars. Per noi il lime salvato da Street Arena diventa il colore di GIOCA e basta.", ["g15","g37"]),
 ("Un colore pieno per ogni compito, con un'icona disegnata", "eFootball mette cinque icone quadrate a colori pieni, una per funzione. È quello che l'utente ha salvato di C. Va tenuto senza contatori e badge, se no diventa un gioco da telefono.", ["g23","pin-A229","BE20"]),
 ("Tipografia stretta, maiuscola, spesso corsiva", "Il logo e i titoli di TopSpin 2K25, il CUSTOMIZE di Riders Republic, le scritte lime strettissime dei manifesti sportivi. Il corsivo dà velocità, il dritto solidità.", ["g06","g42","pin-B001","pin-A072","pin-B164","pin-B174"]),
 ("Fondo chiaro con un solo accento forte", "Roller Champions su grigio chiaro con il logo in filigrana, Riders Republic su bianco, il menu chiaro di Virtua Tennis 4. Il fondo chiaro regge se il resto è sobrio.", ["g33","pin-A006","g42","g14","pin-A028"]),
 ("Il campo visto dall'alto come grafica", "Le illustrazioni dei campi in pianta e i giochi visti dall'alto: la geometria del campo è un linguaggio solo nostro e può diventare la griglia del menu.", ["pin-A050","pin-A053","pin-A056","I01","A03"]),
 ("La grafica della diretta TV", "Tabellini, punteggi a pillola, l'HUD essenziale di TopSpin: barre e numeri da televisione si leggono da lontano.", ["pin-B127","pin-A227","D93","D96","g04"]),
 ("Il manifesto con la scritta gigante", "GAME ON, VICTOOORY, NEW GAME: la scritta tagliata dietro i personaggi dà profondità senza effetti.", ["pin-B016","pin-B024","D35","A13","BE13"]),
 ("Due o tre colori e una forma ricorrente", "Lime, nero e bianco per uno sport di racchetta; verde a tagli diagonali; lime, lilla e blu notte. Una tavolozza stretta con un motivo basta a fare identità.", ["pin-B018","pin-B039","pin-B001","pin-B011","BE17","BE15"]),
 ("Un colore per personaggio", "Selezione a colonne di colore pieno, il personaggio sul fondo saturo di Brawl Stars: i nostri 11 personaggi hanno già colori forti.", ["pin-A178","g37","BE07"]),
 ("Mosaico con gerarchia", "TopSpin 2K25 con un riquadro grande e due piccoli, le tre carte di eFootball, NBA 2K25. Da evitare la versione piatta di Matchpoint.", ["g01","g24","g25","g40","g12"]),
 ("Il campo di giorno, stilizzato", "Un campo verde con la terra intorno in pieno sole, campi isometrici, paesaggi stilizzati: la scena del menu può essere un luogo luminoso.", ["A01","A03","A52"]),
 ("Da evitare", "Il solo elenco di voci uguali (Tennis World Tour 2), i riquadri piatti senza personaggi (Matchpoint), la V da sfida (AO Tennis 2), il tunnel al neon (FC 25), contatori e badge ovunque.", ["g09","g12","g07","g19"]),
]
M = {"testa": ["", "Nome", "Tratto distintivo", "Logo", "Menu", "Colore", "3D", "Arcade", "Minimal"], "righe": [
 ["A","Diretta","il menu come la grafica di una diretta TV","tabellone a due righe con il pallino del servizio","colonna di barre da tabellone","bianco e blu notte, lime per GIOCA","personaggio grande su campo da studio","2","4"],
 ["B","Pianta","il campo visto dall'alto è la griglia del menu","monogramma nel rettangolo del campo","voci nei rettangoli del campo","verde acqua del campo, lime","personaggi piccoli sul campo dall'alto","3","4"],
 ["C","Blocchi","colori pieni con un compito e icone grandi","scritta pesante su una forma con il bordo sotto","blocchi di colore con icona","quattro colori a funzioni su fondo chiaro","personaggio grande a ombreggiatura piatta","5","3"],
 ["D","Terra","la terra rossa d'estate, l'Italia detta piano","scritta nel campo di gesso con il tricolore sottile","cornici di gesso","terra, gesso, oltremare","campo in terra al sole","2","4"],
 ["E","Manifesto","la scritta gigante dietro i personaggi","logotipo impilato","elenco tipografico grande","cobalto e lime","personaggi davanti alla scritta","2","5"],
 ["F","Hub","un hub con un riquadro dominante","sigla corsiva nello scudo","schede e mosaico","indaco e colori per riquadro","personaggio dentro il riquadro principale","3","2"],
 ["G","Campetto","il campo da strada dipinto, di giorno","scritta stencil su nastro","nastri inclinati","vernici e lime","campetto con rete metallica","4","3"],
 ["H","Segnali","un sistema di pittogrammi sportivi","pittogramma del giocatore","griglia di segnali","bianco e quattro colori di funzione","personaggio davanti a un pittogramma gigante","2","5"],
 ["I","Studio","il colore del personaggio riempie la scena","pallina con la cucitura a S","pila di pulsanti","colore del personaggio, interfaccia neutra","personaggio enorme in studio","3","4"],
 ["J","Stadio","il menu dentro uno stadio luminoso","emblema rotondo da torneo","striscia da console in basso","cielo, campo, tribune","scena intera, camera che gira","3","4"]]}
dati = {"lead": metodo["lead"], "metodo": metodo["righe"], "metodoNota": metodo["nota"], "riferimenti": rif,
        "pattern": [{"titolo": t, "testo": x, "id": ids} for t, x, ids in P], "matrice": M}
mancanti = sorted({i for _, _, ids in P for i in ids} - {r["id"] for r in rif})
if mancanti: print("id dei pattern senza riferimento:", mancanti)
open(sys.argv[3], "w", encoding="utf-8").write("window.SS_RIF = " + json.dumps(dati, ensure_ascii=False) + ";\n")
print("ok", len(rif))
