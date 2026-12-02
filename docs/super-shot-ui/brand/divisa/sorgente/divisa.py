# Super Shot · Divisa rifinita (D1, D2) e sei icone della stessa famiglia.
# Lettere in tracciati con fontTools + HarfBuzz (forme.py del giro «dieci», in ../../scelti/sorgente/).
# Uso: python3 divisa.py <cartella di uscita> <cartella dei pacchetti Fontsource 5.3.0>
import os, sys, math, json
sys.dont_write_bytecode = True   # niente __pycache__ nella cartella di scelti/
QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(QUI, '..', '..', 'scelti', 'sorgente'))
from forme import percorso

OUT = sys.argv[1]
FDL = sys.argv[2]
ARCH = f'{FDL}/fontsource-variable-archivo-5.3.0/package/files/archivo-latin-wdth-italic.woff2'
NOTTE, LIME, BIANCO = '#10131A', '#C8F031', '#FFFFFF'
SK = math.tan(math.radians(10))          # inclinazione del corsivo di Archivo (post.italicAngle = -10)
WD = 125                                 # larghezza: la più larga di Archivo

# pesi e spaziature della Divisa rifinita
SUPER_W, SHOT_W = 340, 900               # prima 300 e 900: SUPER regge meglio a 44 px
SUPER_LS, SHOT_LS = 0.022, -0.012        # il chiaro prende aria, il nero si stringe
GIUNTO = 0.010                           # aria in più tra R e S (in em), sopra gli avanzamenti del carattere

def r(v): return ('%.2f' % v).rstrip('0').rstrip('.')

def T(text, size, x=0, y=0, w=900, ls=0.0, wd=WD):
    d, adv, b = percorso(ARCH, text, size, x, y, wght=w, wdth=wd, ls=ls)
    return d, adv, b

def svg(w, h, body, title, vb=None):
    vb = vb or f'0 0 {r(w)} {r(h)}'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{r(w)}" height="{r(h)}" '
            f'role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n')

