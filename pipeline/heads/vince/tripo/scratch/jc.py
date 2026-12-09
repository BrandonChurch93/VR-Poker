# jc.py <full commit> <HHMMutc>: compose the jaw step's proofs and write their records
import json, sys, os, subprocess
from PIL import Image
commit, t = sys.argv[1], sys.argv[2]
R = '/home/user/workspace/VR-Poker'; D = R + '/pipeline/look/bench/vince_head_jaw'; L = Image.LANCZOS; os.makedirs(D, exist_ok=True)
ch = int(subprocess.run('git status --porcelain --untracked-files=no | wc -l', shell=True, cwd=R, capture_output=True, text=True).stdout)
assert ch == 0 and subprocess.run('git rev-parse HEAD', shell=True, cwd=R, capture_output=True, text=True).stdout.strip() == commit
shots = {}
for d in ('wp_a', 'wp_c'): shots.update(json.load(open(f'/tmp/vh/{d}/shots.json'))['views'])
rshots = json.load(open('/tmp/vh/jr_rough/shots.json'))['views']
S = shots['A']['samples']
def strip(parts, box, k=1, gap=8):
    w, h = int((box[2] - box[0]) * k), int((box[3] - box[1]) * k)
    im = Image.new('RGB', (w * len(parts) + gap * (len(parts) - 1), h), (255, 255, 255))
    for i, p in enumerate(parts): im.paste(p.convert('RGB').crop(box).resize((w, h), L), (i * (w + gap), 0))
    return im
tile = lambda n: Image.open(f'/tmp/vh/pack/{n}.png').crop((0, 0, 1200, 896))
NP = R + '/pipeline/look/bench/vince_head_nape/'
wasB = Image.open(NP + '0845utc_7bd885f6_rest_from_the_side_P2_left_this_commit_right.png').crop((1208, 0, 2408, 896))
wasA = Image.open(NP + '0845utc_7bd885f6_rest_from_the_front_F2_left_this_commit_right.png').crop((1208, 0, 2408, 896))
def pair(n, im):
    a = tile(n).convert('RGB'); c = Image.new('RGB', (2400, 896)); c.paste(a, (0, 0)); c.paste(im.convert('RGB'), (1200, 0)); return c
nowB, nowA = Image.open('/tmp/vh/wp_a/B.png'), Image.open('/tmp/vh/wp_a/A.png'); rB, rA = Image.open('/tmp/vh/jr_rough/B.png'), Image.open('/tmp/vh/jr_rough/A.png')
wasA.convert('RGB').save('/tmp/vh/jc_A_was_only.png')
for n, im in (('B_now', pair('B', nowB)), ('B_was', pair('B', wasB)), ('A_now', pair('A', nowA)), ('A_was', pair('A', wasA)), ('B_rough', pair('B', rB)), ('A_rough', pair('A', rA))): im.save(f'/tmp/vh/jc_{n}.png')
run = lambda tool, *a: subprocess.run(['python3', '/tmp/vh/' + tool, *a], capture_output=True, text=True).stdout.splitlines()
film = os.path.getsize(R + '/public/assets/men/vince-head.film.glb'); rough = os.path.getsize(R + '/public/assets/men/vince-head.rough.glb')
olf, ols = json.load(open('/tmp/vh/wp_ol_front.json')), json.load(open('/tmp/vh/wp_ol_side.json'))
W7 = "the same frame rendered from 7bd885f67fc9423797410f16c18aa132aed5da3a with 0 changes, 32 samples (cut from that commit's own proof picture in pipeline/look/bench/vince_head_nape)"
base = {"renderedFrom": {"commit": commit, "changes": ch, "how": f"finish_head.py then export_head.py render, Cycles on CPU, {S} samples"}, "filmBytes": film, "roughBytes": rough,
        "headMirrored": "false (vince.json proofs.headMirrored): in the stills the head is left out of every mirror image, so the wet iris mirrors the small lamp only; a setting of the proof's light, nothing in the eye"}
side_light = {"light": "the built panels: the side setting of the proof lamp (vince.json proofs.lampSide, the lamp at 0.55 of its watts; B415), for pairs against P2 only"}
front_light = {"light": "the front setting of the proof lamp (rule 41bbe44c, lamp 5a4af028)", "lightFront": json.load(open('/tmp/vh/wp_light_front.json'))}
smeas = {"how": "read on the picture: the side frame is 0.4868 mm a pixel; y is mm behind the eye middle, z is mm from the eye line (minus is under it). 'this' is this commit; 'was' is the same frame at 7bd885f6",
         "chinFrontAndUnderEdge_P2_then_this": run('jawedge.py', '/tmp/vh/jc_B_now.png'), "chinFrontAndUnderEdge_P2_then_was": run('jawedge.py', '/tmp/vh/jc_B_was.png'),
         "brightnessDownThreeColumnsAcrossTheJawsEdge_z:P2/this": run('jawshade.py', '/tmp/vh/jc_B_now.png'), "brightnessDownThreeColumnsAcrossTheJawsEdge_z:P2/was": run('jawshade.py', '/tmp/vh/jc_B_was.png')}
