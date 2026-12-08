"""seat_pair.py: two page stills side by side (film left, rough right), no words in the picture, and the record beside it.

    python3 seat_pair.py --film film.png --rough rough.png --out NAME.png --shapes '{}' --facts facts.json [--sides 'left name,right name' --heads left.glb,right.glb]

The record names the commit the head files were built at (git rev-parse HEAD, with the count of changed tracked files), the
head files' sha256, the page's camera and light as said in --facts, and the shapes set.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser()
for k in ('film', 'rough', 'out', 'facts'): ap.add_argument('--' + k, required=True)
ap.add_argument('--shapes', default='{}'); ap.add_argument('--gap', type=int, default=16)
ap.add_argument('--sides', default=''); ap.add_argument('--heads', default='')   # e.g. --sides 'rough before,rough after' --heads /tmp/old.glb,donnie-head.rough.glb: what the left and the right still are, and the head file each drew
a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__))
L = Image.open(a.film).convert('RGB'); R = Image.open(a.rough).convert('RGB')
im = Image.new('RGB', (L.width + a.gap + R.width, max(L.height, R.height)), (128, 128, 128)); im.paste(L, (0, 0)); im.paste(R, (L.width + a.gap, 0)); im.save(a.out)
git = lambda *c: subprocess.check_output(('git', '-C', here) + c).decode().strip()
changes = len([l for l in git('status', '--porcelain', '--untracked-files=no').splitlines() if l.strip()])
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rec = dict(file=os.path.basename(a.out), layout='film left, rough right, %d grey pixels between; each the whole frame, %d px a side' % (a.gap, L.width),
           commit=git('rev-parse', 'HEAD') + ('' if not changes else '+%dchanges' % changes), changes=changes,
           headFilesSha256={'film: pipeline/heads/donnie/tripo/donnie-head.film.glb': sha(os.path.join(here, 'donnie-head.film.glb')),
                            'rough: pipeline/heads/donnie/tripo/donnie-head.rough.glb': sha(os.path.join(here, 'donnie-head.rough.glb'))},
           shapes=json.loads(a.shapes))
if a.sides:
    ls, rs = a.sides.split(','); hl, hr = a.heads.split(',')
    rec['layout'] = '%s left, %s right, %d grey pixels between; each the whole frame, %d px a side' % (ls, rs, a.gap, L.width)
    rec['headFilesSha256'] = {ls + ': ' + os.path.basename(hl): sha(hl), rs + ': ' + os.path.basename(hr): sha(hr)}
rec.update(json.load(open(a.facts)))
json.dump(rec, open(os.path.splitext(a.out)[0] + '.record.json', 'w'), indent=1)
print(json.dumps(dict(out=a.out, commit=rec['commit'], px=list(im.size))))
