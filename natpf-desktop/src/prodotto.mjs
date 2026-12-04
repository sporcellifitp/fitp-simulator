// B79.6 · Prodotti del programma Windows (decisioni dell'utente del 23/11/2026, docs/b79/piano-separazione.md).
// Un codice, DUE programmi che possono stare sullo stesso PC senza toccarsi:
//   • «fiera»    NATPF Simulator: quello installato allo stand. Nome, appId, cartella dei dati, regola del firewall,
//                nome dell'installer e canale degli aggiornamenti (windows/ sul bucket) sono quelli di sempre: NON si
//                cambiano, altrimenti il programma dello stand smette di aggiornarsi o perde i suoi dati;
//   • «generico» Tennis Simulator: installer nuovo, con appId, nome, cartella dei dati, regola del firewall, cartella dei
//                file salvati e canale degli aggiornamenti propri (tennis-simulator/ sullo stesso bucket).
// Ogni prodotto porta una sola edizione del gioco (natpf-tennis/src/natpf/natpf_edition.js): scripts/prepara.mjs
// controlla che natpf-tennis/dist sia quella, e scrive il prodotto in app/package.json (natpfProdotto), dove lo leggono
// il programma (main.mjs) e la costruzione dell'installer (scripts/costruisci.mjs, build/installatore.nsi).
// Solo dati e funzioni pure: niente Electron, niente file (lo provano i test).
const P = o => Object.freeze(o);
export const PRODOTTI = Object.freeze({
  fiera: P({
    id: 'fiera',
    edizione: 'torino-2026',                 // edizione del gioco che questo programma porta
    nome: 'NATPF Simulator',                 // nome del programma, della finestra, dell'eseguibile («<nome>.exe»)
    pacchetto: 'natpf-simulator',            // name di app/package.json
    appId: 'it.natpf.simulator',
    descrizione: 'NATPF Simulator: tennis 3D con il telefono come racchetta',
    dati: 'NATPF',                           // %LOCALAPPDATA%\<dati>: certificati, impostazioni, registri, aggiornamenti
    scaricati: 'NATPF',                      // Download\<scaricati>: file salvati dal gioco
    regola: 'NATPF Simulator',               // regola del firewall di Windows
    installer: 'NATPF-Simulator-Setup',      // «<installer>-<versione>.exe», e «<installer>.exe» con il nome fisso
    canale: 'windows',                       // cartella sul bucket degli aggiornamenti: <canale>/latest.json
    agente: 'NATPF-Simulator',               // User-Agent delle richieste degli aggiornamenti
    menu: 'NATPF',                           // primo menu della barra
    reteTelefoni: 'certificato della rete NATPF',
    stand: true,                             // voci dello stand nei menu (pannello), trailer dell'evento, registro
    domandaRete: true,                       // all'avvio, senza la regola del firewall, chiede di aprire la rete ai telefoni
    grafica: '',                             // immagini dell'installer: build/<grafica>/installatore-*.bmp ('' = build/)
    soloInstallerProprio: false,             // (come sempre) il manifesto può nominare qualunque .exe del canale
    sitoTelefono: '',                        // B98.15: il telefono resta sulla rete locale (certificato della rete NATPF)
  }),
  // B93 (29/11/2026, scelta dell'utente: «installer windows per Super Shot da installare in parallelo a NATPF Simulator»,
  // nome «Super Shot»): cambia solo quello che si vede (nome del programma, dell'eseguibile, della cartella in Programmi e
  // della voce di disinstallazione, collegamenti, cartella dei file salvati, regola del firewall, menu). Restano quelli di
  // «Tennis Simulator» identificativo, cartella dei dati (impostazioni e certificati non si perdono), prefisso dell'installer
  // e canale degli aggiornamenti: i programmi già installati con quel nome continuano ad accettare gli aggiornamenti del canale
  generico: P({
    id: 'generico',
    edizione: 'generico',
    nome: 'Super Shot',
    pacchetto: 'tennis-simulator',
    appId: 'app.tennissimulator.desktop',
    descrizione: 'Super Shot: tennis 3D con il telefono come racchetta',
    dati: 'TennisSimulator',
    scaricati: 'Super Shot',
    regola: 'Super Shot',
    installer: 'Tennis-Simulator-Setup',
    canale: 'tennis-simulator',
    agente: 'Tennis-Simulator',
    menu: 'Super Shot',
    reteTelefoni: 'certificato della rete del gioco',
    stand: false,
    domandaRete: false,                      // B98.3: prodotto per casa, nessuna domanda sulla rete all'avvio (la regola la crea
                                             // l'installer; se manca si ripara dal menu, a richiesta)
    grafica: 'generico',                     // build/generico/ (scripts/grafica-generico.py); l'icona è la stessa: una palla, senza marchi
    soloInstallerProprio: true,              // accetta solo «Tennis-Simulator-Setup-….exe»: mai l'installer di un altro prodotto
    // B98.15 (decisione dell'utente del 04/12: «internet di base, rete di casa come riserva»). Sito: quello pubblicato
    // dall'utente su Cloudflare Workers (indirizzo dato e confermato il 04/12; super-shot.pages.dev non esiste): il QR apre la pagina del telefono sul sito pubblico (desktop-core.paginaTelefonoDi) e il telefono si collega via internet
    // (PeerJS), senza certificato né firewall. Se all'avvio la pagina o il server di collegamento non rispondono, la rete
    // locale come prima (desktop-core.telefonoInternetPronto)
    sitoTelefono: 'https://long-limit-7a12.s-porcelli.workers.dev',
  }),
});
export const PRODOTTO_BASE = 'fiera';
export const prodottoNoto = id => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(PRODOTTI, id) ? id : null);
// prodotto per nome; senza nome (o con un nome vuoto) quello di sempre, la fiera. Un nome sbagliato è un errore:
// meglio fermare la costruzione che fare l'installer di un prodotto con il nome dell'altro
export function prodotto(id){
  if (id == null || id === '') return PRODOTTI[PRODOTTO_BASE];
  const k = prodottoNoto(String(id).trim().toLowerCase());
  if (!k) throw new Error(`prodotto sconosciuto: ${id} (ci sono: ${Object.keys(PRODOTTI).join(', ')})`);
  return PRODOTTI[k];
}
// prodotto del programma costruito, da app/package.json. Mai errori a programma avviato: un pacchetto senza la voce
// (gli installer fino alla 2026-11-23.1) o con una voce che non si capisce è la fiera, come sempre
export function prodottoDaPacchetto(pkg){
  return PRODOTTI[prodottoNoto(pkg?.natpfProdotto) || PRODOTTO_BASE];
}
// prodotto scelto per la costruzione: NATPF_PRODOTTO=generico (di base: fiera)
export const prodottoDiCostruzione = (env = process.env) => prodotto(env.NATPF_PRODOTTO);

