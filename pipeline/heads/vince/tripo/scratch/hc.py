# hc.py <full commit> <HHMMutc>: compose the hairline step's proofs from /tmp/vh/wp_a, wp_c and write their records
import json, sys, os, subprocess
from PIL import Image
commit, t = sys.argv[1], sys.argv[2]
R = '/home/user/workspace/VR-Poker'; D = R + '/pipeline/look/bench/vince_head_hairline'; L = Image.LANCZOS; os.makedirs(D, exist_ok=True)
ch = int(subprocess.run('git status --porcelain --untracked-files=no | wc -l', shell=True, cwd=R, capture_output=True, text=True).stdout)
assert ch == 0 and subprocess.run('git rev-parse HEAD', shell=True, cwd=R, capture_output=True, text=True).stdout.strip() == commit
shots = {}
for d in ('wp_a', 'wp_c'): shots.update(json.load(open(f'/tmp/vh/{d}/shots.json'))['views'])
S = shots['A']['samples']
def strip(parts, box, k=1, gap=8):
    w, h = int((box[2] - box[0]) * k), int((box[3] - box[1]) * k)
    im = Image.new('RGB', (w * len(parts) + gap * (len(parts) - 1), h), (255, 255, 255))
    for i, p in enumerate(parts): im.paste(p.convert('RGB').crop(box).resize((w, h), L), (i * (w + gap), 0))
    return im
film = os.path.getsize(R + '/public/assets/men/vince-head.film.glb')
def hm(pic, out=None):
    a = ['python3', R + '/pipeline/heads/vince/hairline_measure.py', pic] + ([out] if out else [])
    return json.loads(subprocess.run(a, capture_output=True, text=True, cwd=R).stdout)
now = hm('/tmp/vh/wp_a/A.png', '/tmp/vh/wp_hl_trace.png'); was = hm('/tmp/vh/rp_film/A.png')
olf, ols = json.load(open('/tmp/vh/wp_ol_front.json')), json.load(open('/tmp/vh/wp_ol_side.json'))
base = {"renderedFrom": {"commit": commit, "changes": ch, "how": f"finish_head.py then export_head.py render, Cycles on CPU, {S} samples, film tier"}, "filmBytes": film,
        "headMirrored": "false (vince.json proofs.headMirrored): in the stills the head is left out of every mirror image, so the wet iris mirrors the small lamp only; a setting of the proof's light, nothing in the eye"}
before = "the same frame rendered from 233d93353a5b1f8c5153414472fdda4ed7168e12 with 0 changes, 32 samples"
meas = {"hairlineMeasure": {"tool": "pipeline/heads/vince/hairline_measure.py", "thisCommit": now, "at233d9335": was}}
tile = lambda n: Image.open(f'/tmp/vh/pack/{n}.png').crop((0, 0, 1200, 896))
full = (0, 0, 1200, 896); out = []
def put(n, im, rec):
    im.save(f'{D}/{n}.png'); json.dump({**base, **rec, "picture": n + '.png'}, open(f'{D}/{n}.record.json', 'w'), indent=1); out.append(n)
front_light = {"light": "the front setting of the proof lamp (rule 41bbe44c, lamp 5a4af028)", "lightFront": json.load(open('/tmp/vh/wp_light_front.json'))}
put(f'{t}_{commit[:8]}_rest_from_the_front_F2_left_this_commit_right', strip([tile('A'), Image.open('/tmp/vh/wp_a/A.png')], full),
    {**front_light, **meas, "outlineRuleOnThisPicture": olf, "frontNumbers": open('/tmp/vh/wp_front.txt').read().splitlines(), "frame": shots['A']})
put(f'{t}_{commit[:8]}_hairline_from_the_front_F2_left_233d9335_middle_this_commit_right_x2', strip([tile('A'), Image.open('/tmp/vh/rp_film/A.png'), Image.open('/tmp/vh/wp_a/A.png')], (340, 40, 860, 330), 2),
    {**front_light, **meas, "middlePanel": before, "frame": shots['A']})
put(f'{t}_{commit[:8]}_hairline_traces_F2s_black_this_commits_red_over_this_commit_greyed_x2', strip([Image.open('/tmp/vh/wp_hl_trace.png')], (340, 40, 860, 330), 2),
    {**meas, "what": "hairline_measure.py: F2's hairline (black) and this picture's own (red) over a greyed copy of this commit's rest front"})
put(f'{t}_{commit[:8]}_laugh_from_the_front_F2_left_this_commit_right', strip([tile('C'), Image.open('/tmp/vh/wp_c/C.png')], full), {**front_light, "frame": shots['C']})
put(f'{t}_{commit[:8]}_rest_from_the_side_P2_left_this_commit_right', strip([tile('B'), Image.open('/tmp/vh/wp_a/B.png')], full),
    {"light": "right panel: the side setting of the proof lamp (vince.json proofs.lampSide, the lamp at 0.55 of its watts; B415), for pairs against P2 only", "outlineRuleOnThisPicture": ols, "frame": shots['B']})
for i, n in enumerate(out): Image.open(f'{D}/{n}.png').save(f'/tmp/vh/hq_{i}.png'); print(i, n)
print(film); print(json.dumps(now)); print(json.dumps(was))
