"""laugh_still.py <work of lip_crest_lit.sh> <record of the still before, to take the fixed words from> <out jpg> <out record> <commit> <changes> <pair folder> <what>
The laugh's lit still of a pair cut to the px box of the record before, film at left and rough at right, nothing drawn on it."""
import json, sys, hashlib, subprocess
from PIL import Image
work, before, jpg, rec, commit, changes, pair, what = sys.argv[1:9]; r = json.load(open(before)); x0, y0, x1, y1 = r["cutPx"]
a = [Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, t)).convert("RGB").crop((x0, y0, x1, y1)) for t in ("film", "rough")]
s = Image.new("RGB", (a[0].width + a[1].width, a[0].height)); s.paste(a[0], (0, 0)); s.paste(a[1], (a[0].width, 0)); s.save(jpg, quality=90)
r["what"] = what; r["commit"] = commit; r["changes"] = "zero +changes" if str(changes) == "0" else "%s +changes" % changes
r["pair"] = {t: subprocess.check_output(["git", "hash-object", "%s/vince-head.%s.glb" % (pair, t)], text=True).strip() for t in ("film", "rough")}; r["jpg"] = {"quality": 90, "sha256": hashlib.sha256(open(jpg, "rb").read()).hexdigest()}
json.dump(r, open(rec, "w"), indent=1); print(jpg, s.size)
