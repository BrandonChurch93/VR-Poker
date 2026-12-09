# ic.py <full commit> <HHMMutc>: compose the iris step's proofs and write their records
import json, sys, os, subprocess
from PIL import Image
commit, t = sys.argv[1], sys.argv[2]
R = '/home/user/workspace/VR-Poker'; D = R + '/pipeline/look/bench/vince_head_iris'; L = Image.LANCZOS; os.makedirs(D, exist_ok=True)
ch = int(subprocess.run('git status --porcelain --untracked-files=no | wc -l', shell=True, cwd=R, capture_output=True, text=True).stdout)
assert ch == 0 and subprocess.run('git rev-parse HEAD', shell=True, cwd=R, capture_output=True, text=True).stdout.strip() == commit
shots = json.load(open('/tmp/vh/wp_a/shots.json'))['views']; shots.update(json.load(open('/tmp/vh/wp_c/shots.json'))['views']); rshots = json.load(open('/tmp/vh/ir_rough/shots.json'))['views']
S = shots['A']['samples']
def strip(parts, box, k=1, gap=8):
    w, h = int((box[2] - box[0]) * k), int((box[3] - box[1]) * k)
    im = Image.new('RGB', (w * len(parts) + gap * (len(parts) - 1), h), (255, 255, 255))
    for i, p in enumerate(parts): im.paste(p.convert('RGB').crop(box).resize((w, h), L), (i * (w + gap), 0))
    return im
tile = lambda n: Image.open(f'/tmp/vh/pack/{n}.png').crop((0, 0, 1200, 896))
wasA = Image.open('/tmp/vh/before226/jc_A_now.png').crop((1200, 0, 2400, 896)); wasB = Image.open('/tmp/vh/before226/jc_B_now.png').crop((1200, 0, 2400, 896))
nowA, nowB = Image.open('/tmp/vh/wp_a/A.png'), Image.open('/tmp/vh/wp_a/B.png'); rA, rB = Image.open('/tmp/vh/ir_rough/A.png'), Image.open('/tmp/vh/ir_rough/B.png')
run = lambda tool, *a: subprocess.run(['python3', '/tmp/vh/' + tool, *a], capture_output=True, text=True).stdout
film = os.path.getsize(R + '/public/assets/men/vince-head.film.glb'); rough = os.path.getsize(R + '/public/assets/men/vince-head.rough.glb')
olf, ols = json.load(open('/tmp/vh/wp_ol_front.json')), json.load(open('/tmp/vh/wp_ol_side.json'))
W = "the same frame rendered from 226c546a21fa1847e1863a0c510dcf954a1215f3 with 0 changes, 32 samples (cut from that commit's own proof picture in pipeline/look/bench/vince_head_jaw)"
base = {"renderedFrom": {"commit": commit, "changes": ch, "how": f"finish_head.py then export_head.py render, Cycles on CPU, {S} samples"}, "filmBytes": film, "roughBytes": rough,
        "headMirrored": "false (vince.json proofs.headMirrored): in the stills the head is left out of every mirror image, so the wet iris mirrors the small lamp only; a setting of the proof's light, nothing in the eye"}
side_light = {"light": "the built panels: the side setting of the proof lamp (vince.json proofs.lampSide, the lamp at 0.55 of its watts; B415), for pairs against P2 only"}
front_light = {"light": "the front setting of the proof lamp (rule 41bbe44c, lamp 5a4af028)", "lightFront": json.load(open('/tmp/vh/wp_light_front.json'))}
iris = {"irisHow": "mean sRGB read on the front picture. ring: the pixels from 0.6 to 0.9 of the iris's half width about the middle of the iris's box (eye_measure.py's box: largest channel under 105); pupilDisc: inside 0.45. byRadius: the mean of R, G, B in rings a tenth of the half width wide about the iris's true middle (the box's bottom less half its width, as the lid cuts the top), each eye a line, F2's two first. 'sheet' is F2's rest tile, 'this' the picture's right-hand head",
        "irisRing_film": json.loads(run('irisring.py', '/tmp/vh/wp_A_pair.png')), "irisRing_rough": json.loads(run('irisring.py', '/tmp/vh/ir_rough_A_pair.png')),
        "irisRing_film_at_226c546a": json.load(open('/tmp/vh/ir_film.json')), "irisRing_rough_at_226c546a": json.load(open('/tmp/vh/ir_rough.json')),
        "byRadius_film": run('irisprof.py', '/tmp/vh/wp_A_pair.png').splitlines(), "byRadius_rough": run('irisprof.py', '/tmp/vh/ir_rough_A_pair.png').splitlines(),
        "frontNumbers_film": open('/tmp/vh/wp_front.txt').read().splitlines(),
        "frontNumbers_rough": subprocess.run(['bash', '/tmp/vh/em.sh', '/tmp/vh/ir_rough_A_pair.png'], capture_output=True, text=True).stdout.splitlines()}
