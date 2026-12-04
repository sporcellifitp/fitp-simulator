package it.supershot.tennis;

/**
 * Ponte tra le due pagine dell'app (B98 TV.2): il gioco sulla TV e la pagina del telefono si mandano testi (JSON) con
 * window.SuperShotApp.invia(testo); l'app li consegna all'altra pagina chiamando window.__superShotApp(testo)
 * (contratto in site/js/tennis/app-transport.js). Qui la parte senza Android: limiti e testo della chiamata.
 */
final class Ponte {
  /** Come MAX_TESTO di app-transport.js: oltre, il messaggio si scarta (la pagina lo scarterebbe comunque). */
  static final int MAX = 65536;

  private Ponte() {}

  static boolean valido(String testo) { return testo != null && !testo.isEmpty() && testo.length() <= MAX; }

  /** Codice da eseguire nell'altra pagina: il testo come stringa JavaScript, con ogni carattere speciale protetto. */
  static String chiamata(String testo) {
    return "window.__superShotApp&&window.__superShotApp(" + stringaJs(testo) + ")";
  }

  /** Stringa JavaScript tra virgolette: barre, virgolette, a capo, caratteri di controllo e U+2028/U+2029 protetti. */
  static String stringaJs(String s) {
    StringBuilder b = new StringBuilder(s.length() + 16).append('"');
    for (int i = 0; i < s.length(); i++) {
      char c = s.charAt(i);
      switch (c) {
        case '"': b.append("\\\""); break;
        case '\\': b.append("\\\\"); break;
        case '\n': b.append("\\n"); break;
        case '\r': b.append("\\r"); break;
        case '\t': b.append("\\t"); break;
        case '<': b.append("\\u003c"); break;
        default:
          if (c < 0x20 || c == 0x2028 || c == 0x2029) b.append(String.format("\\u%04x", (int) c));
          else b.append(c);
      }
    }
    return b.append('"').toString();
  }
}
