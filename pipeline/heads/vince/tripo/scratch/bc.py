# bc.py <full commit> <HHMMutc>: compose the brows' proofs and write their records (clean tree, proofs in /tmp/vh/wp_a, wp_c, bp_rough, bp_f)
import json, sys, os, subprocess
from PIL import Image
commit, t = sys.argv[1], sys.argv[2]
R = '/home/user/workspace/VR-Poker'; D = R + '/pipeline/look/bench/vince_head_brows'; L = Image.LANCZOS
sh = lambda c: subprocess.run(c, shell=True, cwd=R, capture_output=True, text=True).stdout
ch = int(sh('git status --porcelain --untracked-files=no | wc -l'))
assert ch == 0 and sh('git rev-parse HEAD').strip() == commit
shots = json.load(open('/tmp/vh/wp_a/shots.json'))['views']; shots.update(json.load(open('/tmp/vh/wp_c/shots.json'))['views']); shots.update(json.load(open('/tmp/vh/bp_f/shots.json'))['views'])
rshots = json.load(open('/tmp/vh/bp_rough/shots.json'))['views']
S = shots['A']['samples']
def strip(parts, box, k=1, gap=8):
    w, h = int((box[2] - box[0]) * k), int((box[3] - box[1]) * k)
    im = Image.new('RGB', (w * len(parts) + gap * (len(parts) - 1), h), (255, 255, 255))
    for i, p in enumerate(parts): im.paste(p.convert('RGB').crop(box).resize((w, h), L), (i * (w + gap), 0))
    return im
def stack(parts, box, k=1, gap=8):
    w, h = int((box[2] - box[0]) * k), int((box[3] - box[1]) * k)
    im = Image.new('RGB', (w, h * len(parts) + gap * (len(parts) - 1)), (255, 255, 255))
    for i, p in enumerate(parts): im.paste(p.convert('RGB').crop(box).resize((w, h), L), (0, i * (h + gap)))
    return im
tile = lambda n: Image.open(f'/tmp/vh/pack/{n}.png').crop((0, 0, 1200, 896))
wasA, wasB = Image.open('/tmp/vh/before92/A.png'), Image.open('/tmp/vh/before92/B.png')
nowA, nowB, nowC, nowF = Image.open('/tmp/vh/wp_a/A.png'), Image.open('/tmp/vh/wp_a/B.png'), Image.open('/tmp/vh/wp_c/C.png'), Image.open('/tmp/vh/bp_f/F.png')
rA, rB = Image.open('/tmp/vh/bp_rough/A.png'), Image.open('/tmp/vh/bp_rough/B.png')
def pair(a, b, out):
    c = Image.new('RGB', (2400, 896)); c.paste(a.convert('RGB'), (0, 0)); c.paste(b.convert('RGB'), (1200, 0)); c.save(out); return out
bm = lambda v, p: json.loads(subprocess.run(['python3', R + '/pipeline/heads/vince/brow_measure.py', v, p], capture_output=True, text=True, cwd=R).stdout)
brows = {"how": "pipeline/heads/vince/brow_measure.py on the pair (sheet left, head right): the brow's mask in each half, its edges column by column in mm (front: x his left, z over the eye line; side: y behind the eye's middle, minus is forward), 'this less sheet' at five stations spread over the SHEET brow's length (front: from the picture's left to its right; side: from the nose end back). From the side the camera stands on his left, so the brow is his left one",
         "front_film": bm('front', pair(tile('A'), nowA, '/tmp/vh/bp_A_pair.png')), "front_rough": bm('front', pair(tile('A'), rA, '/tmp/vh/bp_rA_pair.png')),
         "side_film": bm('side', pair(tile('B'), nowB, '/tmp/vh/bp_B_pair.png')), "side_rough": bm('side', pair(tile('B'), rB, '/tmp/vh/bp_rB_pair.png')),
         "front_film_at_92acba50": bm('front', pair(tile('A'), wasA, '/tmp/vh/bp_wA_pair.png')), "side_film_at_92acba50": bm('side', pair(tile('B'), wasB, '/tmp/vh/bp_wB_pair.png')),
         "inThePoints": {k: {a: b for a, b in v.items()} for k, v in json.load(open(R + '/out/work/vince_head/geometry.json'))['record']['brows'].items()},
         "browSetBack": json.load(open(R + '/out/work/vince_head/geometry.json'))['record'].get('browSetBack')}
film = os.path.getsize(R + '/public/assets/men/vince-head.film.glb'); rough = os.path.getsize(R + '/public/assets/men/vince-head.rough.glb')
olf, ols = json.load(open('/tmp/vh/wp_ol_front.json')), json.load(open('/tmp/vh/wp_ol_side.json'))
W = "the same frame rendered from 92acba50 (the commit before the brows' work began), 32 samples, 0 changes against that commit's head files and scripts; its own stills are 1026utc_92acba50_* in this folder"
P = json.load(open(R + '/pipeline/heads/vince/vince.json'))['proofs']
base = {"renderedFrom": {"commit": commit, "changes": ch, "how": f"finish_head.py then export_head.py render, Cycles on CPU, {S} samples"}, "filmBytes": film, "roughBytes": rough,
        "headMirrored": "false (vince.json proofs.headMirrored): in the stills the head is left out of every mirror image; a setting of the proof's light, nothing in the eye"}