full = (0, 0, 1200, 896); out = []
def put(n, im, rec):
    im.save(f'{D}/{n}.png'); json.dump({**base, **rec, "picture": n + '.png'}, open(f'{D}/{n}.record.json', 'w'), indent=1); out.append(n)
c8 = commit[:8]
four = "F2 (or P2) left, the film head at 226c546a second, the film head at this commit third, the rough head at this commit right"
put(f'{t}_{c8}_both_eyes_from_the_front_F2_left_226c546a_second_film_head_third_rough_head_right_x3', strip([tile('A'), wasA, nowA, rA], (440, 335, 760, 425), 3),
    {**front_light, "tier": four, "secondPanel": W, "scale": "3 picture pixels for each pixel of the front frame", "boxInTheFrontFrame": [440, 335, 760, 425], **iris, "frame": shots['A'], "frameRough": rshots['A']})
for nm, box in (('his_right_eye', (480, 360, 560, 415)), ('his_left_eye', (646, 357, 726, 412))):
    put(f'{t}_{c8}_{nm}_from_the_front_F2_left_226c546a_second_film_head_third_rough_head_right_x8', strip([tile('A'), wasA, nowA, rA], box, 8),
        {**front_light, "tier": four, "secondPanel": W, "scale": "8 picture pixels for each pixel of the front frame", "boxInTheFrontFrame": list(box), **iris, "frame": shots['A'], "frameRough": rshots['A']})
put(f'{t}_{c8}_eye_from_the_side_P2_left_226c546a_second_film_head_third_rough_head_right_x4', strip([tile('B'), wasB, nowB, rB], (380, 380, 560, 500), 4),
    {**side_light, "tier": four, "secondPanel": W, "scale": "4 picture pixels for each pixel of the side frame", "boxInTheSideFrame": [380, 380, 560, 500], "frame": shots['B'], "frameRough": rshots['B']})
put(f'{t}_{c8}_rest_from_the_front_F2_left_this_commit_right', strip([tile('A'), nowA], full), {**front_light, "tier": "film", "outlineRuleOnThisPicture": olf, **iris, "frame": shots['A']})
put(f'{t}_{c8}_rest_from_the_side_P2_left_this_commit_right', strip([tile('B'), nowB], full), {**side_light, "tier": "film", "outlineRuleOnThisPicture": ols, "frame": shots['B']})
put(f'{t}_{c8}_laugh_from_the_front_F2_left_this_commit_right', strip([tile('C'), Image.open('/tmp/vh/wp_c/C.png')], full), {**front_light, "tier": "film", "frame": shots['C']})
put(f'{t}_{c8}_rest_from_the_front_film_head_left_rough_head_right', strip([nowA, rA], full), {**front_light, "tier": "film left, rough right", "frame": shots['A'], "frameRough": rshots['A']})
for i, n in enumerate(out): Image.open(f'{D}/{n}.png').save(f'/tmp/vh/iq_{i}.png'); print(i, n, os.path.getsize(f'{D}/{n}.png'))
print(iris['irisRing_film']['ringMean'], iris['irisRing_film']['pupilDiscMean'], iris['irisRing_film']['ringThisLessSheet']); print(iris['irisRing_rough']['ringMean'], iris['irisRing_rough']['pupilDiscMean'], iris['irisRing_rough']['ringThisLessSheet'])
print('\n'.join(l for l in iris['frontNumbers_rough'] if not l.startswith(('T ', 'R '))))
print({k: v for k, v in olf.items() if k not in ('sectors', 'rowsTileRightLeftRenderRightLeftMm')}); print({k: v for k, v in ols.items() if k not in ('sectors', 'rowsTileRightLeftRenderRightLeftMm')})
