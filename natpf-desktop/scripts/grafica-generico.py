# B79.6 · Grafica dell'installer del programma generico (B93: «Super Shot», prima «Tennis Simulator») (build/generico/installatore-lato.bmp e
# installatore-testata.bmp), fatta a partire da quella della fiera: stessa icona (la palla, senza marchi), stesso fondo,
# il nome del gioco al posto di «NATPF». Si rifà solo se cambia la grafica della fiera:
#   python3 natpf-desktop/scripts/grafica-generico.py        (serve Pillow e un carattere grassetto corsivo: vedi CARATTERI)
# I due file che scrive sono nel repository: la costruzione non usa questo script.
import os, sys
from PIL import Image, ImageDraw, ImageFont

QUI = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(QUI, '..', 'build')
FUORI = os.path.join(BUILD, 'generico')
CARATTERI = ['/usr/share/fonts/truetype/dejavu/DejaVuSans-BoldOblique.ttf', '/usr/share/fonts/dejavu/DejaVuSans-BoldOblique.ttf',
             '/usr/share/fonts/truetype/liberation/LiberationSans-BoldItalic.ttf', '/usr/share/fonts/opentype/inter/Inter-BoldItalic.otf']
CARATTERE = next((c for c in CARATTERI if os.path.exists(c)), None)
if not CARATTERE: sys.exit('Manca un carattere grassetto corsivo (DejaVu Sans, Liberation Sans o Inter)')
ROSA = (255, 61, 139)

def scritta(d, testo, cx, y, corpo, colore, larga_max):
    f = ImageFont.truetype(CARATTERE, corpo)
    while d.textlength(testo, font=f) > larga_max and corpo > 6:
        corpo -= 1; f = ImageFont.truetype(CARATTERE, corpo)
    d.text((cx - d.textlength(testo, font=f)/2, y), testo, font=f, fill=colore)

os.makedirs(FUORI, exist_ok=True)

# lato (164 × 314): si tiene la parte alta con l'icona; sotto, il fondo riga per riga (colore del bordo sinistro) e i testi
lato = Image.open(os.path.join(BUILD, 'installatore-lato.bmp')).convert('RGB')
W, H = lato.size
d = ImageDraw.Draw(lato)
for y in range(165, H): d.line([(0, y), (W, y)], fill=lato.getpixel((1, y)))
scritta(d, 'SUPER', W/2, 174, 27, (255, 255, 255), W - 24)
scritta(d, 'SHOT', W/2, 208, 18, ROSA, W - 24)
d.line([(30, 240), (W - 30, 240)], fill=ROSA, width=2)
scritta(d, 'tennis 3D', W/2, 256, 11, (170, 184, 224), W - 24)
lato.save(os.path.join(FUORI, 'installatore-lato.bmp'))

# testata (150 × 57): si tiene l'icona a destra; a sinistra il nome
testata = Image.open(os.path.join(BUILD, 'installatore-testata.bmp')).convert('RGB')
W, H = testata.size
d = ImageDraw.Draw(testata)
d.rectangle([0, 0, 98, H], fill=testata.getpixel((1, 1)))
scritta(d, 'SUPER', 52, 12, 15, (10, 18, 48), 92)
scritta(d, 'SHOT', 52, 32, 11, ROSA, 92)
testata.save(os.path.join(FUORI, 'installatore-testata.bmp'))
print('scritti', os.listdir(FUORI))
