# Costruisce la pagina dei riferimenti: python3 -I build_rif.py <cartella ricerca> <uscita>
# Legge <ricerca>/<fonte>/selezione.json, copia le immagini in <uscita>/img/, scrive <uscita>/rif.json.
import json, os, shutil, sys
ric, out = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(out, 'img'), exist_ok=True)
fonti = ['giochi', 'behance', 'pinterest', 'dribbble-artstation']
tutti, visti = [], set()
for f in fonti:
    p = os.path.join(ric, f, 'selezione.json')
    if not os.path.exists(p):
        print('manca', p); continue
    for r in json.load(open(p, encoding='utf-8')):
        rid = str(r.get('id') or '').strip()
        if not rid or rid in visti:
            rid = f'{f[:3]}-{len(tutti)}'
        visti.add(rid)
        src = os.path.join(ric, f, r.get('file') or '')
        nome = None
        if r.get('file') and os.path.isfile(src):
            nome = f'img/{rid}.jpg'
            shutil.copyfile(src, os.path.join(out, nome))
        else:
            print('immagine mancante', f, rid, r.get('file'))
        tutti.append({
            'id': rid, 'gruppo': f, 'fonte': r.get('fonte', ''), 'url': r.get('url_originale') or r.get('url') or '',
            'img': nome, 'titolo': r.get('titolo', ''), 'autore': r.get('autore', ''), 'autore_url': r.get('autore_url', ''),
            'categoria': int(r.get('categoria') or 0), 'caratteristiche': r.get('caratteristiche', ''), 'applicazione': r.get('applicazione', ''),
            'fonte_vera': r.get('fonte_originale') or r.get('link_fonte') or r.get('link') or '',
        })
json.dump(tutti, open(os.path.join(out, 'rif.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
from collections import Counter
print(len(tutti), 'riferimenti', Counter(t['gruppo'] for t in tutti), Counter(t['categoria'] for t in tutti))
