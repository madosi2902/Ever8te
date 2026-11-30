#!/usr/bin/env bash
# Baut ein Karussell (Instagram 4:5, 1080×1350) als PNG-Folien + eine 9:16-Story-Grafik.
#   ./build-carousel.sh 01_seitenwechsel   → carousels/out/01_seitenwechsel/slide-1.png … + story.png
# Story-Grafik braucht Pillow; bei defektem System-Pillow: PYTHON=/pfad/zu/venv/bin/python ./build-carousel.sh …
# Aufbau: engine/core.js (gemeinsamer Zeichen-Baukasten) + carousels/<name>/slides.js (Folien).
set -euo pipefail
cd "$(dirname "$0")"
name="${1:?Karussell-Ordner aus carousels/ angeben}"
src="carousels/$name"; work="build/car_$name"; out="carousels/out/$name"
[ -f "$src/slides.js" ] || { echo "Fehlt: $src/slides.js"; exit 1; }
rm -rf "$work" "$out"; mkdir -p "$work" "$out"
cat engine/core.js "$src/slides.js" > "$work/clip.js"
cp engine/carousel.html "$work/clip.html"
cp -r ../public/assets/fonts ../public/assets/bag.webp ../public/assets/logo.png "$work"/
n=$(grep -o "SLIDE_COUNT = [0-9]*" "$src/slides.js" | grep -o "[0-9]*$")
times=$(seq -s, 0 $((n-1)))
node render.js "$work" stills "$times"
for i in $(seq 0 $((n-1))); do cp "$work/stills/s_$i.00.png" "$out/slide-$((i+1)).png"; done
"${PYTHON:-python3}" - "$out" <<'PY'
import sys
from PIL import Image, ImageDraw
out = sys.argv[1]
cover = Image.open(f"{out}/slide-1.png").convert("RGB")
story = Image.new("RGB", (1080, 1920), (244, 239, 232))
c = cover.resize((960, 1200))
story.paste(c, (60, 360))
d = ImageDraw.Draw(story)
d.rounded_rectangle((52, 352, 1028, 1568), radius=34, outline=(255, 20, 137), width=8)
story.save(f"{out}/story.png")
PY
echo "Fertig: $out ($n Folien + story.png)"
