package it.natpf.racchetta;

import static org.junit.Assert.*;

import android.content.Intent;

import java.io.File;

import javax.xml.parsers.DocumentBuilderFactory;

import org.junit.Test;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;

/** B76: «Nuovo abbinamento» dalla scorciatoia dell'icona, dall'avviso d'errore e con tre «volume giù» (docs/b76/nuovo-abbinamento.md). */
public class NuovoAbbinamentoTest {
  private static final String ANDROID = "http://schemas.android.com/apk/res/android";
  /** Flag che il launcher mette sulla scorciatoia statica (FLAG_ACTIVITY_NEW_TASK | FLAG_ACTIVITY_CLEAR_TASK). */
  private static final int DAL_LAUNCHER = Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK;

  @Test public void scorciatoiaDaEseguireSoloSeAppenaToccata() {
    assertTrue("app chiusa o aperta: la scorciatoia si esegue", NuovoAbbinamento.daEseguire(NuovoAbbinamento.AZIONE, DAL_LAUNCHER, false));
    assertTrue(NuovoAbbinamento.daEseguire(NuovoAbbinamento.AZIONE, 0, false));
    assertFalse("attività ricreata dopo che Android aveva chiuso l'app: l'abbinamento fatto dopo resta",
        NuovoAbbinamento.daEseguire(NuovoAbbinamento.AZIONE, DAL_LAUNCHER, true));
    assertFalse("riaperta dalle app recenti: l'intent è quello di partenza",
        NuovoAbbinamento.daEseguire(NuovoAbbinamento.AZIONE, DAL_LAUNCHER | Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY, false));
    assertFalse("icona normale", NuovoAbbinamento.daEseguire(Intent.ACTION_MAIN, DAL_LAUNCHER, false));
    assertFalse("link della racchetta", NuovoAbbinamento.daEseguire(Intent.ACTION_VIEW, 0, false));
    assertFalse(NuovoAbbinamento.daEseguire(null, 0, false));
    assertEquals(Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY, NuovoAbbinamento.DALLE_RECENTI);
  }

  @Test public void soloLaScorciatoiaDimenticaLIndirizzo() {
    assertTrue("scorciatoia: come cancellare i dati, ma solo l'indirizzo", NuovoAbbinamento.dimenticaIndirizzo(NuovoAbbinamento.Origine.SCORCIATOIA));
    assertFalse("pulsante dell'avviso: un tocco per sbaglio non perde l'abbinamento", NuovoAbbinamento.dimenticaIndirizzo(NuovoAbbinamento.Origine.AVVISO));
    assertFalse("tre «volume giù»: come prima", NuovoAbbinamento.dimenticaIndirizzo(NuovoAbbinamento.Origine.VOLUME));
  }

  @Test public void notaConLAppFissataDiceComeUscire() {
    for (NuovoAbbinamento.Origine o : NuovoAbbinamento.Origine.values()) {
      String libera = NuovoAbbinamento.nota(o, false), fissata = NuovoAbbinamento.nota(o, true);
      assertFalse(o + ": senza «Fissa app» niente istruzioni per uscire", libera.contains("Fissa app"));
      assertTrue(o + ": con l'app fissata si dice come toglierla", fissata.startsWith(libera) && fissata.contains("togli «Fissa app»"));
    }
    assertTrue(NuovoAbbinamento.nota(NuovoAbbinamento.Origine.SCORCIATOIA, false).contains("non si riapre più"));
    assertTrue(NuovoAbbinamento.nota(NuovoAbbinamento.Origine.AVVISO, false).contains("riaprire l'ultimo collegamento"));
    assertEquals("Schermata dello staff: inquadra un QR nuovo o riapri il collegamento.",
        NuovoAbbinamento.nota(NuovoAbbinamento.Origine.VOLUME, false));
    assertTrue(NuovoAbbinamento.RIGA_STAFF.contains("«Nuovo abbinamento»") && NuovoAbbinamento.RIGA_STAFF.contains("tre volte «volume giù»"));
  }

  @Test public void treVolumeGiuEntroUnSecondoEMezzo() {
    NuovoAbbinamento.TreTasti t = new NuovoAbbinamento.TreTasti();
    assertFalse(t.premuto(1_000));
    assertFalse(t.premuto(1_400));
    assertTrue("terza pressione entro 1,5 s dalla prima", t.premuto(1_900));
    // dopo la schermata dello staff ne servono altre tre
    assertFalse(t.premuto(2_100));
    assertFalse(t.premuto(2_300));
    assertTrue(t.premuto(2_500));
  }

  @Test public void treVolumeGiuLentiNo() {
    NuovoAbbinamento.TreTasti t = new NuovoAbbinamento.TreTasti();
    assertFalse(t.premuto(0));
    assertFalse(t.premuto(800));
    assertFalse("1,6 s dalla prima: troppo lente", t.premuto(1_600));
    // le ultime tre (800, 1600, 1700) stanno in 1,5 s
    assertTrue(t.premuto(1_700));
    NuovoAbbinamento.TreTasti limite = new NuovoAbbinamento.TreTasti();
    limite.premuto(10_000);
    limite.premuto(10_700);
    assertTrue("esattamente 1,5 s: vale", limite.premuto(10_000 + NuovoAbbinamento.TreTasti.FINESTRA_MS));
  }

