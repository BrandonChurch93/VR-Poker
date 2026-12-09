# ring_still.sh <tag> [samples] : from a clean commit, frame A; the eyes of the tile and of the render at twice the size, with a record
cd /home/user/workspace/VR-Poker
S=${2:-16}
C=$(git rev-parse HEAD); N=$(git status --porcelain --untracked-files=no | wc -l)
bash /tmp/vh/tr.sh "A" $S > /dev/null 2>&1
bash /tmp/vh/em.sh /tmp/vh/tr/A_pair.png > /tmp/vh/em.out
python3 pipeline/heads/vince/under_iris_measure.py /tmp/vh/tr/A_pair.png > /tmp/vh/ui.json
python3 - $C $N $S $1 <<'P'
import json, sys, hashlib, time, os
from PIL import Image
C, N, S, TAG = sys.argv[1:5]; D = "pipeline/look/bench/vince_head_eye"
a = Image.open('/tmp/vh/tr/A_pair.png').convert('RGB'); W = a.size[0] // 2; box = (400, 290, 800, 480)
l = a.crop(box); r = a.crop((W + box[0], box[1], W + box[2], box[3]))
l = l.resize((l.size[0] * 2, l.size[1] * 2), Image.LANCZOS); r = r.resize(l.size, Image.LANCZOS)
o = Image.new('RGB', (l.size[0] * 2 + 10, l.size[1]), (255, 255, 255)); o.paste(l, (0, 0)); o.paste(r, (l.size[0] + 10, 0))
nm = f"{D}/{time.strftime('%H%Mutc', time.gmtime())}_{C[:8]}_{TAG}_front_tile_left_render_right_x2.png"; o.save(nm)
VJ = json.load(open('pipeline/heads/vince/vince.json'))
t = json.load(open('/tmp/vh/em_t.json')); r_ = json.load(open('/tmp/vh/em_r.json'))
rec = {"made": time.strftime('%b %-d, %Y, %H:%M UTC', time.gmtime()), "agent": "vince_head_builder", "commit": C, "changes": str(N), "samples": int(S), "engine": "Cycles, CPU",
       "what": "left: F2's rest tile (blind pack A's left half), right: the rest preset rendered from this commit in the same frame; columns 400 to 800, rows 290 to 480 of the 1200 x 896 frame at twice the size. No text is burnt into the picture",
       "light": VJ["proofs"].get("lightSaid"), "lamp": VJ["proofs"].get("lamp"),
       "eyeMeasure": {"rule": "pipeline/heads/vince/eye_measure.py", "tileMean": t["mean"], "renderMean": r_["mean"]},
       "underIrisAndPatches": {"rule": "pipeline/heads/vince/under_iris_measure.py (his right eye first)", **json.load(open('/tmp/vh/ui.json'))},
       "sha256": hashlib.sha256(open(nm, 'rb').read()).hexdigest()}
json.dump(rec, open(nm + ".record.json", "w"), indent=1); print(nm, N)
P
