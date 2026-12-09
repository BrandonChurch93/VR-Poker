# eye_still.sh "<what the right half is>" : from /tmp/vh/tr/A_pair.png and B_pair.png, the eye region of each pair at twice the size, unpainted, with records
cd /home/user/workspace/VR-Poker
C=$(git rev-parse HEAD); N=$(git status --porcelain --untracked-files=no | wc -l)
python3 pipeline/heads/vince/eye_measure.py /tmp/vh/tr/A_pair.png 0 0 1200 896 > /tmp/vh/em_t.json; python3 pipeline/heads/vince/eye_measure.py /tmp/vh/tr/A_pair.png 1200 0 2400 896 > /tmp/vh/em_r.json
python3 pipeline/heads/vince/profile_measure.py /tmp/vh/tr/B_pair.png 0 0 1200 896 > /tmp/vh/pm_t.json; python3 pipeline/heads/vince/profile_measure.py /tmp/vh/tr/B_pair.png 1200 0 2400 896 > /tmp/vh/pm_r.json
python3 - $C $N "$1" <<'P'
import json, sys, hashlib, time
from PIL import Image
C, N, WHAT = sys.argv[1:4]; D = "pipeline/look/bench/vince_head_eye"; T = time.strftime('%H%Mutc', time.gmtime())
def strip(d):
    d = dict(d); d.pop('picture', None); return d
for L, box, view, src, tile in (("A", (400, 300, 800, 480), "front", "eye_measure.py", "F2's rest tile"), ("B", (250, 280, 650, 620), "profile", "profile_measure.py", "P2's left-profile tile")):
    p = Image.open(f'/tmp/vh/tr/{L}_pair.png').convert('RGB')
    w, h = (box[2] - box[0]) * 2, (box[3] - box[1]) * 2
    a = p.crop(box).resize((w, h), Image.LANCZOS); b = p.crop((box[0] + 1200, box[1], box[2] + 1200, box[3])).resize((w, h), Image.LANCZOS)
    c = Image.new('RGB', (2 * w + 10, h), (0, 0, 0)); c.paste(a, (0, 0)); c.paste(b, (w + 10, 0))
    name = f"{D}/{T}_{C[:8]}_rest_eye_{view}_tile_left_render_right.png"; c.save(name)
    k = "em" if L == "A" else "pm"
    t = strip(json.load(open(f'/tmp/vh/{k}_t.json'))); r = strip(json.load(open(f'/tmp/vh/{k}_r.json')))
    rec = {"made": time.strftime('%b %-d, %Y, %H:%M UTC', time.gmtime()), "agent": "vince_head_builder", "commit": C, "changes": str(N),
           "what": f"columns {box[0]} to {box[2]}, rows {box[1]} to {box[3]} of a 1200 x 896 frame, twice the size, nothing painted on: left {tile}, right {WHAT}. The numbers are pipeline/heads/vince/{src}'s on the two whole frames",
           "light": "the proof's one wide lamp and even sky (vince.json proofs.lamp). For the wet eyeballs alone that lamp is split in two (export_head.py studio): one that lights them and is not mirrored, a small one that is only mirrored. Still open against F2's rest tile: forehead right over left 1.180 against the tile's 1.042; cheeks 1.09 and right jaw 0.91 of the tile's",
           "tile": t, "render": r, "sha256": hashlib.sha256(open(name, 'rb').read()).hexdigest()}
    if L == "A":
        rec["renderOverTilePercent"] = {q: round(100 * (r["mean"][q] / v - 1), 1) for q, v in t["mean"].items() if isinstance(v, float) and isinstance(r["mean"].get(q), float)}
    json.dump(rec, open(name + ".record.json", "w"), indent=1); print(name, rec["changes"])
P