  @Test public void stessoTastoRimandatoContaUnaVolta() {
    NuovoAbbinamento.TreTasti t = new NuovoAbbinamento.TreTasti();
    assertFalse(t.premuto(5_000));
    assertFalse("lo stesso tasto (stesso istante) rimandato come «non gestito»", t.premuto(5_000));
    assertFalse(t.premuto(5_300));
    assertFalse(t.premuto(5_300));
    assertTrue("tre pressioni vere", t.premuto(5_600));
  }

  /** Revisione: il pulsante giallo solo negli avvisi del collegamento, mai in «Non riesco a fissare l'app». */
  @Test public void pulsanteSoloNegliAvvisiDelCollegamento() {
    assertTrue(NuovoAbbinamento.Avviso.RETE.conPulsante());
    assertTrue(NuovoAbbinamento.Avviso.HTTP.conPulsante());
    assertTrue(NuovoAbbinamento.Avviso.CERTIFICATO.conPulsante());
    assertFalse("«Non riesco a fissare l'app» può stare sopra la partita", NuovoAbbinamento.Avviso.FISSA_APP.conPulsante());
    assertEquals("quattro avvisi: uno nuovo va deciso qui", 4, NuovoAbbinamento.Avviso.values().length);
    for (NuovoAbbinamento.Avviso a : NuovoAbbinamento.Avviso.values()) {
      assertFalse(a + " con la pagina aperta (qualcuno può giocare): mai il pulsante", NuovoAbbinamento.pulsanteVisibile(a, false));
      assertEquals(a + " con la pagina fallita", a.conPulsante(), NuovoAbbinamento.pulsanteVisibile(a, true));
    }
    assertFalse(NuovoAbbinamento.pulsanteVisibile(null, true));
  }

  /** Revisione: tornando in primo piano «Fissa app» solo con la pagina aperta e arrivata (non sull'avviso d'errore). */
  @Test public void alRitornoSiFissaSoloConLaPaginaArrivata() {
    assertTrue("pagina aperta e arrivata: lo staff aveva tolto «Fissa app», si rifissa", NuovoAbbinamento.fissaAlRitorno(true, true));
    assertFalse("pagina visibile ma il PC non ha ancora risposto (avvio, dopo il QR, riprova)", NuovoAbbinamento.fissaAlRitorno(true, false));
    assertFalse("pagina fallita o schermata d'avvio", NuovoAbbinamento.fissaAlRitorno(false, false));
    assertFalse(NuovoAbbinamento.fissaAlRitorno(false, true));
  }

  /** La scorciatoia dell'icona porta l'azione che l'app aspetta, al pacchetto e all'attività giusti. */
  @Test public void scorciatoiaDichiarataNelManifest() throws Exception {
    Document sc = xml("src/main/res/xml/shortcuts.xml");
    NodeList shortcuts = sc.getElementsByTagName("shortcut");
    assertEquals(1, shortcuts.getLength());
    Element s = (Element) shortcuts.item(0);
    assertEquals("@string/scorciatoia_nuovo_abbinamento", s.getAttributeNS(ANDROID, "shortcutShortLabel"));
    Element intent = (Element) s.getElementsByTagName("intent").item(0);
    assertEquals(NuovoAbbinamento.AZIONE, intent.getAttributeNS(ANDROID, "action"));
    assertEquals("it.natpf.racchetta", intent.getAttributeNS(ANDROID, "targetPackage"));
    assertEquals(MainActivity.class.getName(), intent.getAttributeNS(ANDROID, "targetClass"));
    assertTrue(new String(java.nio.file.Files.readAllBytes(file("src/main/res/values/strings.xml").toPath()), "UTF-8")
        .contains("<string name=\"scorciatoia_nuovo_abbinamento\">Nuovo abbinamento</string>"));

    // le scorciatoie statiche si leggono solo dall'attività dell'icona (MAIN + LAUNCHER)
    Document m = xml("src/main/AndroidManifest.xml");
    NodeList acts = m.getElementsByTagName("activity");
    int trovate = 0;
    for (int i = 0; i < acts.getLength(); i++) {
      Element a = (Element) acts.item(i);
      NodeList metas = a.getElementsByTagName("meta-data");
      for (int j = 0; j < metas.getLength(); j++) {
        Element md = (Element) metas.item(j);
        if (!"android.app.shortcuts".equals(md.getAttributeNS(ANDROID, "name"))) continue;
        trovate++;
        assertEquals("@xml/shortcuts", md.getAttributeNS(ANDROID, "resource"));
        assertEquals(".MainActivity", a.getAttributeNS(ANDROID, "name"));
        boolean launcher = false;
        NodeList cats = a.getElementsByTagName("category");
        for (int k = 0; k < cats.getLength(); k++)
          launcher |= "android.intent.category.LAUNCHER".equals(((Element) cats.item(k)).getAttributeNS(ANDROID, "name"));
        assertTrue("la scorciatoia sta nell'attività dell'icona", launcher);
      }
    }
    assertEquals(1, trovate);
  }

  private static File file(String path) {
    File f = new File(path);
    return f.exists() ? f : new File("app", path);   // i test girano nella cartella del modulo (app/)
  }

  private static Document xml(String path) throws Exception {
    DocumentBuilderFactory f = DocumentBuilderFactory.newInstance();
    f.setNamespaceAware(true);
    return f.newDocumentBuilder().parse(file(path));
  }
}
