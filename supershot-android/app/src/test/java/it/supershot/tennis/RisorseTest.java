package it.supershot.tennis;

import static org.junit.Assert.*;

import org.junit.Test;

/** Il gioco servito dall'app (B98 TV.2): percorsi dentro assets/, tipi, pagina del telefono accettata solo se è quella. */
public class RisorseTest {
  @Test public void percorsiDelGioco() {
    assertEquals("index.html", Risorse.percorso("https", Risorse.HOST, "/"));
    assertEquals("index.html", Risorse.percorso("https", Risorse.HOST, "/index.html"));
    assertEquals("natpf/tennis/racchetta.html", Risorse.percorso("https", Risorse.HOST, "/natpf/tennis/racchetta.html"));
    assertEquals("assets/index-x.js", Risorse.percorso("https", Risorse.HOST, "/assets/index-x.js"));
    assertEquals("natpf/index.html", Risorse.percorso("https", Risorse.HOST, "/natpf/"));
  }

  @Test public void fuoriDallAppNiente() {
    assertNull("altro sito", Risorse.percorso("https", "example.com", "/index.html"));
    assertNull("http", Risorse.percorso("http", Risorse.HOST, "/index.html"));
    assertNull("risalita", Risorse.percorso("https", Risorse.HOST, "/../x"));
    assertNull(Risorse.percorso("https", Risorse.HOST, "/a//b"));
    assertNull(Risorse.percorso("https", Risorse.HOST, null));
  }

  @Test public void tipi() {
    assertEquals("text/html", Risorse.tipo("index.html"));
    assertEquals("text/javascript", Risorse.tipo("a/b.JS"));
    assertEquals("application/wasm", Risorse.tipo("x.wasm"));
    assertEquals("model/gltf-binary", Risorse.tipo("m.glb"));
    assertEquals("image/webp", Risorse.tipo("r.webp"));
    assertEquals("application/octet-stream", Risorse.tipo("pose.data"));
    assertEquals("utf-8", Risorse.codifica("text/css"));
    assertNull(Risorse.codifica("image/png"));
  }

  @Test public void giocoConIlPonte() {
    assertEquals("https://appassets.androidplatform.net/index.html?app=1", Risorse.GIOCO);
  }

  @Test public void paginaDelTelefono() {
    String buono = Risorse.TELEFONO + "?app=1&ed=generico&lg=it#s=racchetta-tel-abc&k=xyz";
    assertTrue(Risorse.indirizzoTelefono(buono));
    assertFalse("senza app=1", Risorse.indirizzoTelefono(Risorse.TELEFONO + "?ed=generico#s=a&k=b"));
    assertFalse("senza abbinamento", Risorse.indirizzoTelefono(Risorse.TELEFONO + "?app=1"));
    assertFalse("altro sito", Risorse.indirizzoTelefono("https://example.com/natpf/tennis/racchetta.html?app=1#s=a&k=b"));
    assertFalse("altra pagina", Risorse.indirizzoTelefono(Risorse.ORIGINE + "/index.html?app=1#s=a&k=b"));
    assertFalse("app=10", Risorse.indirizzoTelefono(Risorse.TELEFONO + "?app=10#s=a&k=b"));
    assertFalse(Risorse.indirizzoTelefono(null));
  }
}
