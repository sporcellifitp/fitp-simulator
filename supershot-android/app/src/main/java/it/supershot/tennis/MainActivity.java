package it.supershot.tennis;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.hardware.display.DisplayManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.util.TypedValue;
import android.view.Display;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

/**
 * Super Shot (B98 TV.2, richiesta dell'utente del 04/12/2026: «giocare anche solo scaricando l'app dal telefono e facendo
 * mirroring sullo schermo: all'improvviso lo schermo diventa il menu e il cellulare il telecomando»; scelta: Android
 * prima). docs/b98/tv.md §6.
 *
 * Il gioco è dentro l'app (Risorse). Appena Android dà la TV come secondo schermo (SchermoTv) il gioco parte lì e il
 * telefono mostra la pagina della racchetta, abbinata da sola: il gioco chiede l'abbinamento con
 * SuperShotApp.abbina(indirizzo) e i messaggi tra le due pagine passano dal ponte (Ponte), senza rete. Senza TV il telefono
 * spiega come collegarla. Se la TV si scollega, si torna a quella schermata.
 * Niente di questo è provato su un telefono vero né su una TV (da qui non si costruisce: lo fa il workflow di GitHub).
 */
public class MainActivity extends Activity implements SchermoTv.Ospite, DisplayManager.DisplayListener {
  private final Handler ui = new Handler(Looper.getMainLooper());
  private DisplayManager schermi;
  private SchermoTv tv;
  private WebView telefono;
  private LinearLayout invito;
  private TextView invitoTesto;

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    FrameLayout root = new FrameLayout(this);
    root.setBackgroundColor(Color.rgb(8, 16, 34));
    setContentView(root);

    telefono = new WebView(this);
    telefono.setBackgroundColor(Color.rgb(8, 16, 34));
    preparaPagina(telefono, false);
    telefono.setVisibility(View.GONE);
    root.addView(telefono, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

    invito = new LinearLayout(this);
    invito.setOrientation(LinearLayout.VERTICAL);
    invito.setGravity(Gravity.CENTER);
    invito.setPadding(dp(28), dp(28), dp(28), dp(28));
    TextView titolo = testo("Super Shot", 40, true);
    invitoTesto = testo("", 20, false);
    Button apri = new Button(this);
    apri.setText("Collega la TV");
    apri.setAllCaps(false);
    apri.setTextSize(TypedValue.COMPLEX_UNIT_SP, 20);
    apri.setOnClickListener(v -> apriTrasmetti());
    invito.addView(titolo);
    LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    lp.topMargin = dp(20);
    invito.addView(invitoTesto, lp);
    LinearLayout.LayoutParams bp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(64));
    bp.topMargin = dp(28);
    invito.addView(apri, bp);
    // (B98 TV, scelta dell'utente del 04/12: senza secondo schermo solo un messaggio chiaro, niente gioco sul telefono)
    TextView nota = testo("Chromecast e telefoni Pixel copiano solo lo schermo: con questi la TV non diventa il campo e "
        + "qui non si gioca. Puoi giocare dal computer su long-limit-7a12.s-porcelli.workers.dev, con il telefono come racchetta.", 15, false);
    nota.setTextColor(Color.rgb(201, 208, 217));
    LinearLayout.LayoutParams np = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
    np.topMargin = dp(24);
    invito.addView(nota, np);
    root.addView(invito, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    mostraInvito();

    schermi = (DisplayManager) getSystemService(DISPLAY_SERVICE);
    schermi.registerDisplayListener(this, ui);
  }

  @Override protected void onResume() { super.onResume(); cercaTv(); }

  @Override protected void onDestroy() {
    schermi.unregisterDisplayListener(this);
    chiudiTv();
    telefono.destroy();
    super.onDestroy();
  }

  /* ---------- la TV come secondo schermo ---------- */

