#!/bin/sh
# Prepara la cartella da pubblicare come pagina (artifact): copia la pagina e le copie in base64 dei modelli, perché il
# servizio delle pagine non serve i .glb. Uso: sh strumenti/prepara-pubblicazione.sh <cartella di uscita>
set -e
QUI=$(cd "$(dirname "$0")/.." && pwd); OUT=${1:?cartella di uscita}
rm -rf "$OUT"; mkdir -p "$OUT/d" "$OUT/galleria" "$OUT/media"
cp "$QUI/index.html" "$QUI/guscio.js" "$QUI/scena.js" "$QUI/icone.js" "$OUT/"
cp "$QUI"/d/[a-j].js "$OUT/d/"; cp "$QUI"/galleria/*.jpg "$OUT/galleria/"
for f in "$QUI"/../super-shot-ui/media/*.glb; do base64 -w0 "$f" > "$OUT/media/$(basename "$f").txt"; done
printf 'txt' > "$OUT/media/formato.txt"
echo "pronto: $OUT"
