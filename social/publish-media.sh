#!/usr/bin/env bash
# Stellt den Upload-Ordner für https://ever8te-media.netlify.app zusammen:
# alle Dateien der letzten 30 Tage (laut manifest.json der Live-Seite) + die neuen Dateien.
#   ./publish-media.sh 07_training_feierabend   → Video videos/<name>.mp4
#   ./publish-media.sh 02_splitstep             → Karussell carousels/out/<name>/slide-*.png + story.png
# Danach build/media mit dem Netlify-MCP-Deploy hochladen (siehe AUTOPILOT.md).
# Gibt am Ende für jede neue Datei eine Zeile "NEUE_URL <url>" aus (Reihenfolge = Folienreihenfolge).
set -euo pipefail
cd "$(dirname "$0")"
name="${1:?Clip-Name angeben, z. B. 07_training_feierabend}"
if [ -f "videos/$name.mp4" ]; then src="videos/$name.mp4"
elif [ -d "carousels/out/$name" ]; then src="carousels/out/$name"
else echo "Nichts gefunden: videos/$name.mp4 oder carousels/out/$name (erst bauen)"; exit 1; fi
BASE="https://ever8te-media.netlify.app"
out="build/media"
rm -rf "$out"; mkdir -p "$out/v"
cp media-site/_headers media-site/robots.txt media-site/index.html media-site/netlify.toml "$out"/
curl -fsS "$BASE/manifest.json" -o "$out/old.json" || echo '{"videos":[]}' > "$out/old.json"
python3 - "$out" "$src" "$name" "$BASE" <<'PY'
import json, sys, os, secrets, subprocess, datetime
out, src, name, base = sys.argv[1:5]
today = datetime.date.today()
old = json.load(open(os.path.join(out, "old.json"))).get("videos", [])
keep = []
for v in old:
    if (today - datetime.date.fromisoformat(v["date"])).days > 30 or v["clip"] == name:
        continue
    dst = os.path.join(out, v["file"])
    if subprocess.run(["curl", "-fsS", f"{base}/{v['file']}", "-o", dst]).returncode == 0:
        keep.append(v)
    else:
        print("WARNUNG: konnte nicht laden:", v["file"])
import re
if os.path.isdir(src):
    files = sorted([f for f in os.listdir(src) if f.startswith("slide-")], key=lambda f: int(re.findall(r"\d+", f)[0])) + ["story.png"]
    files = [os.path.join(src, f) for f in files if os.path.exists(os.path.join(src, f))]
else:
    files = [src]
tok = secrets.token_hex(6); new = []
for f in files:
    base_name = os.path.basename(f)
    fname = f"v/{name}-{tok}.mp4" if f.endswith(".mp4") else f"v/{name}-{tok}-{base_name}"
    subprocess.run(["cp", f, os.path.join(out, fname)], check=True)
    keep.append({"clip": name, "file": fname, "date": today.isoformat()}); new.append(fname)
json.dump({"videos": keep}, open(os.path.join(out, "manifest.json"), "w"), indent=1)
os.remove(os.path.join(out, "old.json"))
print(f"{len(keep)} Dateien bereit in {out}")
for fname in new: print("NEUE_URL", f"{base}/{fname}")
PY
