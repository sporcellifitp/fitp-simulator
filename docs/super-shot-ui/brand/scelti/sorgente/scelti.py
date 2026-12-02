# Super Shot · loghi scelti (Traiettoria, Bolla, Divisa): varianti, abbinamenti, icone, menu.
# Lettere in tracciati con fontTools + HarfBuzz (forme.py del giro «dieci»); nessun carattere incorporato.
import os, sys, math, json
sys.path.insert(0, '/tmp/claude-0/-home-user/03b77816-cd94-58d3-a4c5-bfdcf33f65d0/scratchpad/dieci/gen')
from forme import percorso

F = '/tmp/claude-0/-home-user/03b77816-cd94-58d3-a4c5-bfdcf33f65d0/scratchpad/dieci/fdl'
def fp(pkg, f): return f'{F}/fontsource-{pkg}-5.3.0/package/files/{f}'
LEX5 = fp('lexend', 'lexend-latin-500-normal.woff2')
LEX7 = fp('lexend', 'lexend-latin-700-normal.woff2')
ARCH = fp('variable-archivo', 'archivo-latin-wdth-italic.woff2')
BAL8 = fp('baloo-2', 'baloo-2-latin-800-normal.woff2')
BAL7 = fp('baloo-2', 'baloo-2-latin-700-normal.woff2')

OUT = sys.argv[1]
NOTTE, LIME, BIANCO = '#10131A', '#C8F031', '#FFFFFF'
# tre fondi: positivo (bianco), negativo (blu notte), su lime
FONDI = {
    'pos':  dict(bg=BIANCO, ink=NOTTE, ball=LIME, ring=True, acc=LIME, soft=NOTTE),
    'neg':  dict(bg=NOTTE, ink=BIANCO, ball=LIME, ring=False, acc=LIME, soft=BIANCO),
    'lime': dict(bg=LIME, ink=NOTTE, ball=BIANCO, ring=True, acc=NOTTE, soft=NOTTE),
}

def r(v): return ('%.2f' % v).rstrip('0').rstrip('.')

def T(font, text, size, x=0, y=0, **kw):
    d, adv, b = percorso(font, text, size, x, y, **kw)
    return d, b

def T_box(font, text, size, left, base, **kw):
    """Testo con l'inchiostro che parte da `left` e linea di base in `base`; ritorna (d, bounds)."""
    _, b0 = T(font, text, size, 0, 0, **kw)
    return T(font, text, size, left - b0[0], base, **kw)

def svg(w, h, body, title, extra=''):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {r(w)} {r(h)}" width="{r(w)}" height="{r(h)}" '
            f'role="img" aria-label="{title}"><title>{title}</title>{extra}{body}</svg>\n')

