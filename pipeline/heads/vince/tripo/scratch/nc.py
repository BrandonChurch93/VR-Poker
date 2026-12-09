# nc.py <full commit> <HHMMutc>: compose the nape step's proofs and write their records
import json, sys, os, subprocess
from PIL import Image
commit, t = sys.argv[1], sys.argv[2]
R = '/home/user/workspace/VR-Poker'; D = R + '/pipeline/look/bench/vince_head_nape'; L = Image.LANCZOS; os.makedirs(D, exist_ok=True)
ch = int(subprocess.run('git status --porcelain --untracked-files=no | wc -l', shell=True, cwd=R, capture_output=True, text=True).stdout)
assert ch == 0 and subprocess.run('git rev-parse HEAD', shell=True, cwd=R, capture_output=True, text=True).stdout.strip() == commit
shots = {}
for d in ('wp_a', 'wp_c', 'np_film'): shots.update(json.load(open(f'/tmp/vh/{d}/shots.json'))['views'])
rshots = json.load(open('/tmp/vh/np_rough/shots.json'))['views']
S = shots['A']['samples']
def strip(parts, box, k=1, gap=8):
    w, h = int((box[2] - box[0]) * k), int((box[3] - box[1]) * k)
    im = Image.new('RGB', (w * len(parts) + gap * (len(parts) - 1), h), (255, 255, 255))
    for i, p in enumerate(parts): im.paste(p.convert('RGB').crop(box).resize((w, h), L), (i * (w + gap), 0))
    return im
tile = lambda n: Image.open(f'/tmp/vh/pack/{n}.png').crop((0, 0, 1200, 896))
def pair(n, pic):
    a = tile(n).convert('RGB'); c = Image.new('RGB', (2400, 896)); c.paste(a, (0, 0)); c.paste(Image.open(pic).convert('RGB'), (1200, 0)); return c
pair('B', '/tmp/vh/wp_a/B.png').save('/tmp/vh/nc_B_now.png'); pair('B', '/tmp/vh/wp_a_e7/B.png').save('/tmp/vh/nc_B_was.png')
run = lambda tool, pic: subprocess.run(['python3', '/tmp/vh/' + tool, pic], capture_output=True, text=True).stdout.splitlines()
film = os.path.getsize(R + '/public/assets/men/vince-head.film.glb'); rough = os.path.getsize(R + '/public/assets/men/vince-head.rough.glb')
olf, ols = json.load(open('/tmp/vh/wp_ol_front.json')), json.load(open('/tmp/vh/wp_ol_side.json'))
base = {"renderedFrom": {"commit": commit, "changes": ch, "how": f"finish_head.py then export_head.py render, Cycles on CPU, {S} samples"}, "filmBytes": film, "roughBytes": rough,
        "headMirrored": "false (vince.json proofs.headMirrored): in the stills the head is left out of every mirror image, so the wet iris mirrors the small lamp only; a setting of the proof's light, nothing in the eye"}
side_light = {"light": "the built panels: the side setting of the proof lamp (vince.json proofs.lampSide, the lamp at 0.55 of its watts; B415), for pairs against P2 only"}
front_light = {"light": "the front setting of the proof lamp (rule 41bbe44c, lamp 5a4af028)", "lightFront": json.load(open('/tmp/vh/wp_light_front.json'))}
meas = {"how": "read on the picture: the frame is 0.4868 mm a pixel; y is mm behind the eye middle, z is mm from the eye line (minus is under it). The last panel of each pair is this commit; 'was' is the same frame at e7bceebbbd6eaaf07286329befa12b067ef5193b (the points of 4b28dbd6, before the hair's colour changed)",
        "backEdgeByHeight_P2_then_this": run('backedge.py', '/tmp/vh/nc_B_now.png'), "backEdgeByHeight_P2_then_was": run('backedge.py', '/tmp/vh/nc_B_was.png'),
        "hairsUnderEdgeBehindTheEar_byY_P2_then_this": run('hairlow.py', '/tmp/vh/nc_B_now.png'), "hairsUnderEdgeBehindTheEar_byY_P2_then_was": run('hairlow.py', '/tmp/vh/nc_B_was.png'),
        "hairsFrontEdgeBehindTheEar_byZ_P2_then_this": run('hairfront.py', '/tmp/vh/nc_B_now.png'), "hairsFrontEdgeBehindTheEar_byZ_P2_then_was": run('hairfront.py', '/tmp/vh/nc_B_was.png')}
