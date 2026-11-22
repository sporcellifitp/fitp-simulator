package it.natpf.racchetta;

/**
 * B76 (22/11/2026, richiesta dell'utente): «Nuovo abbinamento». Il telefono si ricollega da solo, ma a volte serve
 * inquadrare di nuovo il QR del PC e l'utente doveva cancellare i dati dell'app (l'app riapre sempre l'ultimo
 * collegamento). Tre strade per tornare alla schermata «Inquadra il QR del PC», nessuna raggiungibile per sbaglio da chi
 * gioca:
 *  - SCORCIATOIA: tenendo premuta l'icona dell'app compare «Nuovo abbinamento» (scorciatoia statica, res/xml/shortcuts.xml).
 *    L'app si apre sulla schermata del QR e dimentica l'indirizzo dell'abbinamento vecchio (all'avvio non lo riapre più);
 *    nient'altro si cancella. Con l'app fissata l'icona non si raggiunge: prima si toglie «Fissa app»;
 *  - AVVISO: il pulsante «Nuovo abbinamento» nell'avviso d'errore del collegamento (PC non raggiungibile, HTTP,
 *    certificato), che c'è solo quando la pagina della racchetta non si apre. L'ultimo collegamento resta («Riapri l'ultimo
 *    collegamento», se il PC torna): un tocco per sbaglio non perde l'abbinamento;
 *  - VOLUME: tre «volume giù» di fila (TreTasti), come dalla 1.0.0.
 * Qui anche le regole dello stand che la revisione ha tolto da MainActivity: quali avvisi hanno il pulsante (Avviso,
 * pulsanteVisibile) e quando l'app si fissa tornando in primo piano (fissaAlRitorno).
 * Niente Android qui: si prova con JUnit (NuovoAbbinamentoTest; i collegamenti in MainActivity con MainActivitySorgenteTest).
 */
public final class NuovoAbbinamento {
  private NuovoAbbinamento() {}

  /** Azione dell'intent della scorciatoia (res/xml/shortcuts.xml). */
  public static final String AZIONE = "it.natpf.racchetta.NUOVO_ABBINAMENTO";
  /** Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY: attività riaperta dalle app recenti (il test controlla che sia uguale). */
  static final int DALLE_RECENTI = 0x00100000;

  public enum Origine { SCORCIATOIA, AVVISO, VOLUME }

  /**
   * L'intent è la scorciatoia «Nuovo abbinamento» da eseguire adesso. No se l'attività è ricreata (Android aveva chiuso
   * l'app) o riaperta dalle app recenti: lì torna l'intent con cui era partita, la scorciatoia è già stata eseguita e
   * rifarla cancellerebbe l'abbinamento fatto dopo.
   */
  public static boolean daEseguire(String azione, int flags, boolean ricreata) {
    return AZIONE.equals(azione) && !ricreata && (flags & DALLE_RECENTI) == 0;
  }

  /** Si dimentica l'indirizzo salvato (l'app non lo riapre più all'avvio)? Solo con la scorciatoia. */
  public static boolean dimenticaIndirizzo(Origine o) {
    return o == Origine.SCORCIATOIA;
  }

  /** Aggiunta alla nota quando l'app è fissata: sulla schermata del QR si resta fissati, si dice come uscire. */
  static final String FISSATA = " L'app resta fissata: per uscire togli «Fissa app» con il gesto di Android"
      + " (di solito Indietro e Panoramica tenuti insieme).";

  /** La nota (in arancione) sulla schermata d'avvio, secondo la strada e se l'app è fissata («Fissa app»). */
  public static String nota(Origine o, boolean fissata) {
    String n;
    switch (o) {
      case SCORCIATOIA:
        n = "Nuovo abbinamento: il collegamento di prima non si riapre più da solo. Inquadra il QR del PC.";
        break;
      case AVVISO:
        n = "Nuovo abbinamento: inquadra il QR del PC. Se il PC di prima torna, puoi anche riaprire l'ultimo collegamento.";
        break;
      default:
        n = "Schermata dello staff: inquadra un QR nuovo o riapri il collegamento.";
    }
    return fissata ? n + FISSATA : n;
  }