def salva(rel, s):
    p = os.path.join(OUT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w').write(s); return rel

class Pezzo:
    """Disegno con riquadro (x0,y0,x1,y1) in coordinate proprie."""
    def __init__(self, body, box): self.body, self.box = body, box
    @property
    def w(self): return self.box[2] - self.box[0]
    @property
    def h(self): return self.box[3] - self.box[1]
    def at(self, x, y, k=1.0, rot=0):
        """Posiziona l'angolo in alto a sinistra del riquadro in (x,y) con scala k."""
        t = f'translate({r(x)} {r(y)}) scale({r(k)}) translate({r(-self.box[0])} {r(-self.box[1])})'
        if rot: t = f'rotate({r(rot)} {r(x + self.w * k / 2)} {r(y + self.h * k / 2)}) ' + t
        return f'<g transform="{t}">{self.body}</g>'

def tavola(p, C, pad, title, fondo=True, rx=0):
    W, H = p.w + 2 * pad, p.h + 2 * pad
    bg = f'<rect width="{r(W)}" height="{r(H)}" rx="{r(rx)}" fill="{C["bg"]}"/>' if fondo else ''
    return svg(W, H, bg + p.at(pad, pad), title)

# ------------------------------------------------------------------ TRAIETTORIA: geometria
# Una sola linea: colpo a sinistra, volo alto, rimbalzo sulla riga di fondo (y = G), ripartenza; la palla chiude la linea.
def traiettoria(C, sw, br, forma='lunga', gap=None):
    if forma == 'lunga':
        P0, Q1, P1 = (0, 150), (115, -62), (230, 150)
        Q2, P2 = (250, 112), (276, 88)
    else:  # corta, per l'icona
        P0, Q1, P1 = (0, 130), (66, -36), (132, 130)
        Q2, P2 = (143, 104), (158, 88)
    tx, ty = P2[0] - Q2[0], P2[1] - Q2[1]; n = math.hypot(tx, ty); tx, ty = tx / n, ty / n
    g = sw * 0.55 if gap is None else gap
    bx, by = P2[0] + tx * (g + br), P2[1] + ty * (g + br)
    d = f'M{r(P0[0])} {r(P0[1])}Q{r(Q1[0])} {r(Q1[1])} {r(P1[0])} {r(P1[1])}Q{r(Q2[0])} {r(Q2[1])} {r(P2[0])} {r(P2[1])}'
    ring = C['ring']
    rw = max(min(sw * 0.5, br * 0.42), 7) if ring else 0
    ball = (f'<circle cx="{r(bx)}" cy="{r(by)}" r="{r(br - rw / 2 if ring else br)}" fill="{C["ball"]}"'
            + (f' stroke="{C["ink"]}" stroke-width="{r(rw)}"' if ring else '') + '/>')
    body = (f'<path d="{d}" fill="none" stroke="{C["ink"]}" stroke-width="{r(sw)}" stroke-linecap="round" '
            f'stroke-linejoin="round"/>' + ball)
    # riquadro: il volo sale fino a y = (P0y + 2 Q1y + P1y)/4
    top = (P0[1] + 2 * Q1[1] + P1[1]) / 4 - sw / 2
    box = (-sw / 2, min(top, by - br), bx + br, P0[1] + sw / 2)
    p = Pezzo(body, box); p.ground = P0[1]; p.d = d; p.ball = (bx, by, br); p.sw = sw
    return p

PESI = {  # nome: (spessore, raggio palla, forma)
    'filo':  (12, 24, 'lunga'),
    'medio': (24, 30, 'lunga'),
    'pieno': (38, 38, 'lunga'),
    'corto': (34, 36, 'corta'),
}
def segno(C, peso):
    sw, br, forma = PESI[peso]
    return traiettoria(C, sw, br, forma)

# ------------------------------------------------------------------ nomi
def nome_lexend(C, testo, size, font=LEX5, ls=0.0):
    d, b = T(font, testo, size, 0, 0, ls=ls)
    return Pezzo(f'<path d="{d}" fill="{C["ink"]}"/>', (b[0], b[1], b[2], b[3])), b

def lockup_super_shot(C, peso='pieno'):
    s = segno(C, peso)
    size = s.w * 0.155
    d, b = T(LEX5, 'super shot', size, 0, 0, ls=0.01)
    gap = size * 0.55
    x = s.box[0]; base = s.box[3] + gap - b[1]
    d, b = T(LEX5, 'super shot', size, x - b[0], base, ls=0.01)
    body = s.body + f'<path d="{d}" fill="{C["ink"]}"/>'
    return Pezzo(body, (s.box[0], s.box[1], max(s.box[2], b[2]), b[3]))

def lockup_shot(C, peso='pieno'):
    """Segno + «shot»: la parola poggia sulla stessa riga di fondo dove la palla rimbalza."""
    s = segno(C, peso)
    size = s.h * 0.62
    d, b = T(LEX7, 'shot', size, 0, 0)
    x = s.box[2] + size * 0.16
    base = s.ground + s.sw / 2
    d, b = T(LEX7, 'shot', size, x - b[0], base)
    body = s.body + f'<path d="{d}" fill="{C["ink"]}"/>'
    return Pezzo(body, (s.box[0], min(s.box[1], b[1]), b[2], max(s.box[3], b[3])))

# ------------------------------------------------------------------ DIVISA (scritta)
def divisa_scritta(C, size=200, super_c=None, shot_c=None):
    d1, b1 = T_box(ARCH, 'SUPER', size, 0, 0, wght=300, wdth=125)
    d2, b2 = T_box(ARCH, 'SHOT', size, b1[2] + size * 0.035, 0, wght=900, wdth=125)
    body = (f'<path d="{d1}" fill="{super_c or C["ink"]}"/><path d="{d2}" fill="{shot_c or C["ink"]}"/>')
    return Pezzo(body, (0, min(b1[1], b2[1]), b2[2], max(b1[3], b2[3], 0)))

def divisa_netta(C):
    shot = LIME if C is FONDI['neg'] else C['ink']
    return divisa_scritta(C, shot_c=shot)

def divisa_due_righe(C, size=200):
    """SUPER / SHOT su due righe allineate a sinistra, con una banda inclinata come una riga di maglia."""
    d1, b1 = T_box(ARCH, 'SUPER', size, 0, 0, wght=300, wdth=125)
    cap = -b1[1]
    lead = cap * 1.28
    sk = math.tan(math.radians(12))
    d2, b2 = T_box(ARCH, 'SHOT', size, -lead * sk, lead, wght=900, wdth=125)
    shot = LIME if C is FONDI['neg'] else C['ink']
    H = lead; top = -cap
    bw = size * 0.10; x0 = min(b1[0], b2[0]) - size * 0.16 - bw
    # banda: parallelogramma inclinato come le lettere
    yb, yt = lead, -cap
    band = (f'M{r(x0 + (lead - yt) * sk)} {r(yt)}H{r(x0 + bw + (lead - yt) * sk)}'
            f'L{r(x0 + bw)} {r(yb)}H{r(x0)}Z')
    body = (f'<path d="{band}" fill="{C["acc"]}"/><path d="{d1}" fill="{C["ink"]}"/><path d="{d2}" fill="{shot}"/>')
    return Pezzo(body, (x0, yt, max(b1[2], b2[2]), max(lead, b2[3])))

# ------------------------------------------------------------------ BOLLA
def etichetta(C, testo, ts, font=BAL7, inv=False):
    """Pillola con testo; colori: pos notte/bianco, neg bianco/notte, lime notte/lime."""
    d, b = T(font, testo, ts, 0, 0)
    tw = b[2] - b[0]
    px, py = ts * 0.40, ts * 0.17
    TH = ts * 0.74 + 2 * py; TW = tw + 2 * px
    xh = -T(font, 'x', ts, 0, 0)[1][1]
    bg, tx = {'pos': (NOTTE, BIANCO), 'neg': (BIANCO, NOTTE), 'lime': (NOTTE, LIME)}[C['k']]
    if inv and C['k'] == 'pos': bg, tx = LIME, NOTTE
    d, _ = T(font, testo, ts, px - b[0], TH / 2 + xh / 2)
    body = f'<rect width="{r(TW)}" height="{r(TH)}" rx="{r(TH / 2)}" fill="{bg}"/><path d="{d}" fill="{tx}"/>'
    return Pezzo(body, (0, 0, TW, TH))

def bolla_piatta(C, size=260):
    d, b = T(BAL8, 'SHOT', size, 0, 0)
    cap = -T(BAL8, 'H', size, 0, 0)[1][1]
    fill = LIME if C['k'] == 'neg' else C['ink']
    e = etichetta(C, 'super', size * 0.25, inv=True)
    top = e.h + size * 0.04
    d, b = T(BAL8, 'SHOT', size, -b[0], top + cap)
    body = e.at(size * 0.02, 0) + f'<path d="{d}" fill="{fill}"/>'
    return Pezzo(body, (0, 0, b[2], max(b[3], top + cap)))

def bolla_riga(C, size=200):
    d, b = T(BAL8, 'SHOT', size, 0, 0)
    cap = -T(BAL8, 'H', size, 0, 0)[1][1]
    fill = LIME if C['k'] == 'neg' else C['ink']
    e = etichetta(C, 'super', size * 0.30, inv=True)
    x = e.w + size * 0.07
    d, b = T(BAL8, 'SHOT', size, x - b[0], cap)
    body = e.at(0, (cap - e.h) / 2) + f'<path d="{d}" fill="{fill}"/>'
    return Pezzo(body, (0, 0, b[2], max(cap, b[3])))

# ------------------------------------------------------------------ ABBINAMENTI
def con_divisa_affiancato(C):
    s = segno(C, 'pieno')
    w = divisa_scritta(C, super_c=None, shot_c=None)
    cap = -w.box[1]
    k = (cap * 1.9) / s.h          # il segno alto quasi due volte le maiuscole
    gx = cap * 0.40
    base = s.h * k                  # linea di base = riga di fondo del segno
    body = s.at(0, 0, k) + w.at(s.w * k + gx, base - cap)
    return Pezzo(body, (0, 0, s.w * k + gx + w.w, base + w.box[3]))

def con_divisa_sovrapposto(C):
    w = divisa_scritta(C)
    s = segno(C, 'pieno')
    k = (w.w * 0.92) / s.w
    cap = -w.box[1]
    g = cap * 0.45
    sx = w.w - s.w * k             # la palla finisce sopra la T
    body = s.at(sx, 0, k) + w.at(0, s.h * k + g)
    return Pezzo(body, (0, 0, w.w, s.h * k + g + w.h))

def con_bolla_affiancato(C):
    s = segno(C, 'pieno')
    e = etichetta(C, 'super shot', 80)
    k = (e.h * 2.3) / s.h
    gx = e.h * 0.35
    y = s.h * k - e.h               # la pillola poggia sulla riga di fondo
    body = s.at(0, 0, k) + e.at(s.w * k + gx, y)
    return Pezzo(body, (0, 0, s.w * k + gx + e.w, s.h * k))

def con_bolla_sovrapposto(C):
    s = segno(C, 'pieno')
    e = etichetta(C, 'super shot', 80)
    k = (e.w * 1.12) / s.w
    sh = s.h * k
    ey = sh + e.h * 0.32            # sotto il segno, appena inclinata come un adesivo
    ex = (s.w * k - e.w) / 2
    body = s.at(0, 0, k) + e.at(ex, ey, rot=-3)
    return Pezzo(body, (0, 0, s.w * k, ey + e.h * 1.1))

# ------------------------------------------------------------------ ICONE (1024, angoli 224)
def icona(p, bg, title, scala=0.70):
    k = scala * 1024 / max(p.w, p.h)
    x = (1024 - p.w * k) / 2; y = (1024 - p.h * k) / 2
    return svg(1024, 1024, f'<rect width="1024" height="1024" rx="224" fill="{bg}"/>' + p.at(x, y, k), title)

def icona_lettera(font, ch, size, fill, bg, title, wght=None, wdth=None, scala=0.62):
    kw = {}
    if wght: kw['wght'] = wght
    if wdth: kw['wdth'] = wdth
    d, b = T(font, ch, size, 0, 0, **kw)
    p = Pezzo(f'<path d="{d}" fill="{fill}"/>', b)
    return icona(p, bg, title, scala)

def icona_16():
    """Icona disegnata sulla griglia di 16 px: tratto 2 px, palla 5 px."""
    body = ('<rect width="16" height="16" rx="3.5" fill="#10131A"/>'
            '<path d="M2.5 12.5Q5.5 0.5 8.5 12.5Q9.2 10.2 10.3 9" fill="none" stroke="#FFFFFF" stroke-width="2" '
            'stroke-linecap="round" stroke-linejoin="round"/>'
            '<circle cx="12.4" cy="6.6" r="2.5" fill="#C8F031"/>')
    return svg(16, 16, body, 'Super Shot · icona 16 px')

# ------------------------------------------------------------------ PROPOSTE
PROPOSTE = [
    # id, cartella, titolo, funzione(C)->Pezzo, icona, menu: (fondo piastra, altezza)
    ('T1-filo', 'traiettoria', 'Traiettoria filo', lambda C: segno(C, 'filo'), 'filo', ('notte', 80)),
    ('T2-medio', 'traiettoria', 'Traiettoria media', lambda C: segno(C, 'medio'), 'medio', ('notte', 80)),
    ('T3-pieno', 'traiettoria', 'Traiettoria piena', lambda C: segno(C, 'pieno'), 'pieno', ('notte', 80)),
    ('T4-corto', 'traiettoria', 'Traiettoria corta', lambda C: segno(C, 'corto'), 'corto', ('notte', 80)),
    ('N1-super-shot', 'nome', 'Traiettoria + super shot', lambda C: lockup_super_shot(C), 'corto', ('notte', 112)),
    ('N2-shot', 'nome', 'Traiettoria + shot', lambda C: lockup_shot(C), 'corto', ('notte', 64)),
    ('A1-divisa-affiancati', 'abbinamenti', 'Traiettoria + Divisa, affiancati', con_divisa_affiancato, 'corto', ('bianco', 52)),
    ('A2-divisa-sovrapposti', 'abbinamenti', 'Traiettoria + Divisa, sovrapposti', con_divisa_sovrapposto, 'corto', ('bianco', 104)),
    ('A3-bolla-affiancati', 'abbinamenti', 'Traiettoria + Bolla, affiancati', con_bolla_affiancato, 'corto', ('bianco', 64)),
    ('A4-bolla-sovrapposti', 'abbinamenti', 'Traiettoria + Bolla, sovrapposti', con_bolla_sovrapposto, 'corto', ('bianco', 112)),
    ('B1-bolla-piatta', 'bolla', 'Bolla piatta', bolla_piatta, 'bolla', ('notte', 96)),
    ('B2-bolla-in-riga', 'bolla', 'Bolla in riga', bolla_riga, 'bolla', ('notte', 52)),
    ('D1-divisa-netta', 'divisa', 'Divisa netta', divisa_netta, 'divisa', ('bianco', 44)),
    ('D2-divisa-due-righe', 'divisa', 'Divisa su due righe', divisa_due_righe, 'divisa', ('bianco', 92)),
]
for k, C in FONDI.items(): C['k'] = k

if __name__ == '__main__':
    info = {}
    for pid, cart, tit, fn, ic, (mf, mh) in PROPOSTE:
        t = f'Super Shot · {tit}'
        e = {}
        for k, C in FONDI.items():
            p = fn(C)
            pad = max(p.w, p.h) * 0.08
            e[k] = salva(f'{cart}/{pid}-{k}.svg', tavola(p, C, pad, t))
            e[k + '_ar'] = round((p.w + 2 * pad) / (p.h + 2 * pad), 4)
        # versione per il menu: piastra con angoli di 4 px come i pulsanti, altezza a schermo mh
        C = FONDI['neg' if mf == 'notte' else 'pos']
        p = fn(C)
        pad = p.h * (0.22 if mh <= 64 else 0.16)
        W, H = p.w + 2 * pad, p.h + 2 * pad
        rx = 4 * H / mh
        e['menu'] = salva(f'menu/{pid}-menu.svg', svg(W, H, f'<rect width="{r(W)}" height="{r(H)}" rx="{r(rx)}" fill="{C["bg"]}"/>' + p.at(pad, pad), t))
        e['menu_h'] = mh; e['menu_w'] = round(mh * W / H, 1)
        e['icona'] = ic; e['titolo'] = tit; e['cartella'] = cart
        info[pid] = e
    # icone
    for peso in PESI:
        salva(f'icone/icona-traiettoria-{peso}.svg', icona(segno(FONDI['neg'], peso), NOTTE, f'Super Shot · icona Traiettoria {peso}', 0.74))
    salva('icone/icona-traiettoria-corto-lime.svg', icona(segno(FONDI['lime'], 'corto'), LIME, 'Super Shot · icona Traiettoria su lime', 0.74))
    salva('icone/icona-traiettoria-16.svg', icona_16())
    salva('icone/icona-bolla.svg', icona_lettera(BAL8, 'S', 600, LIME, NOTTE, 'Super Shot · icona Bolla', scala=0.62))
    salva('icone/icona-divisa.svg', icona_lettera(ARCH, 'S', 600, NOTTE, LIME, 'Super Shot · icona Divisa', wght=900, wdth=125, scala=0.60))
    json.dump(info, open(os.path.join(OUT, 'indice.json'), 'w'), indent=1, ensure_ascii=False)
    print(len(info), 'proposte')

# ------------------------------------------------------------------ ANIMAZIONE (schermata d'avvio): solo CSS, nessun video
ANIM_CSS = '''
.ss-volo .linea{stroke-dasharray:1 1;stroke-dashoffset:1;animation:ss-traccia .9s cubic-bezier(.35,.1,.45,1) .15s forwards}
.ss-volo .palla{transform-box:fill-box;transform-origin:center;transform:scale(0);animation:ss-arriva .34s cubic-bezier(.3,1.7,.55,1) 1.02s forwards}
.ss-volo .scia{opacity:0}
.ss-volo .nome{opacity:0;transform:translateY(6px);animation:ss-nome .32s ease-out 1.25s forwards}
@supports (offset-path:path("M0 0")){
 .ss-volo .scia{offset-path:var(--ss-d);offset-rotate:0deg;offset-distance:0%;animation:ss-scia .9s cubic-bezier(.35,.1,.45,1) .15s forwards}
}
@keyframes ss-traccia{to{stroke-dashoffset:0}}
@keyframes ss-scia{0%{opacity:1;offset-distance:0%}99%{opacity:1;offset-distance:100%}100%{opacity:0;offset-distance:100%}}
@keyframes ss-arriva{0%{transform:scale(.55)}65%{transform:scale(1.14)}100%{transform:scale(1)}}
@keyframes ss-nome{to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.ss-volo *{animation:none!important}.ss-volo .linea{stroke-dashoffset:0}.ss-volo .palla,.ss-volo .nome{transform:none;opacity:1}.ss-volo .scia{display:none}}
'''.strip()

def volo_corpo(C, peso='pieno', con_nome=True):
    """Ritorna (W, H, corpo SVG) del segno animabile: linea che si disegna, palla in punta, palla finale, nome."""
    s = segno(C, peso)
    sw = s.sw; bx, by, br = s.ball
    pad = 40
    ox, oy = pad - s.box[0], pad - s.box[1]
    d = s.d
    ring = C['ring']; rw = max(min(sw * 0.5, br * 0.42), 7) if ring else 0
    ball_r = br - rw / 2 if ring else br
    stroke = f' stroke="{C["ink"]}" stroke-width="{r(rw)}"' if ring else ''
    g = (f'<g transform="translate({r(ox)} {r(oy)})" style="--ss-d:path(\'{d}\')">'
         f'<path class="linea" pathLength="1" d="{d}" fill="none" stroke="{C["ink"]}" stroke-width="{r(sw)}" stroke-linecap="round" stroke-linejoin="round"/>'
         f'<circle class="scia" r="{r(sw * 0.62)}" fill="{C["ball"]}"/>'
         f'<circle class="palla" cx="{r(bx)}" cy="{r(by)}" r="{r(ball_r)}" fill="{C["ball"]}"{stroke}/></g>')
    W = s.w + 2 * pad; H = s.h + 2 * pad
    if con_nome:
        size = s.w * 0.155
        dn, b = T(LEX5, 'super shot', size, 0, 0, ls=0.01)
        base = pad + s.h + size * 0.55 - b[1]
        dn, b = T(LEX5, 'super shot', size, pad - b[0] + 0, base, ls=0.01)
        g += f'<path class="nome" d="{dn}" fill="{C["ink"]}"/>'
        H = b[3] + pad
    return W, H, g

def volo_svg(C):
    W, H, g = volo_corpo(C)
    bg = f'<rect width="{r(W)}" height="{r(H)}" fill="{C["bg"]}"/>'
    return svg(W, H, f'<g class="ss-volo">{bg}{g}</g>', 'Super Shot · Traiettoria in volo (animazione)',
               extra=f'<style>{ANIM_CSS}</style>')

if __name__ == '__main__':
    salva('animazione/traiettoria-volo.svg', volo_svg(FONDI['neg']))
    salva('animazione/traiettoria-volo-pos.svg', volo_svg(FONDI['pos']))
    W, H, g = volo_corpo(FONDI['neg'])
    json.dump(dict(W=W, H=H, g=g, css=ANIM_CSS), open('/tmp/claude-0/-home-user/03b77816-cd94-58d3-a4c5-bfdcf33f65d0/scratchpad/scelti/volo.json', 'w'))
    print('animazione ok')
