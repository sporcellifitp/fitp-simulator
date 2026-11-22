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
 * Niente Android qui: si prova con JUnit (NuovoAbbinamentoTest).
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