fmeas = {"chinsEndFromTheFront_byColumn_F2_then_this": run('chinfront.py', '/tmp/vh/pack/A.png', '/tmp/vh/wp_a/A.png'), "chinsEndFromTheFront_byColumn_F2_then_was": run('chinfront.py', '/tmp/vh/pack/A.png', '/tmp/vh/jc_A_was_only.png'),
         "chinsEndHow": "the row of the largest fall in brightness (mean of R, G, B, 7 px wide, 4 rows apart) between rows 668 and 716 of the front frame (0.612 mm a pixel), as mm under the eye middle; x is mm to his right of the middle column. On F2 the fall is the chin's edge against its shadow on the collar; on the built head it is where the chin's underside turns dark, which lies over its edge",
         "outerOutline": json.loads('\n'.join(run('teeth.py', '/tmp/vh/jc_A_now.png'))),
         "outlineRoughness_hairline_measure": json.loads(subprocess.run(['python3', R + '/pipeline/heads/vince/hairline_measure.py', '/tmp/vh/jc_A_now.png'], capture_output=True, text=True).stdout)['outlineRoughness']}
full = (0, 0, 1200, 896); out = []
def put(n, im, rec):
    im.save(f'{D}/{n}.png'); json.dump({**base, **rec, "picture": n + '.png'}, open(f'{D}/{n}.record.json', 'w'), indent=1); out.append(n)
c8 = commit[:8]
put(f'{t}_{c8}_rest_from_the_side_P2_left_this_commit_right', strip([tile('B'), nowB], full), {**side_light, "tier": "film", "outlineRuleOnThisPicture": ols, **smeas, "frame": shots['B']})
put(f'{t}_{c8}_jaw_and_chin_from_the_side_P2_left_7bd885f6_middle_this_commit_right_x2', strip([tile('B'), wasB, nowB], (300, 480, 860, 860), 2), {**side_light, "tier": "film", "middlePanel": W7, **smeas, "frame": shots['B']})
put(f'{t}_{c8}_rest_from_the_front_F2_left_this_commit_right', strip([tile('A'), nowA], full),
    {**front_light, "tier": "film", "outlineRuleOnThisPicture": olf, "frontNumbers": open('/tmp/vh/wp_front.txt').read().splitlines(), **fmeas, "frame": shots['A']})
put(f'{t}_{c8}_lower_face_from_the_front_F2_left_7bd885f6_middle_this_commit_right_x2', strip([tile('A'), wasA, nowA], (330, 500, 870, 800), 2), {**front_light, "tier": "film", "middlePanel": W7, **fmeas, "frame": shots['A']})
put(f'{t}_{c8}_laugh_from_the_front_F2_left_this_commit_right', strip([tile('C'), Image.open('/tmp/vh/wp_c/C.png')], full), {**front_light, "tier": "film", "frame": shots['C']})
three = {**side_light, "tier": "P2 left, film head middle, rough head right", "scale": "3 picture pixels for each pixel of the side frame", "frame": shots['B'], "frameRough": rshots['B']}
for name, box in (('eye_nose_and_mouth', (290, 290, 690, 590)), ('ear_temple_and_hair', (600, 240, 1000, 540)), ('jaw_neck_and_nape', (480, 540, 880, 840))):
    put(f'{t}_{c8}_{name}_from_the_side_P2_left_film_head_middle_rough_head_right_x3', strip([tile('B'), nowB, rB], box, 3), {**three, "boxInTheSideFrame": list(box)})
put(f'{t}_{c8}_rest_from_the_front_film_head_left_rough_head_right', strip([nowA, rA], full), {**front_light, "tier": "film left, rough right", "frame": shots['A'], "frameRough": rshots['A']})
for i, n in enumerate(out): Image.open(f'{D}/{n}.png').save(f'/tmp/vh/jq_{i}.png'); print(i, n, os.path.getsize(f'{D}/{n}.png'))
for k in ('chinFrontAndUnderEdge_P2_then_this', 'chinFrontAndUnderEdge_P2_then_was', 'brightnessDownThreeColumnsAcrossTheJawsEdge_z:P2/this', 'brightnessDownThreeColumnsAcrossTheJawsEdge_z:P2/was'): print(k); print('\n'.join(smeas[k]))
for k in ('chinsEndFromTheFront_byColumn_F2_then_this', 'chinsEndFromTheFront_byColumn_F2_then_was'): print(k); print('\n'.join(fmeas[k]))
print(json.dumps(fmeas['outerOutline'])); print(fmeas['outlineRoughness_hairline_measure'])
