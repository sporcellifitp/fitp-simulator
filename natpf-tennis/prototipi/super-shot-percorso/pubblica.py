# Prepara la cartella da pubblicare come pagina (artifact) del percorso di Super Shot.
# Regola dell'utente (02/12/2026): le fondamenta sono quelle del gioco. Il prototipo importa i moduli del gioco da
# natpf-tennis/src (mosse di fine partita, potenza ed energia, …); la pagina pubblicata non vede il repository, quindi qui
# quei moduli si COPIANO COSÌ COME SONO in gioco/src/ (tutti quelli che servono, seguendo gli import) e negli import del
# prototipo il percorso verso src/ diventa quello verso gioco/src/. I file del gioco non si toccano.
# I modelli .glb vanno in media/ come testo base64 (il servizio delle pagine non serve i .glb; scena.js li legge così).
# Uso: python3 natpf-tennis/prototipi/super-shot-percorso/pubblica.py <cartella di uscita>   (stampa la mappa dei file)
import base64, json, os, re, shutil, sys

QUI = os.path.dirname(os.path.abspath(__file__))
GIOCO = os.path.abspath(os.path.join(QUI, '..', '..'))          # natpf-tennis/
SRC = os.path.join(GIOCO, 'src')
MEDIA = os.path.join(QUI, '..', 'super-shot-ui', 'media')
IMP = re.compile(r"""(\bimport\b[^'"]*?|\bfrom\s*|import\()\s*(['"])(\.{1,2}/[^'"]+)\2""")

def main(out):
    if os.path.exists(out): shutil.rmtree(out)
    shutil.copytree(QUI, out, ignore=shutil.ignore_patterns('LEGGIMI.md', 'pubblica.py', '__pycache__'))
    os.makedirs(os.path.join(out, 'media'), exist_ok=True)
    for f in sorted(os.listdir(MEDIA)):
        if f.endswith('.glb'):
            with open(os.path.join(MEDIA, f), 'rb') as a, open(os.path.join(out, 'media', f + '.txt'), 'w') as b: b.write(base64.b64encode(a.read()).decode())
    with open(os.path.join(out, 'media', 'formato.txt'), 'w') as b: b.write('txt')
    # moduli del gioco: chiusura degli import a partire da quelli del prototipo
    da_copiare, coda = set(), []
    for radice, _, files in os.walk(out):
        for f in files:
            if not f.endswith('.js'): continue
            p = os.path.join(radice, f); testo = open(p, encoding='utf8').read()
            orig = os.path.join(QUI, os.path.relpath(p, out))
            def sostituisci(m):
                dest = os.path.normpath(os.path.join(os.path.dirname(orig), m.group(3)))
                if not dest.startswith(SRC + os.sep): return m.group(0)
                coda.append(dest)
                nuovo = os.path.relpath(os.path.join(out, 'gioco', os.path.relpath(dest, GIOCO)), os.path.dirname(p))
                return f"{m.group(1)}{m.group(2)}{nuovo if nuovo.startswith('.') else './' + nuovo}{m.group(2)}"
            nuovo = IMP.sub(sostituisci, testo)
            if nuovo != testo: open(p, 'w', encoding='utf8').write(nuovo)
    while coda:
        f = coda.pop()
        if f in da_copiare: continue
        da_copiare.add(f)
        for m in IMP.finditer(open(f, encoding='utf8').read()): coda.append(os.path.normpath(os.path.join(os.path.dirname(f), m.group(3))))
    for f in sorted(da_copiare):
        d = os.path.join(out, 'gioco', os.path.relpath(f, GIOCO)); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy2(f, d)
    mappa = {}
    for radice, _, files in os.walk(out):
        for f in files:
            r = os.path.relpath(os.path.join(radice, f), out)
            if r != 'index.html': mappa[r] = r
    print(json.dumps(dict(sorted(mappa.items()))))
    print(f'{len(da_copiare)} moduli del gioco copiati in gioco/src', file=sys.stderr)

if __name__ == '__main__':
    main(os.path.abspath(sys.argv[1]))