// nomi derivati
export const eseguibile = p => `${p.nome}.exe`;
export const disinstallazione = p => `Disinstalla ${p.nome}.exe`;
export const nomeInstaller = (p, build) => `${p.installer}-${build}.exe`;
export const installerFisso = p => `${p.installer}.exe`;
export const manifestoDi = p => `${p.canale}/latest.json`;
export const versioniDi = p => `${p.canale}/versioni.json`;
// «NATPF-Simulator-Setup-2026-11-23.1.exe» (o lo stesso con .parziale) → versione; null se non è di questo prodotto
export function versioneDaInstaller(p, file){
  const pre = `${p.installer}-`, n = String(file || '');
  const m = /^(.+)\.exe(\.parziale)?$/.exec(n.startsWith(pre) ? n.slice(pre.length) : '');
  return m ? { build: m[1], parziale: !!m[2] } : null;
}

// Controllo dell'edizione prima di impacchettare (scripts/prepara.mjs): la build del gioco deve essere quella del
// prodotto. costruita: natpf-tennis/dist/edizione.json → edizione (null se manca); richiesta: NATPF_EDIZIONE
// dell'ambiente, se c'è (deve dire la stessa cosa: non è più un modo per cambiare l'edizione di un prodotto).
// Dà null se va bene, altrimenti il testo dell'errore.
export function erroreEdizione(p, { costruita = null, richiesta = '' } = {}){
  const comando = p.edizione === 'generico' ? 'npm run build' : `NATPF_EDIZIONE=${p.edizione} npm run build`;
  const r = String(richiesta || '').trim().toLowerCase();
  if (r && r !== p.edizione) return `Il prodotto «${p.id}» (${p.nome}) porta l'edizione «${p.edizione}», ma NATPF_EDIZIONE dice «${r}»: per il gioco generico si usa NATPF_PRODOTTO=generico, per la fiera niente o NATPF_PRODOTTO=fiera.`;
  if (costruita !== p.edizione) return `natpf-tennis/dist è l'edizione «${costruita || 'sconosciuta'}», per ${p.nome} serve «${p.edizione}»: in natpf-tennis esegui «${comando}».`;
  return null;
}