def salva(rel, s):
    p = os.path.join(OUT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w').write(s); return rel

def misure(size):
    """Altezza delle maiuscole e spessore dell'asta del nero (H) alla grandezza data."""
    cap = -T('H', size)[2][1]
    _, _, bi = T('I', size, w=SHOT_W)
    asta = (bi[2] - bi[0]) - cap * SK
    return cap, asta

# ------------------------------------------------------------------ D1 · Divisa netta
def d1(C, size=200):
    ink, shot = C['ink'], C['shot']
    d_su, adv_su, b_su = T('SUPER', size, 0, 0, SUPER_W, SUPER_LS)
    x2 = adv_su + GIUNTO * size
    d_sh, adv_sh, b_sh = T('SHOT', size, x2, 0, SHOT_W, SHOT_LS)
    x0 = min(b_su[0], b_sh[0]); y0 = min(b_su[1], b_sh[1])
    x1 = max(b_su[2], b_sh[2]); y1 = max(b_su[3], b_sh[3])
    body = f'<path d="{d_su}" fill="{ink}"/><path d="{d_sh}" fill="{shot}"/>'
    return body, (x0, y0, x1, y1)

# ------------------------------------------------------------------ D2 · Divisa su due righe
def d2(C, size=200):
    """SUPER chiaro sopra, SHOT nero sotto, giustificati alla stessa larghezza lungo l'inclinazione del corsivo;
    la banda è un parallelogramma a 10° spesso quanto l'asta di SHOT."""
    _, _, b_su0 = T('SUPER', size, 0, 0, SUPER_W, SUPER_LS)
    cap = -b_su0[1]
    wsu = b_su0[2] - b_su0[0]
    _, _, b_sh0 = T('SHOT', size, 0, 0, SHOT_W, SHOT_LS)
    wsh = b_sh0[2] - b_sh0[0]
    k = wsu / wsh                       # SHOT ingrandito fino alla larghezza di SUPER
    s2 = size * k
    cap2 = cap * k
    gap = cap * 0.20                    # aria tra le righe
    base2 = gap + cap2                  # linea di base di SHOT (quella di SUPER è 0)
    # sinistra di SUPER a x = 0; SHOT parte più indietro lungo la pendenza
    d_su, _, b_su = T('SUPER', size, -b_su0[0], 0, SUPER_W, SUPER_LS)
    off = -base2 * SK                    # spostamento della riga sotto lungo i 10°
    d_sh, _, b_sh = T('SHOT', s2, off - b_sh0[0] * k, base2, SHOT_W, SHOT_LS)
    _, asta = misure(s2)
    bw = asta * C.get('banda', 1.0)
    bgap = gap * 1.5
    yt, yb = -cap, base2
    # il bordo destro della banda corre parallelo all'attacco delle righe, a distanza bgap
    xr_b = min(b_su[0], b_sh[0] + base2 * SK) - bgap           # bordo destro della banda alla quota y = 0
    xb = xr_b - (yb - 0) * SK            # bordo destro alla base della banda
    band = (f'M{r(xb - bw)} {r(yb)}L{r(xb - bw + (yb - yt) * SK)} {r(yt)}'
            f'H{r(xb + (yb - yt) * SK)}L{r(xb)} {r(yb)}Z')
    body = (f'<path d="{band}" fill="{C["band"]}"/><path d="{d_su}" fill="{C["ink"]}"/>'
            f'<path d="{d_sh}" fill="{C["shot"]}"/>')
    x0 = xb - bw; x1 = max(b_su[2], b_sh[2])
    return body, (x0, yt, x1, max(yb, b_sh[3]))

# nel menu: (altezza a schermo in px, margine della piastra in frazione dell'altezza del disegno)
MENU = {'D1-divisa-netta': (56, 0.50), 'D2-divisa-due-righe': (96, 0.17)}

FONDI = {
    'pos':  dict(bg=BIANCO, ink=NOTTE, shot=NOTTE, band=LIME),
    'neg':  dict(bg=NOTTE, ink=BIANCO, shot=LIME, band=LIME),
    'lime': dict(bg=LIME, ink=NOTTE, shot=NOTTE, band=NOTTE),
}

def tavola(fn, C, title, padk=0.10):
    body, (x0, y0, x1, y1) = fn(C)
    w, h = x1 - x0, y1 - y0
    pad = h * padk * 2.2 if w > 3 * h else max(w, h) * padk
    W, H = w + 2 * pad, h + 2 * pad
    g = f'<g transform="translate({r(pad - x0)} {r(pad - y0)})">{body}</g>'
    return svg(W, H, f'<rect width="{r(W)}" height="{r(H)}" fill="{C["bg"]}"/>' + g, title), (W, H)

def piastra(fn, C, title, padk):
    """Versione per il menu: piastra con angoli di 4 px a schermo (altezza decisa dopo)."""
    body, (x0, y0, x1, y1) = fn(C)
    w, h = x1 - x0, y1 - y0
    pad = h * padk
    W, H = w + 2 * pad, h + 2 * pad
    g = f'<g transform="translate({r(pad - x0)} {r(pad - y0)})">{body}</g>'
    return (W, H, g)

# ------------------------------------------------------------------ GRIGLIA DI 16 PX
# Per le versioni a 16 px cerco grandezza e posizione della S che mettono le tre barre orizzontali sui pixel interi
# (meno pixel a metà grigio = forma più netta). Rasterizzo con PIL a 16× e misuro la copertura di ogni pixel.
from fontTools.pens.basePen import BasePen
from PIL import Image, ImageDraw
from forme import carica

class Piatta(BasePen):
    def __init__(self, gs, t):
        super().__init__(gs); self.t = t; self.cont = []; self.cur = []
    def _moveTo(self, p): self.cur = [self.t(p)]
    def _lineTo(self, p): self.cur.append(self.t(p))
    def _curveToOne(self, a, b, c):
        p0 = self._getCurrentPoint()
        for i in range(1, 9):
            u = i / 8; v = 1 - u
            self.cur.append(self.t((v**3*p0[0]+3*v*v*u*a[0]+3*v*u*u*b[0]+u**3*c[0], v**3*p0[1]+3*v*v*u*a[1]+3*v*u*u*b[1]+u**3*c[1])))
    def _qCurveToOne(self, a, b):
        p0 = self._getCurrentPoint()
        for i in range(1, 9):
            u = i / 8; v = 1 - u
            self.cur.append(self.t((v*v*p0[0]+2*v*u*a[0]+u*u*b[0], v*v*p0[1]+2*v*u*a[1]+u*u*b[1])))
    def _closePath(self): self.cont.append(self.cur); self.cur = []
    _endPath = _closePath

# taglio ottico per i 16 px: la S nera larga chiude gli occhielli a un pixel; un poco più stretta e appena meno nera
# li tiene aperti. Stesso carattere (Archivo corsivo), solo gli assi wght e wdth.
OTT16 = dict(w=int(os.environ.get('W16', 820)), wd=int(os.environ.get('WD16', 108)))

def S_poligoni(size, x, y, w=900, wd=WD):
    f, _ = carica(ARCH, w, wd)
    k = size / f['head'].unitsPerEm
    name = f.getBestCmap()[ord('S')]
    pen = Piatta(f.getGlyphSet(), lambda p: (x + p[0] * k, y - p[1] * k))
    f.getGlyphSet()[name].draw(pen)
    return pen.cont

def nitidezza(h, cx, cy, maxw, extra=()):
    d0, b = S_glifo(1000, OTT16['w'], wd=OTT16['wd'])
    if maxw: h = min(h, maxw * (b[3] - b[1]) / (b[2] - b[0]))
    sz, x, y = centra(b, cx, cy, h, 1000)
    SS = 16
    im = Image.new('L', (16 * SS, 16 * SS), 0); dr = ImageDraw.Draw(im)
    for ox, oy in ((0, 0),) + tuple(extra):
        for c in S_poligoni(sz, x + ox, y + oy, OTT16['w'], OTT16['wd']):
            dr.polygon([(px * SS, py * SS) for px, py in c], fill=255)
    small = im.resize((16, 16), Image.BOX)
    v = [p / 255 for p in small.get_flattened_data()]
    return sum(min(c, 1 - c) for c in v), h

def miglior_S(hs, cxs, cys, maxw=None, extra=()):
    best = None
    for h in hs:
        for cx in cxs:
            for cy in cys:
                sc, hh = nitidezza(h, cx, cy, maxw, extra)
                sc -= 1.0 * hh             # a parità di nitidezza, più grande è meglio
                if best is None or sc < best[0]: best = (sc, h, cx, cy)
    return best[1:]

def rng(a, b, st):
    n = int(round((b - a) / st)); return [a + i * st for i in range(n + 1)]

# ------------------------------------------------------------------ ICONE
# Griglia 1024, angoli 224 (come le icone dei giri precedenti). Al massimo due colori, fondo compreso.
def S_glifo(size, w=900, x=0, y=0, wd=WD):
    d, adv, b = T('S', size, x, y, w, wd=wd)
    return d, b

def centra(b, cx, cy, h_target, size):
    """Scala e posizione per un glifo di bounds b (a grandezza `size`) alto h_target centrato in (cx, cy)."""
    k = h_target / (b[3] - b[1])
    s = size * k
    w = (b[2] - b[0]) * k
    x = cx - w / 2 - b[0] * k
    y = cy + (b[3] - b[1]) * k / 2 - b[3] * k
    return s, x, y

def banda(xc, ym, bw, yt, yb):
    """Parallelogramma a 10°: centro xc alla quota ym, largo bw, da yt a yb (la cima pende a destra)."""
    def x(y): return xc + (ym - y) * SK
    return (f'M{r(x(yb) - bw / 2)} {r(yb)}L{r(x(yt) - bw / 2)} {r(yt)}'
            f'H{r(x(yt) + bw / 2)}L{r(x(yb) + bw / 2)} {r(yb)}Z')

def tile(fill, R=1024, rx=224):
    return f'<rect width="{r(R)}" height="{r(R)}" rx="{r(rx)}" fill="{fill}"/>'

def S_at(h, cx, cy, w=900, R=1024, maxw=None):
    wd = WD
    if R == 16: w, wd = OTT16['w'], OTT16['wd']
    d0, b = S_glifo(1000, w, wd=wd)
    if maxw:                                # la S di Archivo largo è più larga che alta
        h = min(h, maxw * (b[3] - b[1]) / (b[2] - b[0]))
    s, x, y = centra(b, cx, cy, h, 1000)
    d, bb = S_glifo(s, w, x, y, wd)
    return d, bb

RX = 224 / 1024
G16 = {}   # parametri trovati per la griglia di 16 px (scritti in indice.json)

def S16(nome, hs, cxs, cys, maxw, extra=()):
    if nome not in G16:
        h, cx, cy = miglior_S(hs, cxs, cys, maxw, extra)
        G16[nome] = dict(h=round(h, 2), cx=round(cx, 2), cy=round(cy, 2))
    g = G16[nome]
    return g['h'], g['cx'], g['cy']

# I1 · S piena: la S nera di Archivo largo che riempie il quadrato, lime su blu notte
def i1(R=1024, g16=False):
    if g16:
        h, cx, cy = S16('I1', rng(11.4, 13.6, 0.2), rng(7.4, 8.6, 0.1), rng(7.6, 8.4, 0.1), 15.0)
        d, _ = S_at(h, cx, cy, R=16, maxw=15.0)
        return tile(NOTTE, 16, 3) + f'<path d="{d}" fill="{LIME}"/>'
    d, _ = S_at(0.84 * R, R / 2, R / 2, R=R, maxw=0.86 * R)
    return tile(NOTTE, R, R * RX) + f'<path d="{d}" fill="{LIME}"/>'

# I2 · S tagliata dalla banda: il quadrato è diviso a 10° come una maglia a due colori (blu notte | lime);
# la S cambia colore passando il taglio. Una divisione a metà, non un'asta: niente segno del dollaro.
def i2(R=1024, g16=False):
    if g16:
        h, cx, cy = S16('I2', rng(11.4, 13.4, 0.2), rng(7.4, 8.6, 0.1), rng(7.6, 8.4, 0.1), 14.6)
        d, _ = S_at(h, cx, cy, R=16, maxw=14.6)
        xc, rx, cid = 8.6, 3, 'k16'
    else:
        d, _ = S_at(0.80 * R, R / 2, R / 2, R=R, maxw=0.84 * R)
        xc, rx, cid = 0.535 * R, R * RX, 'k'
    half = banda(xc + R, R / 2, 2 * R, -R * 0.1, R * 1.1)      # dal taglio fino oltre il bordo destro
    return (f'<defs><clipPath id="t{cid}"><rect width="{r(R)}" height="{r(R)}" rx="{r(rx)}"/></clipPath>'
            f'<clipPath id="{cid}"><path d="{half}"/></clipPath></defs>'
            f'<g clip-path="url(#t{cid})">{tile(NOTTE, R, 0)}<path d="{half}" fill="{LIME}"/></g>'
            f'<path d="{d}" fill="{LIME}"/><path d="{d}" fill="{NOTTE}" clip-path="url(#{cid})"/>')

# I3 · Due S sovrapposte: corsive e tonde, quella davanti staccata da un filo del fondo; niente squadrature
def i3(R=1024, g16=False):
    if g16:
        dx, dy = 3, 2                       # spostamento intero: tutte e due restano sulla griglia
        h, cx, cy = S16('I3', rng(9.0, 10.6, 0.2), rng(6.0, 6.8, 0.1), rng(6.4, 7.4, 0.1), 10.4, ((dx, dy),))
        d1_, _ = S_at(h, cx, cy, R=16, maxw=10.4)
        d2_, _ = S_at(h, cx + dx, cy + dy, R=16, maxw=10.4)
        sw, rx = 1.0, 3
    else:
        h, dx, dy, mw = 0.56 * R, R * 0.25, R * 0.13, 0.58 * R
        d1_, _ = S_at(h, R / 2 - dx / 2, R / 2 - dy / 2, R=R, maxw=mw)
        d2_, _ = S_at(h, R / 2 + dx / 2, R / 2 + dy / 2, R=R, maxw=mw)
        sw, rx = R * 0.045, R * RX
    return (tile(LIME, R, rx) + f'<path d="{d1_}" fill="{NOTTE}"/>'
            f'<path d="{d2_}" fill="{NOTTE}" stroke="{LIME}" stroke-width="{r(sw * 2)}" paint-order="stroke" '
            f'stroke-linejoin="round"/>')

# I4 · SHOT corto: SH sopra OT, nero largo, riempie il quadrato (a 16 px non regge: vedi LEGGIMI)
def i4(R=1024, g16=False):
    if g16:
        return None
    size = 1000
    _, _, b1 = T('SH', size, 0, 0, 900, -0.02)
    _, _, b2 = T('OT', size, 0, 0, 900, -0.02)
    cap = -b1[1]
    wmax = max(b1[2] - b1[0], b2[2] - b2[0])
    gap = cap * 0.16
    k = min(0.78 * R / wmax, 0.72 * R / (cap * 2 + gap))
    s = size * k
    capk = cap * k; gapk = gap * k
    top = (R - (2 * capk + gapk)) / 2
    base1 = top + capk; base2 = base1 + gapk + capk
    w1 = (b1[2] - b1[0]) * k; w2 = (b2[2] - b2[0]) * k
    blockw = max(w1, w2) + (base2 - base1) * SK
    left = (R - blockw) / 2 + (base2 - base1) * SK
    d1_, _, _ = T('SH', s, left - b1[0] * k, base1, 900, -0.02)
    d2_, _, _ = T('OT', s, left - (base2 - base1) * SK - b2[0] * k, base2, 900, -0.02)
    return tile(LIME, R, R * RX) + f'<path d="{d1_}" fill="{NOTTE}"/><path d="{d2_}" fill="{NOTTE}"/>'

# I5 · La banda e la S: la banda esce dal quadrato in alto e in basso (è la riga della maglia, non una «I»)
def i5(R=1024, g16=False):
    if g16:
        h, cx, cy = S16('I5', rng(10.0, 11.6, 0.2), rng(9.6, 10.4, 0.1), rng(7.6, 8.4, 0.1), 10.6)
        d, _ = S_at(h, cx, cy, R=16, maxw=10.6)
        bw, xc, rx, cid = 3.4, 2.9, 3, 'c16'
    else:
        d, _ = S_at(0.70 * R, R * 0.615, R / 2, R=R, maxw=0.64 * R)
        bw, xc, rx, cid = R * 0.23, R * 0.17, R * RX, "c"
    band = banda(xc, R / 2, bw, -R * 0.1, R * 1.1)
    return (f'<defs><clipPath id="{cid}"><rect width="{r(R)}" height="{r(R)}" rx="{r(rx)}"/></clipPath></defs>'
            f'<g clip-path="url(#{cid})">{tile(NOTTE, R, 0)}<path d="{band}" fill="{LIME}"/></g><path d="{d}" fill="{LIME}"/>')

# I6 · Lime pieno, S blu notte: la S più composta, con aria intorno
def i6(R=1024, g16=False):
    if g16:
        h, cx, cy = S16('I6', rng(10.8, 12.4, 0.2), rng(7.4, 8.6, 0.1), rng(7.6, 8.4, 0.1), 13.2)
        d, _ = S_at(h, cx, cy, R=16, maxw=13.2)
        return tile(LIME, 16, 3) + f'<path d="{d}" fill="{NOTTE}"/>'
    d, _ = S_at(0.70 * R, R / 2, R / 2, R=R, maxw=0.74 * R)
    return tile(LIME, R, R * RX) + f'<path d="{d}" fill="{NOTTE}"/>'

ICONE = [
    ('I1-s-piena', 'S piena', i1),
    ('I2-s-tagliata', 'S tagliata dalla banda', i2),
    ('I3-due-s', 'Due S sovrapposte', i3),
    ('I4-shot-corto', 'SHOT corto su due righe', i4),
    ('I5-banda-e-s', 'La banda e la S', i5),
    ('I6-lime-pieno', 'Lime pieno, S blu notte', i6),
]

if __name__ == '__main__':
    info = {'divisa': {}, 'icone': {}}
    for pid, tit, fn in [('D1-divisa-netta', 'Divisa netta', d1), ('D2-divisa-due-righe', 'Divisa su due righe', d2)]:
        e = {}
        for k, C in FONDI.items():
            s, (W, H) = tavola(fn, C, f'Super Shot · {tit}')
            e[k] = salva(f'{pid}-{k}.svg', s); e[k + '_ar'] = round(W / H, 4)
        # piastra per il menu: angoli di 4 px a schermo come i pulsanti; altezza a schermo mh
        for k in ('neg', 'pos'):
            mh, padk = MENU[pid]
            W, H, g = piastra(fn, FONDI[k], '', padk)
            rx = 4 * H / mh
            e['menu_' + k] = salva(f'menu/{pid}-menu-{k}.svg', svg(W, H, f'<rect width="{r(W)}" height="{r(H)}" rx="{r(rx)}" fill="{FONDI[k]["bg"]}"/>' + g, f'Super Shot · {tit}'))
            e['menu_h'] = mh; e['menu_w'] = round(mh * W / H, 1)
        info['divisa'][pid] = e
    for pid, tit, fn in ICONE:
        e = {}
        corpo = fn(1024)
        for px in (1024, 256, 48, 32):
            e[str(px)] = salva(f'icone/{pid}-{px}.svg', svg(px, px, corpo, f'Super Shot · icona {tit}', '0 0 1024 1024'))
        c16 = fn(16, g16=True)
        if c16 is None:
            e['16'] = salva(f'icone/{pid}-16.svg', svg(16, 16, corpo, f'Super Shot · icona {tit} (16 px)', '0 0 1024 1024'))
            e['16_dedicata'] = False
        else:
            e['16'] = salva(f'icone/{pid}-16.svg', svg(16, 16, c16, f'Super Shot · icona {tit} (16 px, disegnata sulla griglia)'))
            e['16_dedicata'] = True
        e['titolo'] = tit
        info['icone'][pid] = e
    info['griglia16'] = G16
    json.dump(info, open(os.path.join(OUT, 'sorgente', 'indice.json'), 'w'), indent=1, ensure_ascii=False)
    print('ok')
