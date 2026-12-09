# lid_still.sh [samples] : B383 point 4. Blink 1.0, blink 0.5, look-in 1.0 of his left eye, from three-quarter (top row) and from the side (bottom row), 3x the pack's scale. Needs a clean tree.
cd /home/user/workspace/VR-Poker
S=${1:-24}; C=$(git rev-parse HEAD); N=$(git status --porcelain --untracked-files=no | wc -l)
REST="$(python3 pipeline/heads/vince/blind_pack.py frames out/work/vince_head | grep "^frame:A:" | cut -d: -f7)"
CX=$(python3 -c "import json;print(json.load(open('out/work/vince_head/geometry.json'))['eyes']['L']['c'][0])")
R=$(python3 -c "import json;print(json.load(open('out/work/vince_head/geometry.json'))['eyes']['L']['r'])")
FY=$(python3 -c "print(-$R)")
mk() { echo "frame:$1:$2:900x672:$CX,$FY,0.0:0.138:$REST,$3"; }
BL=.tools/blender/blender
$BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- out/work/vince_head render /tmp/vh/lid_a out/work/vince/vince-body.film.glb $S "$(mk blink10_tq threequarter eyeBlinkLeft=1.0,eyeBlinkRight=1.0)" "$(mk blink05_tq threequarter eyeBlinkLeft=0.5,eyeBlinkRight=0.5)" "$(mk lookin10_tq threequarter eyeLookInLeft=1.0,eyeLookOutRight=1.0)" > /tmp/vh/lid_a.log 2>&1 &
$BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- out/work/vince_head render /tmp/vh/lid_b out/work/vince/vince-body.film.glb $S "$(mk blink10_side side eyeBlinkLeft=1.0,eyeBlinkRight=1.0)" "$(mk blink05_side side eyeBlinkLeft=0.5,eyeBlinkRight=0.5)" "$(mk lookin10_side side eyeLookInLeft=1.0,eyeLookOutRight=1.0)" > /tmp/vh/lid_b.log 2>&1 &
wait
python3 - $C $N $S <<'P'
import json, sys, hashlib, time
from PIL import Image
C, N, S = sys.argv[1:4]; D = "pipeline/look/bench/vince_head_eye"
c = Image.new('RGB', (2720, 1354), (0, 0, 0))
for j, (d, v) in enumerate((("lid_a", "tq"), ("lid_b", "side"))):
    for i, n in enumerate(("blink10", "blink05", "lookin10")):
        c.paste(Image.open(f'/tmp/vh/{d}/{n}_{v}.png').convert('RGB'), (i * 910, j * 682))
name = f"{D}/{time.strftime('%H%Mutc', time.gmtime())}_{C[:8]}_lid_on_ball_blink_1_blink_half_look_in_1_threequarter_over_side.png"; c.save(name)
g = json.load(open('out/work/vince_head/geometry.json'))
rec = {"made": time.strftime('%b %-d, %Y, %H:%M UTC', time.gmtime()), "agent": "vince_head_builder", "commit": C, "changes": str(N), "samples": int(S),
       "what": "his left eye at three times the pack's scale (0.205 mm a pixel). Columns left to right: both blinks at 1.0, both blinks at 0.5, eyeLookInLeft with eyeLookOutRight at 1.0, each on top of the rest preset. Top row from three-quarter, bottom row from his left side",
       "light": "the proof's one wide lamp and even sky (vince.json proofs.lamp). The eyeballs are wet; for them alone the wide lamp is not mirrored, a small lamp is, and the sky is not mirrored (export_head.py studio). Still open against F2's rest tile: forehead right over left 1.180 against the tile's 1.042; cheeks 1.09 and right jaw 0.91 of the tile's",
       "sha256": hashlib.sha256(open(name, 'rb').read()).hexdigest()}
json.dump(rec, open(name + ".record.json", "w"), indent=1); print(name, rec["changes"])
P
