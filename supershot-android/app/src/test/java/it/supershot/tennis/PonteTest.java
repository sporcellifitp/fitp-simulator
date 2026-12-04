package it.supershot.tennis;

import static org.junit.Assert.*;

import org.junit.Test;

/** Ponte tra le due pagine (B98 TV.2): il testo arriva all'altra pagina identico, qualunque carattere contenga. */
public class PonteTest {
  @Test public void chiamataDellAltraPagina() {
    assertEquals("window.__superShotApp&&window.__superShotApp(\"{\\\"a\\\":\\\"x\\\"}\")", Ponte.chiamata("{\"a\":\"x\"}"));
  }

  @Test public void caratteriProtetti() {
    assertEquals("\"a\\\\b\"", Ponte.stringaJs("a\\b"));
    assertEquals("\"\\n\\r\\t\"", Ponte.stringaJs("\n\r\t"));
    assertEquals("\"\\u2028\\u2029\\u0000\"", Ponte.stringaJs("\u2028\u2029\u0000"));
    assertEquals("\"\\u003c/script>\"", Ponte.stringaJs("</script>"));
    assertEquals("\"perché «sì»\"", Ponte.stringaJs("perché «sì»"));
  }

  @Test public void limiti() {
    assertFalse(Ponte.valido(null));
    assertFalse(Ponte.valido(""));
    assertTrue(Ponte.valido("x"));
    assertTrue(Ponte.valido("x".repeat(Ponte.MAX)));
    assertFalse(Ponte.valido("x".repeat(Ponte.MAX + 1)));
  }
}
