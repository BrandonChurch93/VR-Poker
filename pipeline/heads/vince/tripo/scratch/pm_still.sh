cd /home/user/workspace/VR-Poker
C=$(git rev-parse HEAD); N=$(git status --porcelain --untracked-files=no | wc -l); B=${1:-pipeline/look/bench/vince_head_blind/0157utc_da36d993/B.png}; WHAT=${2:-"the rest preset of the head as built at aebbd4a1efc411bcb943ecabaac94769024fdf44, rendered for that pack under the lamp as it was before 5a4af028"}
python3 pipeline/heads/vince/profile_measure.py $B 0 0 1200 896 --mask /tmp/vh/pm_t.png > /tmp/vh/pm_t.json && python3 pipeline/heads/vince/profile_measure.py $B 1200 0 2400 896 --mask /tmp/vh/pm_r.png > /tmp/vh/pm_r.json && python3 - $C $N $B "$WHAT" <<'P'
import json, sys, hashlib, time
from PIL import Image
C, N, B, WHAT = sys.argv[1:5]; D = "pipeline/look/bench/vince_head_eye"
t = json.load(open('/tmp/vh/pm_t.json')); r = json.load(open('/tmp/vh/pm_r.json'))
box = (250, 280, 650, 620)
a = Image.open('/tmp/vh/pm_t.png').crop(box).resize((800, 680), Image.LANCZOS); b = Image.open('/tmp/vh/pm_r.png').crop(box).resize((800, 680), Image.LANCZOS)
c = Image.new('RGB', (1610, 680), (0, 0, 0)); c.paste(a, (0, 0)); c.paste(b, (810, 0))
name = f"{D}/{time.strftime('%H%Mutc', time.gmtime())}_{C[:8]}_rest_eye_profile_measured_tile_left_render_right.png"
c.save(name)
rec = {"made": time.strftime('%b %-d, %Y, %H:%M UTC', time.gmtime()), "agent": "vince_head_builder", "commit": C, "changes": str(N),
       "what": "columns 250 to 650, rows 280 to 620 of each half of the picture named in source, twice the size, with what pipeline/heads/vince/profile_measure.py found painted on: left P2's tile, right " + WHAT + ". Yellow: the outline. Green: the nose root's column. Blue: the white of the eye. Pink: the iris",
       "source": B, "tile": t, "render": r, "sha256": hashlib.sha256(open(name, 'rb').read()).hexdigest()}
json.dump(rec, open(name + ".record.json", "w"), indent=1); print(name, rec["changes"])
P