full = (0, 0, 1200, 896); out = []
def put(n, im, rec):
    im.save(f'{D}/{n}.png'); json.dump({**base, **rec, "picture": n + '.png'}, open(f'{D}/{n}.record.json', 'w'), indent=1); out.append(n)
c8 = commit[:8]
put(f'{t}_{c8}_rest_from_the_side_P2_left_this_commit_right', strip([tile('B'), Image.open('/tmp/vh/wp_a/B.png')], full), {**side_light, "tier": "film", "outlineRuleOnThisPicture": ols, **meas, "frame": shots['B']})
put(f'{t}_{c8}_nape_from_the_side_P2_left_e7bceebb_middle_this_commit_right_x2', strip([tile('B'), Image.open('/tmp/vh/wp_a_e7/B.png'), Image.open('/tmp/vh/wp_a/B.png')], (560, 380, 1000, 820), 2),
    {**side_light, "tier": "film", "middlePanel": "the same frame rendered from e7bceebbbd6eaaf07286329befa12b067ef5193b with 0 changes, 32 samples (its hair has the colour before 4b28dbd6)", **meas, "frame": shots['B']})
put(f'{t}_{c8}_rest_from_the_front_F2_left_this_commit_right', strip([tile('A'), Image.open('/tmp/vh/wp_a/A.png')], full),
    {**front_light, "tier": "film", "outlineRuleOnThisPicture": olf, "frontNumbers": open('/tmp/vh/wp_front.txt').read().splitlines(), "frame": shots['A']})
put(f'{t}_{c8}_under_the_ears_from_the_front_F2_left_4b28dbd6_middle_this_commit_right_x2', strip([tile('A'), Image.open('/tmp/vh/kp_film/A.png'), Image.open('/tmp/vh/wp_a/A.png')], (300, 380, 900, 700), 2),
    {**front_light, "tier": "film", "middlePanel": "the same frame rendered from 4b28dbd637f5bac659c403cfcac70fa0978edf6f with 0 changes, 32 samples", "frame": shots['A']})
put(f'{t}_{c8}_laugh_from_the_front_F2_left_this_commit_right', strip([tile('C'), Image.open('/tmp/vh/wp_c/C.png')], full), {**front_light, "tier": "film", "frame": shots['C']})
put(f'{t}_{c8}_rest_from_the_side_film_head_left_rough_head_right', strip([Image.open('/tmp/vh/wp_a/B.png'), Image.open('/tmp/vh/np_rough/B.png')], full), {**side_light, "tier": "film left, rough right", "frame": shots['B'], "frameRough": rshots['B']})
put(f'{t}_{c8}_rest_three_quarter_film_head_left_rough_head_right', strip([Image.open('/tmp/vh/np_film/F.png'), Image.open('/tmp/vh/np_rough/F.png')], full), {"light": "the front setting of the proof lamp", "tier": "film left, rough right", "frame": shots['F'], "frameRough": rshots['F']})
for i, n in enumerate(out): Image.open(f'{D}/{n}.png').save(f'/tmp/vh/nq_{i}.png'); print(i, n)
for k in ('backEdgeByHeight_P2_then_this', 'backEdgeByHeight_P2_then_was', 'hairsUnderEdgeBehindTheEar_byY_P2_then_this', 'hairsFrontEdgeBehindTheEar_byZ_P2_then_this', 'hairsFrontEdgeBehindTheEar_byZ_P2_then_was'): print(k); print('\n'.join(meas[k]))
