# ivc.py <full commit> <HHMMutc>: compose the three eye proofs from /tmp/vh/ivp_a, ivp_b and write their records
import json, sys, os, subprocess
from PIL import Image
commit, t = sys.argv[1], sys.argv[2]
R = '/home/user/workspace/VR-Poker'; D = R + '/pipeline/look/bench/vince_head_eye_side'; L = Image.LANCZOS
ch = int(subprocess.run('git status --porcelain --untracked-files=no | wc -l', shell=True, cwd=R, capture_output=True, text=True).stdout)
assert ch == 0 and subprocess.run('git rev-parse HEAD', shell=True, cwd=R, capture_output=True, text=True).stdout.strip() == commit
shots = {}
for d in ('ivp_a', 'ivp_b'):
    shots.update(json.load(open(f'/tmp/vh/{d}/shots.json'))['views'])
def strip(parts, box, k=2, gap=8):
    w, h = (box[2] - box[0]) * k, (box[3] - box[1]) * k
    S = Image.new('RGB', (w * len(parts) + gap * (len(parts) - 1), h), (255, 255, 255))
    for i, p in enumerate(parts):
        S.paste(p.convert('RGB').crop(box).resize((w, h), L), (i * (w + gap), 0))
    return S
film = os.path.getsize(R + '/public/assets/men/vince-head.film.glb')
side_t, side_r = (json.load(open(f'/tmp/vh/ivp_side_{n}.json'))['px'] for n in 'tr')
front = open('/tmp/vh/ivp_front.txt').read()
under = json.load(open('/tmp/vh/ivp_under.json')); ls = json.load(open('/tmp/vh/ivp_light_side.json')); lf = json.load(open('/tmp/vh/ivp_light_front.json'))
base = {"renderedFrom": {"commit": commit, "changes": ch, "how": "finish_head.py then export_head.py render, Cycles on CPU, 32 samples, film tier"}, "filmBytes": film,
        "headMirrored": "false (vince.json proofs.headMirrored): the head is left out of every mirror image in the stills, so the wet iris mirrors the small lamp only; a mend in the proof's light, not in the eye"}
mid = "the same frame rendered from 7c707b95d5b68a7341ff65ad8d208109d8436022 with 0 changes (head and builder equal to 929f7b606a4ce9a07b5977414754c0383569508a), 16 samples, the front light setting, the head mirrored"
tA, tB = Image.open('/tmp/vh/pack/A.png').crop((0, 0, 1200, 896)), Image.open('/tmp/vh/pack/B.png').crop((0, 0, 1200, 896))
out = []
n = f'{t}_{commit[:8]}_eye_from_the_side_P2_left_929f7b60_middle_this_commit_right_x2'
strip([tB, Image.open('/tmp/vh/now_b/B.png'), Image.open('/tmp/vh/ivp_b/B.png')], (330, 360, 570, 520)).save(f'{D}/{n}.png')
json.dump({**base, "middlePanel": mid, "light": "right panel: the side setting of the proof lamp (vince.json proofs.lampSide, the lamp at 0.55 of its watts; B415), for pairs against P2 only. Middle panel: the front setting.", "lightSide": ls,
           "sidePx": {"P2": side_t, "render": side_r, "at929f7b60": {"eyeFrontBehindRoot": 56, "openingLong": 35, "openingHigh": 20, "irisBand": 0}}, "frame": shots.get('B'), "picture": n + '.png'}, open(f'{D}/{n}.record.json', 'w'), indent=1); out.append(n)
n = f'{t}_{commit[:8]}_eyes_from_the_front_F2_left_929f7b60_middle_this_commit_right_x2'
strip([tA, Image.open('/tmp/vh/now_a/A.png'), Image.open('/tmp/vh/ivp_a/A.png')], (430, 330, 770, 450)).save(f'{D}/{n}.png')
json.dump({**base, "middlePanel": mid, "light": "the front setting of the proof lamp (rule 41bbe44c, lamp 5a4af028)", "lightFront": lf, "frontNumbers": front.splitlines(), "whiteUnderIris": under,
           "frame": shots.get('A'), "picture": n + '.png'}, open(f'{D}/{n}.record.json', 'w'), indent=1); out.append(n)
n = f'{t}_{commit[:8]}_eyes_from_three_quarters_this_commit_x2'
strip([Image.open('/tmp/vh/ivp_a/F.png')], (380, 290, 780, 490)).save(f'{D}/{n}.png')
json.dump({**base, "light": "the front setting of the proof lamp", "frame": shots.get('F'), "picture": n + '.png'}, open(f'{D}/{n}.record.json', 'w'), indent=1); out.append(n)
for n in out:
    Image.open(f'{D}/{n}.png').save('/tmp/vh/ivq_' + n.split('_', 2)[2][:14] + '.png'); print(n)
print(film, side_t, side_r)
