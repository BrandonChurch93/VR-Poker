#!/usr/bin/env bash
# Vince's lids in mixes of shapes: each mix with the mix clearing of finish_head.py switched off and on, side by side.
#   bash pipeline/heads/vince/mix_pair.sh <samples> <mix:name:view:shape=weight,...>...
# Commit the code first. Both stills come from this one commit; the "before" is the same build with VINCE_NO_MIX_CLEAR=1.
# One render process at a time. No sheet is read (the sheets hold no panel of these mixes).
set -euo pipefail
cd "$(dirname "$0")/../../.."
SAMPLES="${1:?samples}"; shift
WORK=out/work/vince_head; BL=.tools/blender/blender; OUT=pipeline/look/bench/vince_head_faces
[ -f "$WORK/warped.npz" ] || python3 pipeline/heads/vince/build_geometry.py "$WORK" > "$WORK/build.log"
rm -rf "$WORK/mix_off" "$WORK/mix_on"
VINCE_NO_MIX_CLEAR=1 python3 pipeline/heads/vince/finish_head.py "$WORK" > "$WORK/finish_off.log"
python3 - "$WORK" > "$WORK/mix_off.json" <<'P'
import json, sys
print(json.dumps(json.load(open(sys.argv[1] + "/geometry.json"))["record"]["eyeballThroughLidMixes"]))
P
$BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- "$WORK" render "$WORK/mix_off" out/work/vince/vince-body.film.glb "$SAMPLES" "$@" > "$WORK/mix_off.log" 2>&1
python3 pipeline/heads/vince/finish_head.py "$WORK" > "$WORK/finish.log"
$BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- "$WORK" render "$WORK/mix_on" out/work/vince/vince-body.film.glb "$SAMPLES" "$@" > "$WORK/mix_on.log" 2>&1
python3 - "$WORK" "$OUT" "$SAMPLES" <<'P'
import datetime, hashlib, json, os, subprocess, sys
from PIL import Image
WORK, OUT, SAMPLES = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
commit = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
changes = len([l for l in subprocess.check_output(["git", "status", "--porcelain", "--untracked-files=no"], text=True).splitlines() if l.strip()])
now = datetime.datetime.now(datetime.timezone.utc)
shots = json.load(open(os.path.join(WORK, "mix_on", "shots.json")))["views"]
off = json.load(open(os.path.join(WORK, "mix_off.json")))
on = json.load(open(os.path.join(WORK, "geometry.json")))["record"]["eyeballThroughLidMixes"]
BOX = (150, 150, 770, 620)
for nm, v in shots.items():
    a = Image.open(os.path.join(WORK, "mix_off", nm + ".png")).convert("RGB").crop(BOX)
    b = Image.open(os.path.join(WORK, "mix_on", nm + ".png")).convert("RGB").crop(BOX)
    can = Image.new("RGB", (a.width * 2 + 16, a.height), (128, 128, 128))
    can.paste(a, (0, 0)); can.paste(b, (a.width + 16, 0))
    out = os.path.join(OUT, "%s_%s_mix_%s_before_after.png" % (now.strftime("%H%Mutc"), commit[:8], nm))
    can.save(out)
    json.dump({"file": os.path.basename(out), "sha256": hashlib.sha256(open(out, "rb").read()).hexdigest(), "commit": commit, "changes": str(changes),
               "madeUtc": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "samples": int(SAMPLES), "view": v["view"], "weights": v["weights"],
               "left": "this commit built with VINCE_NO_MIX_CLEAR=1 (the mix clearing of finish_head.py switched off)", "right": "this commit as built",
               "eyeballThroughLidMixes": {"left": {k: off[k] for k in ("mixes", "before", "after")}, "right": {k: on[k] for k in ("mixes", "before", "rounds", "after")}},
               "sheet": "none: the sheets hold no panel of this mix", "written on the picture": "nothing"}, open(out + ".record.json", "w"), indent=1)
    print(out)
P
