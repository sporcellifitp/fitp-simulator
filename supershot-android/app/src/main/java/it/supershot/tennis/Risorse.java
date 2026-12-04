package it.supershot.tennis;

import java.util.Locale;

/**
 * Il gioco dentro l'app (B98 TV.2): i file della build generica (natpf-tennis/dist, copiati in assets/ da
 * prepara-gioco.mjs) serviti all'indirizzo https://appassets.androidplatform.net/ (dominio riservato da Android alle app,
 * mai su internet). In https la pagina è un «contesto sicuro»: i sensori del telefono (devicemotion) funzionano. Il gioco
 * usa percorsi assoluti (/natpf/…): per questo è alla radice del dominio.
 * Solo logica (senza Android), provata in RisorseTest.
 */
final class Risorse {
  static final String HOST = "appassets.androidplatform.net";
  static final String ORIGINE = "https://" + HOST;
  /** Il gioco nell'app: «app=1» accende il ponte (site/js/tennis/app-transport.js). */
  static final String GIOCO = ORIGINE + "/index.html?app=1";
  /** La pagina del telefono (racchetta) che il gioco chiede di aprire con abbina(). */
  static final String TELEFONO = ORIGINE + "/natpf/tennis/racchetta.html";

  private Risorse() {}

  /** Percorso dentro assets/ per un indirizzo dell'app, o null se non è dell'app o prova a uscire dalla cartella. */
  static String percorso(String scheme, String host, String path) {
    if (!"https".equals(scheme) || !HOST.equals(host) || path == null) return null;
    String p = path.startsWith("/") ? path.substring(1) : path;
    if (p.isEmpty()) p = "index.html";
    if (p.endsWith("/")) p += "index.html";
    if (p.contains("..") || p.contains("\\") || p.contains("//")) return null;
    return p;
  }

  /** Tipo del file dall'estensione (quelli della build del gioco). */
  static String tipo(String p) {
    String e = p.substring(p.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
    switch (e) {
      case "html": return "text/html";
      case "js": case "mjs": return "text/javascript";
      case "css": return "text/css";
      case "json": case "webmanifest": return "application/json";
      case "svg": return "image/svg+xml";
      case "png": return "image/png";
      case "jpg": case "jpeg": return "image/jpeg";
      case "webp": return "image/webp";
      case "gif": return "image/gif";
      case "ico": return "image/x-icon";
      case "mp4": return "video/mp4";
      case "webm": return "video/webm";
      case "mp3": return "audio/mpeg";
      case "ogg": return "audio/ogg";
      case "wav": return "audio/wav";
      case "glb": return "model/gltf-binary";
      case "gltf": return "model/gltf+json";
      case "wasm": return "application/wasm";
      case "woff2": return "font/woff2";
      case "woff": return "font/woff";
      case "ttf": return "font/ttf";
      case "txt": return "text/plain";
      default: return "application/octet-stream";
    }
  }

  /** Testi: con la codifica (UTF-8); il resto senza. */
  static String codifica(String tipo) {
    return tipo.startsWith("text/") || tipo.equals("application/json") || tipo.equals("image/svg+xml") ? "utf-8" : null;
  }

  /** La pagina del telefono chiesta dal gioco: solo quella dell'app, con «app=1» e l'abbinamento (#s=…&k=…). */
  static boolean indirizzoTelefono(String url) {
    if (url == null || url.length() > 2048) return false;
    if (!url.startsWith(TELEFONO + "?")) return false;
    int h = url.indexOf('#');
    String q = h < 0 ? url.substring(TELEFONO.length() + 1) : url.substring(TELEFONO.length() + 1, h);
    boolean app = false;
    for (String kv : q.split("&")) if (kv.equals("app=1")) app = true;
    return app && h > 0 && url.indexOf("s=", h) > 0 && url.indexOf("k=", h) > 0;
  }
}
