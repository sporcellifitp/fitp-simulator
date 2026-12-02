# Modellatura del testo (HarfBuzz, con crenatura) e contorni (fontTools): ritorna percorsi SVG.
import functools, io
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.misc.transform import Transform

@functools.lru_cache(None)
def carica(path, wght=None, wdth=None):
    f = TTFont(path)
    if 'fvar' in f:
        loc = {}
        if wght is not None: loc['wght'] = wght
        if wdth is not None: loc['wdth'] = wdth
        f = instantiateVariableFont(f, loc)
    buf = io.BytesIO(); f.flavor = None; f.save(buf)
    face = hb.Face(buf.getvalue()); font = hb.Font(face)
    return f, font

def glifi(path, testo, size, wght=None, wdth=None, ls=0.0):
    """Lista di (nome glifo, x, y) in unità di pixel con linea di base y=0, più avanzamento totale."""
    f, font = carica(path, wght, wdth)
    upm = f['head'].unitsPerEm; k = size / upm
    b = hb.Buffer(); b.add_str(testo); b.guess_segment_properties()
    hb.shape(font, b, {'kern': True, 'liga': False})
    order = f.getGlyphOrder(); x = 0; out = []
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        out.append((order[info.codepoint], x + pos.x_offset * k, -pos.y_offset * k))
        x += pos.x_advance * k + ls * size
    return f, k, out, x - ls * size

def percorso(path, testo, size, x=0, y=0, wght=None, wdth=None, ls=0.0, per_glifo=None):
    """per_glifo(i, nome, gx, adv) -> Transform extra (in px, applicata dopo il posizionamento)."""
    f, k, gl, adv = glifi(path, testo, size, wght, wdth, ls)
    gs = f.getGlyphSet(); pen = SVGPathPen(gs, ntos=lambda v: ('%.2f' % v).rstrip('0').rstrip('.'))
    bp = BoundsPen(gs)
    for i, (name, gx, gy) in enumerate(gl):
        t = Transform(k, 0, 0, -k, x + gx, y + gy)
        if per_glifo:
            extra = per_glifo(i, name, x + gx, f['hmtx'][name][0] * k)
            t = extra.transform(t)
        gs[name].draw(TransformPen(pen, t)); gs[name].draw(TransformPen(bp, t))
    return pen.getCommands(), adv, bp.bounds