if P.get('bodyMirrored', True) is False:
    base["bodyMirrored"] = "false (vince.json proofs.bodyMirrored, lead's B580 (2)): in the stills the body is left out of every mirror image; a setting of the proof's light, nothing in the eye and not a mend of it"
side_light = {"light": "the built panels: the side setting of the proof lamp (vince.json proofs.lampSide, the lamp at 0.55 of its watts; B415), for pairs against P2 only"}
front_light = {"light": "the front setting of the proof lamp (rule 41bbe44c, lamp 5a4af028)", "lightFront": json.load(open('/tmp/vh/wp_light_front.json'))}
full = (0, 0, 1200, 896); out = []
def put(n, im, rec):
    im.save(f'{D}/{n}.png'); json.dump({**base, **rec, "picture": n + '.png'}, open(f'{D}/{n}.record.json', 'w'), indent=1); out.append(n)
c8 = commit[:8]
four = "top to bottom: F2 (or P2), the film head at 92acba50, the film head at this commit, the rough head at this commit"
fb = (400, 250, 800, 400); sb = (330, 270, 640, 440)
put(f'{t}_{c8}_brows_from_the_front_F2_top_92acba50_second_film_head_third_rough_head_bottom_x3', stack([tile('A'), wasA, nowA, rA], fb, 3),
    {**front_light, "tier": four, "secondPanel": W, "scale": "3 picture pixels for each pixel of the front frame", "boxInTheFrontFrame": list(fb), "brows": brows, "frame": shots['A'], "frameRough": rshots['A']})
put(f'{t}_{c8}_brow_from_the_side_P2_left_92acba50_second_film_head_third_rough_head_right_x3', strip([tile('B'), wasB, nowB, rB], sb, 3),
    {**side_light, "tier": "left to right: P2, the film head at 92acba50, the film head at this commit, the rough head at this commit", "secondPanel": W, "scale": "3 picture pixels for each pixel of the side frame", "boxInTheSideFrame": list(sb), "brows": brows, "frame": shots['B'], "frameRough": rshots['B']})
put(f'{t}_{c8}_brows_from_the_front_F2_top_film_head_bottom_x2', stack([tile('A'), nowA], (360, 220, 840, 440), 2),
    {**front_light, "tier": "film", "scale": "2 picture pixels for each pixel of the front frame", "boxInTheFrontFrame": [360, 220, 840, 440], "brows": brows, "frame": shots['A']})
put(f'{t}_{c8}_brows_from_the_front_F2_top_rough_head_bottom_x2', stack([tile('A'), rA], (360, 220, 840, 440), 2),
    {**front_light, "tier": "rough", "scale": "2 picture pixels for each pixel of the front frame", "boxInTheFrontFrame": [360, 220, 840, 440], "brows": brows, "frame": rshots['A']})
put(f'{t}_{c8}_rest_from_the_front_F2_left_this_commit_right', strip([tile('A'), nowA], full), {**front_light, "tier": "film", "outlineRuleOnThisPicture": olf, "frame": shots['A']})
put(f'{t}_{c8}_rest_from_the_side_P2_left_this_commit_right', strip([tile('B'), nowB], full), {**side_light, "tier": "film", "outlineRuleOnThisPicture": ols, "frame": shots['B']})
put(f'{t}_{c8}_laugh_from_the_front_F2_left_this_commit_right', strip([tile('C'), nowC], full), {**front_light, "tier": "film", "frame": shots['C']})
put(f'{t}_{c8}_three_quarters_sheet_left_this_commit_right', strip([tile('F'), nowF], full), {**front_light, "tier": "film", "frame": shots['F']})
put(f'{t}_{c8}_rest_from_the_front_film_head_left_rough_head_right', strip([nowA, rA], full), {**front_light, "tier": "film left, rough right", "frame": shots['A'], "frameRough": rshots['A']})
for i, n in enumerate(out): Image.open(f'{D}/{n}.png').save(f'/tmp/vh/bq_{i}.png'); print(i, n, os.path.getsize(f'{D}/{n}.png'))
json.dump(brows, open('/tmp/vh/bp_brows.json', 'w'), indent=1)
for k in ('front_film', 'front_rough', 'side_film', 'side_rough', 'front_film_at_92acba50', 'side_film_at_92acba50'):
    for s_, x in brows[k].items(): print(k, s_, 'ends', x['sheet']['endsAtMm'], x['this']['endsAtMm'], 'peak', x['sheet']['peakAtMm'], x['sheet']['peakHighMm'], x['this']['peakAtMm'], x['this']['peakHighMm'], '\n   upper', x['upperEdge_thisLessSheet_mm'], 'lower', x['lowerEdge_thisLessSheet_mm'], 'thick', x['sheet']['thickMeanMm'], x['this']['thickMeanMm'], x['sheet']['meanSrgb'], x['this']['meanSrgb'])
print({k: v for k, v in olf.items() if k not in ('sectors', 'rowsTileRightLeftRenderRightLeftMm')}); print({k: v for k, v in ols.items() if k not in ('sectors', 'rowsTileRightLeftRenderRightLeftMm')})
