#!/usr/bin/env python3
"""ring_and_middle_at_the_copys_size.py: a reader (B3247 (3)). It holds no bar and judges nothing.

The eyes' three rows that asked for a black disc (the pupil under luma 0.006 on the file, the light's reader's step of 8.5 on
the 6 degree closeup, the ring 25 Lum over the pupil at 26.3) are read here on a PICTURE ALONE, so the copy of F3 can be read
by the same reader at the same crop and size as the page's still (the laugh's peak from the seat, 26.3 handed to setCamera,
1600 x 900: one px of the still is one px of the copy; the eyes' crop of the copy is 1577,282 to 2017,462 and of the still
590,307 to 1030,487).

The reader is the light's builder's pipeline/look/read_eye_ring.py (the row B1721's own reader; its sha256 goes into the
file), run once on each eye with a box drawn by hand round that eye's dark disc alone (the lids' dark line left out), given
as --copy-boxes and --still-boxes "left=x0,y0,x1,y1;right=..." (the picture's left and right; ends not counted). From its
answer, each eye: the ring's L and the dark middle's L (CIELAB), the step (ring less middle); the ring's and the dark
middle's Lum (0.299 r + 0.587 g + 0.114 b of the mean colours it gives) and the ring over the middle in Lum; the radius it
found; and, counted here by its own rule (r under 115 and g under 95), the dark px of the box.

    python3 -B ring_and_middle_at_the_copys_size.py --reader /tmp/read_eye_ring.py --copy /tmp/ref/F3.png \
        --copy-boxes "left=..;right=.." --still-boxes "left=..;right=.." [--still TIER:DRAWER=STILL.png ...] \
        [--trial NAME:DRAWER=STILL.png ...] [--dir FOLDER] --out eye_ring_and_middle_at_the_copys_size.json

A --still needs STILL.png.record.json beside it (ring_still.mjs's) and must be of FOLDER's head file of that tier (sha256),
0 files differing from the checkout's commit; it is written under tiers.TIER.DRAWER. A --trial is a still of a file that is
not landed and is written under trials.NAME.DRAWER with the head's sha256 its record names. Tiers and trials that the out
file already holds and that are not read again are kept; the copy is read on every run.
What it cannot say: how the eye looks; which px are the lid's and which the ball's; anything outside the boxes.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image

sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]

def boxes(s):
    return {n: [int(v) for v in b.split(',')] for n, b in (part.split('=') for part in s.split(';'))}

def read(reader, png, bxs):
    im = np.asarray(Image.open(png).convert('RGB')).astype(float); out = {}
    for name, (x0, y0, x1, y1) in bxs.items():
        r = json.loads(subprocess.run([sys.executable, reader, png, str(y0), str(y1), str(x0), str(x1), name, '--json'], capture_output=True, text=True, check=True).stdout)
        b = im[y0:y1, x0:x1]; ringLum = lum(r['ring_rgb']); midLum = lum(r['pupil_rgb'])
        out[name] = dict(box=[x0, y0, x1, y1], ringL=r['ring_lab'][0], darkMiddleL=r['pupil_L'], stepL=r['dL_ring_minus_pupil'], ringLum=round(ringLum, 1), darkMiddleLum=round(midLum, 1),
                         ringOverDarkMiddleLum=round(ringLum - midLum, 1), ringRgb=r['ring_rgb'], darkMiddleRgb=r['pupil_rgb'], radiusPx=r['radius_px'], ringPx=r['ring_px'], darkMiddlePx=r['pupil_px'],
                         darkPxOfTheBox=int(((b[..., 0] < 115) & (b[..., 1] < 95)).sum()))
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--reader', required=True); ap.add_argument('--copy', required=True); ap.add_argument('--copy-boxes', required=True); ap.add_argument('--still-boxes', required=True)
    ap.add_argument('--still', action='append', default=[]); ap.add_argument('--trial', action='append', default=[]); ap.add_argument('--dir', default=os.path.dirname(os.path.abspath(__file__))); ap.add_argument('--out', required=True); a = ap.parse_args()
    cb, sb = boxes(a.copy_boxes), boxes(a.still_boxes)
    out = dict(tool='pipeline/heads/donnie/tripo/ring_and_middle_at_the_copys_size.py', bar=None,
               reader=dict(path='pipeline/look/read_eye_ring.py', of='origin/agent/b1515-hair-and-sal ff7d6d88ad1f72167afc6246d93afe8d8af14668', sha256=sha(a.reader), asked='y0 y1 x0 x1 --json, once an eye'),
               what="each eye's ring and dark middle by the light's reader inside a box drawn by hand round that eye's dark disc, on the copy of F3 and on the page's still of the laugh's peak from the seat (26.3 handed to setCamera, 1600 x 900, the look held on the player): the same crop and size",
               copyOfF3=dict(picture=dict(file=os.path.basename(a.copy), sha256=sha(a.copy)), eyes=read(a.reader, a.copy, cb)), stillBoxes=sb, tiers={}, trials={})
    if os.path.exists(a.out):
        old = json.load(open(a.out))
        if old.get('reader', {}).get('sha256') == out['reader']['sha256'] and old.get('stillBoxes') == sb and old.get('copyOfF3', {}).get('eyes') == out['copyOfF3']['eyes']:
            out['tiers'] = old.get('tiers', {}); out['trials'] = old.get('trials', {})
    for kind, specs in (('tiers', a.still), ('trials', a.trial)):
        for spec in specs:
            key, png = spec.split('=', 1); name, drawer = key.split(':'); rec = json.load(open(png + '.record.json'))
            assert rec['pngSha256'] == sha(png) and rec['drawerAsked'] == drawer and rec['camera']['fovDeg'] == 26.3 and rec['px'] == [1600, 900] and rec['checkout']['filesThatDifferFromTheCommit'] == 0, 'not such a still: ' + png
            if kind == 'tiers':
                assert rec['tier'] == name and rec['head']['sha256'] == sha(os.path.join(a.dir, 'donnie-head.%s.glb' % name)), 'the still is not of this folder\'s %s head file' % name
            e = out[kind].setdefault(name, {}); e['headSha256'] = rec['head']['sha256']; e['tier'] = rec['tier']
            e[drawer] = dict(still=dict(file=os.path.basename(png), sha256=rec['pngSha256']), checkout=rec['checkout']['commit'], filesThatDifferFromTheCommit=0, lookJsonSha256=rec['lookJsonSha256'], camera=rec['camera'], px=rec['px'], state=rec['state'], face=rec['face'], eyes=read(a.reader, png, sb))
            print(kind, name, drawer, json.dumps({k: [v['darkMiddleLum'], v['ringOverDarkMiddleLum'], v['stepL'], v['darkPxOfTheBox']] for k, v in e[drawer]['eyes'].items()}))
    print('copy', json.dumps({k: [v['darkMiddleLum'], v['ringOverDarkMiddleLum'], v['stepL'], v['darkPxOfTheBox']] for k, v in out['copyOfF3']['eyes'].items()}), '(dark middle Lum, ring over it Lum, step L, dark px)')
    json.dump(out, open(a.out, 'w'), indent=1)

if __name__ == '__main__':
    main()
