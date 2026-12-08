#!/usr/bin/env python3
# Donnie second builder. What a trial of lip_middle_with_smile.py (--smile A --down D) asks of the upper lip's middle in Donnie's
# face files as they stand in public/faces: at every frame of every file whose man is Donnie, A * smile - D * mouthLowerDown in mm
# (smile and mouthLowerDown each the mean of Left and Right; a key the file does not carry reads 0). It reads the files' curves
# alone: no head file, no drawing. It judges nothing.
#   python3 -B second_builder/lip_lift_in_face_files.py --kind x1=6.9,0 --kind x2=8,8 --says "..." --out F.json
# --faces FOLDER --faces-of "...": another checkout's public/faces (a copy outside the tree), with a line that says whose it is.
import argparse, base64, glob, json, os, subprocess, sys
ap = argparse.ArgumentParser(); ap.add_argument('--kind', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True)
ap.add_argument('--faces', default=''); ap.add_argument('--faces-of', default=''); a = ap.parse_args()
if a.faces and not a.faces_of: sys.exit('--faces asks --faces-of: a line that says which checkout the folder is of')
here = os.path.dirname(os.path.abspath(__file__)); root = subprocess.run(['git', '-C', here, 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip()
faces = a.faces or os.path.join(root, 'public', 'faces')
def curve(c, k, n):
    v = c.get(k, 0)
    return [v / 255] * n if isinstance(v, (int, float)) else [x / 255 for x in base64.b64decode(v)]
files = []; keys = set(); without = 0
for f in sorted(glob.glob(os.path.join(faces, '*.json'))):
    d = json.load(open(f))
    if d.get('man') != 'Donnie': continue
    if 'curves' not in d: without += 1; continue
    c = d['curves']; n = d['frames']; keys |= set(c)
    s = [(x + y) / 2 for x, y in zip(curve(c, 'mouthSmileLeft', n), curve(c, 'mouthSmileRight', n))]
    l = [(x + y) / 2 for x, y in zip(curve(c, 'mouthLowerDownLeft', n), curve(c, 'mouthLowerDownRight', n))]
    j = curve(c, 'jawOpen', n); m = min(len(s), len(l), len(j)); files.append((d['id'], s[:m], l[:m], j[:m]))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/lip_lift_in_face_files.py', says=a.says, facesFolder=a.faces or 'public/faces', facesOf=a.faces_of or 'this checkout', donnieFiles=len(files), donnieFilesWithoutCurves=without,
           keysInDonnieFiles=sorted(keys), filesCarrying=dict((k, sum(1 for f in sorted(glob.glob(os.path.join(faces, '*.json'))) if json.load(open(f)).get('man') == 'Donnie' and k in json.load(open(f)).get('curves', {}))) for k in ('mouthLowerDownLeft', 'mouthLowerDownRight', 'mouthUpperUpLeft', 'mouthUpperUpRight', 'mouthSmileLeft', 'jawOpen')),
           filesWithSmileOver0_3=sum(1 for _, s, _, _ in files if max(s) > 0.3), checkout=dict(commit=subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), changes=len(subprocess.run(['git', '-C', root, 'status', '--short'], capture_output=True, text=True).stdout.splitlines())), kinds={})
for k in a.kind:
    name, v = k.split('='); A, D = (float(x) for x in v.split(','))
    most = None; over1 = 0; over3 = 0; under = 0
    for fid, s, l, j in files:
        r = [A * s[i] - D * l[i] for i in range(len(s))]; top = max(range(len(r)), key=lambda i: r[i])
        over1 += max(r) > 1; over3 += max(r) > 3; under += min(r) < -1
        if most is None or r[top] > most['mm'] + 1e-9: most = dict(mm=r[top], file=fid, frame=top, smile=round(s[top], 3), mouthLowerDown=round(l[top], 3), jawOpen=round(j[top], 3))
    most['mm'] = round(most['mm'], 2); out['kinds'][name] = dict(smileMm=A, downMm=D, filesLiftedOver1Mm=int(over1), filesLiftedOver3Mm=int(over3), filesLoweredOver1Mm=int(under), most=most)
    print(f"{name} smile {A} down {D}: files lifted over 1 mm {over1}, over 3 mm {over3}, lowered over 1 mm {under}; most {most['mm']} mm at {most['file']} frame {most['frame']}")
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False); open(a.out, 'a').write('\n')
print(f"Donnie files {len(files)}; with a smile over 0.3: {out['filesWithSmileOver0_3']}; carrying mouthLowerDown: {out['filesCarrying']['mouthLowerDownLeft']}")
