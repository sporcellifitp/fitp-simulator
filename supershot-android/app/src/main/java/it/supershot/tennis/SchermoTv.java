package it.supershot.tennis;

import android.app.Presentation;
import android.content.Context;
import android.graphics.Color;
import android.os.Bundle;
import android.view.Display;
import android.view.WindowManager;
import android.webkit.WebView;

/**
 * La TV come secondo schermo (B98 TV.2): Android la dà alle app quando il telefono la usa con Smart View o «Trasmetti
 * schermo» verso una TV Miracast (non con il solo mirroring della Chromecast). Qui gira il gioco, in una WebView creata
 * con il contesto della TV (densità e misure della TV, non del telefono).
 */
final class SchermoTv extends Presentation {
  interface Ospite { void preparaPagina(WebView w, boolean tv); }

  private final Ospite ospite;
  WebView gioco;

  SchermoTv(Context c, Display d, Ospite o) { super(c, d); ospite = o; }

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    gioco = new WebView(getContext());
    gioco.setBackgroundColor(Color.rgb(8, 16, 34));
    ospite.preparaPagina(gioco, true);
    setContentView(gioco);
    gioco.loadUrl(Risorse.GIOCO);
  }

  void chiudi() {
    try { dismiss(); } catch (RuntimeException ignorato) {}
    if (gioco != null) { gioco.destroy(); gioco = null; }
  }
}