  @Override public void onDisplayAdded(int id) { cercaTv(); }
  @Override public void onDisplayChanged(int id) {}
  @Override public void onDisplayRemoved(int id) {
    if (tv != null && tv.getDisplay().getDisplayId() == id) { chiudiTv(); mostraInvito(); }
  }

  private void cercaTv() {
    if (tv != null) return;
    Display[] d = schermi.getDisplays(DisplayManager.DISPLAY_CATEGORY_PRESENTATION);
    if (d.length == 0) return;
    SchermoTv s = new SchermoTv(this, d[0], this);
    try { s.show(); } catch (WindowManager.InvalidDisplayException | IllegalStateException e) { return; }
    tv = s;
    invitoTesto.setText("Apro il gioco sulla TV…");
  }

  private void chiudiTv() {
    if (tv == null) return;
    tv.chiudi();
    tv = null;
    telefono.loadUrl("about:blank");
    telefono.setVisibility(View.GONE);
  }

  private void mostraInvito() {
    invitoTesto.setText("Collega il telefono alla TV con Smart View o «Trasmetti schermo»: il gioco va sulla TV e il "
        + "telefono diventa la racchetta.");
    invito.setVisibility(View.VISIBLE);
  }

  private void apriTrasmetti() {
    for (String azione : new String[] { "android.settings.CAST_SETTINGS", Settings.ACTION_WIRELESS_SETTINGS, Settings.ACTION_SETTINGS }) {
      try { startActivity(new Intent(azione)); return; } catch (ActivityNotFoundException ignorato) {}
    }
  }

  /* ---------- le due pagine e il ponte ---------- */

  /** Il gioco (sulla TV) chiede di aprire la pagina del telefono già abbinata. */
  void abbina(String url) {
    if (!Risorse.indirizzoTelefono(url)) return;
    ui.post(() -> {
      if (tv == null) return;
      telefono.loadUrl(url);
      telefono.setVisibility(View.VISIBLE);
      invito.setVisibility(View.GONE);
    });
  }

  /** Un testo da una pagina all'altra, nell'ordine in cui arriva. */
  void consegna(boolean daTv, String testo) {
    if (!Ponte.valido(testo)) return;
    String js = Ponte.chiamata(testo);
    ui.post(() -> {
      WebView a = daTv ? telefono : (tv != null ? tv.gioco : null);
      if (a != null) a.evaluateJavascript(js, null);
    });
  }

  /** window.SuperShotApp in ognuna delle due pagine. */
  private final class PonteJs {
    private final boolean daTv;
    PonteJs(boolean daTv) { this.daTv = daTv; }
    @JavascriptInterface public void invia(String testo) { consegna(daTv, testo); }
    @JavascriptInterface public void abbina(String url) { if (daTv) MainActivity.this.abbina(url); }
  }

  @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
  @Override public void preparaPagina(WebView w, boolean daTv) {
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setSupportZoom(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    w.addJavascriptInterface(new PonteJs(daTv), "SuperShotApp");
    w.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        String p = Risorse.percorso(u.getScheme(), u.getHost(), u.getPath());
        if (p == null) return null;
        String tipo = Risorse.tipo(p);
        try {
          return new WebResourceResponse(tipo, Risorse.codifica(tipo), getAssets().open(p));
        } catch (IOException e) {
          // come il sito: le prove della rete locale (/lan/status, /api/…) rispondono 404
          return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }
      }
      // si resta nell'app: niente pagine di altri siti dentro le WebView
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        return !Risorse.HOST.equals(r.getUrl().getHost());
      }
    });
  }

  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() { moveTaskToBack(true); }

  private TextView testo(String s, int sp, boolean grassetto) {
    TextView t = new TextView(this);
    t.setText(s);
    t.setTextColor(Color.WHITE);
    t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
    t.setGravity(Gravity.CENTER);
    if (grassetto) t.setTypeface(Typeface.DEFAULT_BOLD);
    return t;
  }

  private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
}
