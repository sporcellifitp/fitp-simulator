package it.natpf.racchetta;

import static org.junit.Assert.*;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.junit.Test;

/**
 * Revisione della B76 (22/11/2026): le garanzie dello stand che stanno in MainActivity e che senza un telefono (né
 * Robolectric) non si provano facendo girare l'attività. Si legge il sorgente, come per il manifest in
 * NuovoAbbinamentoTest: se qualcuno cambia uno di questi collegamenti la prova diventa rossa.
 *  - la scorciatoia «Nuovo abbinamento» non si rifà in un'attività ricreata (cancellerebbe l'abbinamento fatto dopo);
 *  - il pulsante giallo «Nuovo abbinamento» c'è solo negli avvisi del collegamento, mai in «Non riesco a fissare l'app»,
 *    che può comparire sopra la partita (NuovoAbbinamento.Avviso, pulsanteVisibile);
 *  - tornando in primo piano l'app si fissa solo con la pagina della racchetta arrivata davvero, non all'avvio, dopo il
 *    QR, durante le riprove o con l'avviso d'errore (NuovoAbbinamento.fissaAlRitorno).
 */
public class MainActivitySorgenteTest {
  private static final String SORGENTE = "src/main/java/it/natpf/racchetta/MainActivity.java";

  @Test public void scorciatoiaSoloDaUnaAttivitaNuova() throws Exception {
    String c = codice();
    assertTrue("onCreate: un'attività ricreata (stato salvato) non rifà la scorciatoia",
        corpo(c, "onCreate").contains("gestisciIntent(getIntent(), state != null)"));
    assertTrue("onNewIntent: la scorciatoia con l'app aperta si esegue",
        corpo(c, "onNewIntent").contains("gestisciIntent(intent, false)"));
    assertTrue("gestisciIntent decide con NuovoAbbinamento.daEseguire (provata in NuovoAbbinamentoTest)",
        corpo(c, "gestisciIntent").contains("NuovoAbbinamento.daEseguire(intent.getAction(), intent.getFlags(), ricreata)"));
    assertEquals("gestisciIntent si chiama solo da onCreate e da onNewIntent", 2, conta(c, "gestisciIntent(") - 1);   // meno la dichiarazione
  }

  @Test public void pulsanteSoloNegliAvvisiDelCollegamento() throws Exception {
    String c = codice();
    assertTrue("il pulsante si vede secondo NuovoAbbinamento.pulsanteVisibile, con la pagina fallita",
        corpo(c, "showBanner").contains("bannerNuovo.setVisibility(NuovoAbbinamento.pulsanteVisibile(a, pageFailed)"));
    assertEquals("una sola riga decide la visibilità del pulsante (più quella che lo nasconde)",
        2, conta(c, "bannerNuovo.setVisibility("));
    assertTrue("nascondiAvviso nasconde anche il pulsante", corpo(c, "nascondiAvviso").contains("bannerNuovo.setVisibility(View.GONE)"));
    // ogni avviso dice di che tipo è; quello di «Fissa app» (anche sopra la partita) solo in pin()
    int avvisi = conta(c, "showBanner(") - 1;          // meno la dichiarazione
    assertEquals("quattro avvisi: rete, HTTP, certificato, «Fissa app»", 4, avvisi);
    assertEquals(1, conta(corpo(c, "onReceivedError"), "Avviso.RETE)"));
    assertEquals(1, conta(corpo(c, "onReceivedHttpError"), "Avviso.HTTP)"));
    assertEquals(1, conta(corpo(c, "onReceivedSslError"), "Avviso.CERTIFICATO)"));
    assertEquals("«Non riesco a fissare l'app» è FISSA_APP", 1, conta(corpo(c, "pin"), "Avviso.FISSA_APP)"));
    assertEquals("FISSA_APP solo in pin()", 1, conta(c, "Avviso.FISSA_APP"));
  }

  @Test public void alRitornoSiFissaSoloConLaPaginaArrivata() throws Exception {
    String c = codice();
    String resume = corpo(c, "onResume");
    assertTrue("onResume fissa solo con la pagina aperta e arrivata",
        resume.contains("if (NuovoAbbinamento.fissaAlRitorno(paginaAperta(), paginaArrivata)) pin();"));
    assertEquals("in onResume un solo pin()", 1, conta(resume, "pin();"));
    assertEquals("pin() si chiama solo da onPageFinished e da onResume", 2, conta(c, " pin();"));
    assertEquals(1, conta(corpo(c, "onPageFinished"), "pin();"));

    // «arrivata» diventa vera solo in onPageFinished, dopo il controllo della pagina fallita e subito prima di pin()
    assertEquals(1, conta(c, "paginaArrivata = true"));
    String fine = corpo(c, "onPageFinished");
    int controllo = fine.indexOf("pageFailed) return;"), vera = fine.indexOf("paginaArrivata = true;"), fissa = fine.indexOf("pin();");
    assertTrue("onPageFinished: prima il controllo dell'errore, poi «arrivata», poi pin()", controllo >= 0 && controllo < vera && vera < fissa);
    // e torna falsa a ogni caricamento nuovo, errore, schermata d'avvio o pagina chiusa
    for (String m : new String[] {"openPage", "showStart", "onPageStarted", "onReceivedError", "onReceivedHttpError",
        "onReceivedSslError", "onRenderProcessGone"})
      assertTrue(m + ": paginaArrivata = false", corpo(c, m).contains("paginaArrivata = false;"));
  }

  // ---------- lettura del sorgente ----------

  /** Il sorgente senza commenti e con le stringhe vuote (le graffe e le parole dentro non contano). */
  static String codice() throws Exception {
    File f = new File(SORGENTE);
    if (!f.exists()) f = new File("app", SORGENTE);          // i test girano nella cartella del modulo (app/)
    String s = new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8);
    StringBuilder out = new StringBuilder(s.length());
    for (int i = 0; i < s.length(); i++) {
      char ch = s.charAt(i);
      if (ch == '/' && i + 1 < s.length() && s.charAt(i + 1) == '/') {
        while (i < s.length() && s.charAt(i) != '\n') i++;
        out.append('\n');
      } else if (ch == '/' && i + 1 < s.length() && s.charAt(i + 1) == '*') {
        int fine = s.indexOf("*/", i + 2);
        i = fine < 0 ? s.length() : fine + 1;
        out.append(' ');
      } else if (ch == '"' || ch == '\'') {
        out.append(ch);
        for (i++; i < s.length() && s.charAt(i) != ch; i++) if (s.charAt(i) == '\\') i++;
        out.append(ch);
      } else {
        out.append(ch);
      }
    }
    return out.toString();
  }

  /** Il corpo (tra le graffe) dell'unico metodo con quel nome. */
  static String corpo(String c, String nome) {
    Matcher m = Pattern.compile("\\b(?:void|boolean)\\s+" + Pattern.quote(nome) + "\\s*\\([^)]*\\)[^{;]*\\{").matcher(c);
    assertTrue("metodo " + nome + " non trovato", m.find());
    int inizio = m.end();
    assertFalse("metodo " + nome + " dichiarato due volte", m.find());
    int livello = 1;
    for (int i = inizio; i < c.length(); i++) {
      if (c.charAt(i) == '{') livello++;
      else if (c.charAt(i) == '}' && --livello == 0) return c.substring(inizio, i);
    }
    throw new AssertionError("graffe non chiuse in " + nome);
  }

  static int conta(String s, String cosa) {
    int n = 0;
    for (int i = s.indexOf(cosa); i >= 0; i = s.indexOf(cosa, i + cosa.length())) n++;
    return n;
  }
}
