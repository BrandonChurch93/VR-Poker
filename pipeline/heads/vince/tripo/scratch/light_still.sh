# light_still.sh : from a clean commit, frame A at 32 samples beside F2's tile, the light's ratios, a picture and its record
cd /home/user/workspace/VR-Poker
C=$(git rev-parse HEAD); N=$(git status --porcelain --untracked-files=no | wc -l)
F=$(python3 pipeline/heads/vince/blind_pack.py frames out/work/vince_head | head -1)
rm -rf /tmp/vh/ls; .tools/blender/blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- out/work/vince_head render /tmp/vh/ls out/work/vince/vince-body.film.glb 32 "$F" > /tmp/vh/ls.log 2>&1
python3 - $C $N <<'P'
import json, sys, hashlib, time, subprocess
from PIL import Image
C, N = sys.argv[1:3]; D = "pipeline/look/bench/vince_head_light"
a = Image.open('/tmp/vh/pack/A.png'); b = Image.open('/tmp/vh/ls/A.png').convert('RGB'); c = a.copy(); c.paste(b, (1200, 0))
name = f"{D}/{time.strftime('%H%Mutc', time.gmtime())}_{C[:8]}_rest_front_tile_left_render_right.png"
c.save(name)
d = json.loads(subprocess.check_output(['python3', 'pipeline/heads/vince/measure_light.py', name]))
rec = {"made": time.strftime('%b %-d, %Y, %H:%M UTC', time.gmtime()), "agent": "vince_head_builder", "commit": C, "changes": str(N), "samples": 32, "engine": "Cycles, CPU",
       "what": "left: F2's rest tile (the left half of blind pack A, itself checked against the tile when the pack was made). right: the rest preset rendered from this commit, framed as the tile is, the head file as built at this commit. No text is burnt into the picture",
       "before": {"commit": "c2f78389c759fb22ba818ac4e8c537cb24c56927", "renderOverTile": {"foreheadLeft": 0.928, "foreheadMiddle": 1.080, "foreheadRight": 1.051, "cheekLeft": 1.088, "cheekRight": 1.080, "jawLeft": 0.995, "jawRight": 0.917}, "note": "measured with the same rule on a 24-sample frame of that commit"},
       "stillOpen": "forehead right over left: see light.foreheadRightOverLeft (B395 point 2)",
       "lamp": json.load(open('pipeline/heads/vince/vince.json'))["proofs"]["lamp"], "light": d, "sha256": hashlib.sha256(open(name, 'rb').read()).hexdigest()}
json.dump(rec, open(name + ".record.json", "w"), indent=1); print(name, N, d["renderOverTile"], d["foreheadRightOverLeft"])
P
