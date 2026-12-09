# nose_still.sh [samples] : from a clean commit, frames A and B, the nose at twice the size beside the tile's and P2's, with records
cd /home/user/workspace/VR-Poker
S=${1:-16}
C=$(git rev-parse HEAD); N=$(git status --porcelain --untracked-files=no | wc -l)
bash /tmp/vh/tr2.sh $S > /tmp/vh/tr2.out 2>&1
python3 /tmp/vh/noseprof.py | grep -v "out at" > /tmp/vh/noseprof.out
python3 - $C $N $S <<'P'
import json, sys, hashlib, time, os
from PIL import Image
C, N, S = sys.argv[1:4]; D = "pipeline/look/bench/vince_head_nose"; os.makedirs(D, exist_ok=True)
a = Image.open('/tmp/vh/tr/A_pair.png').convert('RGB'); b = Image.open('/tmp/vh/tr/B_pair.png').convert('RGB'); W = a.size[0] // 2
def crop(im, box, k=2):
    c = im.crop(box); return c.resize((c.size[0] * k, c.size[1] * k), Image.LANCZOS)
def pair(l, r):
    o = Image.new('RGB', (l.size[0] + r.size[0] + 10, l.size[1]), (255, 255, 255)); o.paste(l, (0, 0)); o.paste(r, (l.size[0] + 10, 0)); return o
t = time.strftime('%H%Mutc', time.gmtime())
VJ = json.load(open('pipeline/heads/vince/vince.json'))
prof = open('/tmp/vh/noseprof.out').read().strip().split('\n')
for nm, im, what in ((f"{D}/{t}_{C[:8]}_nose_front_tile_left_render_right_x2.png", pair(crop(a, (W // 2 - 150, 300, W // 2 + 150, 580)), crop(a, (W + W // 2 - 150, 300, W + W // 2 + 150, 580))),
                      "left: F2's rest tile (blind pack A's left half), right: the rest preset rendered from this commit in the same frame; both cut to the nose and shown at twice the size"),
                     (f"{D}/{t}_{C[:8]}_nose_side_P2_left_render_right_x2.png", pair(crop(b, (200, 330, 500, 680)), crop(b, (W + 200, 330, W + 500, 680))),
                      "left: P2's profile (blind pack B's left half), right: the rest preset rendered from this commit in the same frame; both cut to the nose and shown at twice the size")):
    im.save(nm)
    rec = {"made": time.strftime('%b %-d, %Y, %H:%M UTC', time.gmtime()), "agent": "vince_head_builder", "commit": C, "changes": str(N), "samples": int(S), "engine": "Cycles, CPU",
           "what": what + ". No text is burnt into the picture", "light": VJ["proofs"].get("lightSaid"), "lamp": VJ["proofs"].get("lamp"),
           "profileMeasured": prof, "sha256": hashlib.sha256(open(nm, 'rb').read()).hexdigest()}
    json.dump(rec, open(nm + ".record.json", "w"), indent=1); print(nm, N)
P
cat /tmp/vh/noseprof.out