  /**
   * Gli avvisi in alto dell'app (revisione della B76: la regola «il pulsante solo con l'avviso d'errore» sta qui, provata,
   * e non in quattro true/false dentro MainActivity):
   *  - RETE «Non raggiungo il PC dello stand… Riprovo da solo…», HTTP «Il PC dello stand risponde con un errore…» e
   *    CERTIFICATO «Il certificato del PC non è valido…»: la pagina della racchetta non si apre, quindi nessuno gioca;
   *    hanno il pulsante «Nuovo abbinamento»;
   *  - FISSA_APP «Non riesco a fissare l'app…»: può comparire sopra la pagina aperta, anche in partita (pin() gira anche
   *    tornando in primo piano), dove un visitatore toccherebbe il pulsante (il blocco dei tocchi B51 vale solo dentro la
   *    pagina, non sopra): mai il pulsante.
   */
  public enum Avviso {
    RETE, HTTP, CERTIFICATO, FISSA_APP;

    /** Avviso del collegamento (la pagina della racchetta non si apre): con il pulsante «Nuovo abbinamento». */
    public boolean conPulsante() {
      return this != FISSA_APP;
    }
  }

  /**
   * Il pulsante «Nuovo abbinamento» dell'avviso si vede: solo in un avviso del collegamento e con la pagina della racchetta
   * fallita (pageFailed di MainActivity). Così anche un avviso scelto male sopra una pagina aperta non lo mostra.
   */
  public static boolean pulsanteVisibile(Avviso a, boolean paginaFallita) {
    return a != null && a.conPulsante() && paginaFallita;
  }

  /**
   * «Fissa app» quando l'app torna in primo piano (onResume): solo con la pagina della racchetta aperta (visibile e non
   * fallita: MainActivity.paginaAperta()) e arrivata davvero (onPageFinished sulla strada buona dopo l'ultimo caricamento).
   * Revisione della B76: prima bastava la pagina visibile, e pageFailed vale false anche prima che il PC risponda (avvio con
   * l'indirizzo salvato, dopo il QR, a ogni riprova): Android chiedeva «Fissare l'app?» anche lì e con l'avviso d'errore;
   * con un Sì l'app restava fissata su una pagina d'errore e la scorciatoia dell'icona non si raggiungeva più. La prima
   * volta l'app si fissa in onPageFinished; qui si rifissa solo dopo che lo staff ha tolto «Fissa app» a pagina aperta.
   */
  public static boolean fissaAlRitorno(boolean paginaAperta, boolean paginaArrivata) {
    return paginaAperta && paginaArrivata;
  }

  /** Una riga per lo staff in fondo alla schermata d'avvio. */
  public static final String RIGA_STAFF = "Staff · Nuovo abbinamento: tieni premuta l'icona dell'app → «Nuovo abbinamento»"
      + " (se l'app è fissata, prima togli «Fissa app»), oppure premi tre volte «volume giù».";

  /**
   * Tre «volume giù» di fila (staff): la terza pressione entro FINESTRA_MS dalla prima. Lo stesso tasto passato due
   * volte (stesso istante di pressione: una vista che lo rimanda come «non gestito») conta una volta sola.
   */
  public static final class TreTasti {
    public static final long FINESTRA_MS = 1500;
    private final long[] premuti = new long[3];
    private int n;
    private long ultimo = Long.MIN_VALUE;

    /** Un «volume giù» (non ripetuto) premuto all'istante downMs: true alla terza pressione entro FINESTRA_MS. */
    public synchronized boolean premuto(long downMs) {
      if (downMs == ultimo) return false;
      ultimo = downMs;
      premuti[n % 3] = downMs;
      n++;
      if (n >= 3 && downMs - premuti[n % 3] <= FINESTRA_MS) {
        n = 0;
        return true;
      }
      return false;
    }
  }
}
