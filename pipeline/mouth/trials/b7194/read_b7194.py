#!/usr/bin/env python3
"""read_b7194.py: B7194 (3); WORDS_b7194.md pushed first. By file, no start. A COPY of the approved F1 is made under /dev/shm/mi/b7194 and read
there alone (the approved file is opened to copy and to hash, never written). The laugh (upper right face) by f1mouth.py's rules of Dec 7; the
boxes and shares printed each way; a class picture with the boxes under /dev/shm (unpushed). Optional words: RB_SEED=x,y  RB_BOX=x0,y0,x1,y1  RB_CIGAR=x."""
import os, sys, shutil, hashlib, time, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ni
t0 = time.time(); R = '/home/user/workspace/VR-Poker/references/approved'; S = os.path.join(R, 'VR Poker - R4 F1 - 2400x1792.png'); O = '/dev/shm/mi/b7194'; os.makedirs(O, exist_ok=True)
# set right once after out/read_1.out (the house's guard lets no python open a file under references/approved): run_b7194.sh copies both with cp first
C = os.path.join(O, 'F1.png'); want = next(l.split()[0] for l in open(os.path.join(O, 'MANIFEST.sha256')) if 'R4 F1' in l)
got = hashlib.sha256(open(C, 'rb').read()).hexdigest(); print(f"the copy {C}: {os.path.getsize(C)} B, sha256 {got[:16]}; the MANIFEST's {want[:16]}: {'the same' if got == want else 'DIFFERS'}"); assert got == want
im = np.array(Image.open(C).convert('RGB')).astype(float); print(f"the copy is {im.shape[1]} by {im.shape[0]} px")
x0, y0, x1, y1 = [int(v) for v in os.environ.get('RB_BOX', '1640,470,1900,590').split(',')]; sx, sy = [int(v) for v in os.environ.get('RB_SEED', '1760,530').split(',')]; cig = int(os.environ.get('RB_CIGAR', '1850'))
c = im[y0:y1, x0:x1]; Rr, G, B = c[..., 0], c[..., 1], c[..., 2]; lum = 0.2126 * Rr + 0.7152 * G + 0.0722 * B; mx = c.max(2); mn = c.min(2); sat = (mx - mn) / np.maximum(mx, 1)
dark0 = (lum < 60) & (sat > 0.6) & ((G - B) < 0.18 * Rr + 3); dark0[:, cig - x0:] = False
lab, n = ni.label(dark0); seed = lab[sy - y0, sx - x0]; assert seed > 0, f"the seed ({sx}, {sy}) is not dark: lum {lum[sy - y0, sx - x0]:.1f}, sat {sat[sy - y0, sx - x0]:.2f}"; dark = lab == seed
rowy = np.arange(c.shape[0])[:, None]; teeth0 = ((sat < 0.40) & (lum > 80) & (rowy < 545 - y0)) | ((sat < 0.30) & (lum > 110))
tz4 = os.environ.get('RB_RULE') == 'tz4'   # WORDS_b7194_2.md: reader tz4's tooth rule (README, B4002), pieces of 20 px or more
if tz4: teeth0 = (G > 0.78 * Rr) & (B > 0.5 * Rr) & (lum > 70)
lab2, n2 = ni.label(teeth0); near = ni.binary_dilation(dark, iterations=4); keep = [k for k in range(1, n2 + 1) if (near & (lab2 == k)).sum() > 0 and (lab2 == k).sum() < 6000]
if tz4: keep = [k for k in keep if (lab2 == k).sum() >= 20]
print('tooth rule: ' + ('tz4 (G over 0.78 R, B over 0.5 R, Lum over 70; pieces of 20 px or more)' if tz4 else "f1mouth.py's pale rule"))
ys = np.nonzero(dark)[0]; mid = (ys.min() + ys.max()) / 2; up = np.zeros_like(dark); lo = np.zeros_like(dark)
for k in keep:
    m = lab2 == k; (up if np.nonzero(m)[0].mean() < mid else lo)[m] = True
print(f"rules: box x {x0} to {x1 - 1}, y {y0} to {y1 - 1}; seed ({sx}, {sy}); the cigar from x {cig}; dark pieces {n}, pale pieces {n2}, kept {len(keep)}; the dark's middle y {mid + y0:.1f}")
opening = dark | up | lo
def thing(name, m):
    if not m.any(): print(f"{name}: 0 px"); return None
    yy, xx = np.nonzero(m); col = m.sum(0); cols = int((col > 0).sum()); d = dict(px=int(m.sum()), box=(int(xx.min() + x0), int(yy.min() + y0), int(xx.max() + x0), int(yy.max() + y0)), w=int(xx.max() - xx.min() + 1), h=int(yy.max() - yy.min() + 1), cols=cols, great=int(col.max()), greatx=int(col.argmax() + x0), med=float(np.median(col[col > 0])), lum=float(lum[m].mean()))
    print(f"{name}: {d['px']} px; box x {d['box'][0]} to {d['box'][2]}, y {d['box'][1]} to {d['box'][3]} ({d['w']} by {d['h']} px); columns with px {cols}; greatest column {d['great']} px (at x {d['greatx']}); median column {d['med']:.1f} px; mean Lum {d['lum']:.1f}")
    return d
D = {n_: thing(n_, m) for n_, m in (('the opening (dark and both rows)', opening), ('the dark behind', dark), ('the upper row', up), ('the lower row', lo))}
Op, Dk, Up, Lo = D.values()
if Lo and Up:
    print(f"OVER THE OPENING, by boxes: the lower row's height {Lo['h']} of {Op['h']} px = {Lo['h'] / Op['h']:.3f} (beside 0.25); its width {Lo['w']} of {Op['w']} px = {Lo['w'] / Op['w']:.3f} (beside 0.50)")
    print(f"OVER THE OPENING, by columns: the lower row's greatest column {Lo['great']} of the opening's greatest {Op['great']} px = {Lo['great'] / Op['great']:.3f} (beside 0.25); its columns {Lo['cols']} of {Op['cols']} = {Lo['cols'] / Op['cols']:.3f} (beside 0.50); px {Lo['px']} of {Op['px']} = {Lo['px'] / Op['px']:.3f}")
    print(f"THE RECORD'S WAY (over the upper row): greatest column {Lo['great']} of {Up['great']} px = {Lo['great'] / Up['great']:.3f} (bar 0.25 to 0.40); columns {Lo['cols']} of {Up['cols']} = {Lo['cols'] / Up['cols']:.3f} (bar 0.50 to 0.70); median column {Lo['med']:.1f} of {Up['med']:.1f} = {Lo['med'] / Up['med']:.3f}; box height {Lo['h']} of {Up['h']} = {Lo['h'] / Up['h']:.3f}")
v = c.astype(np.uint8); cls = v.copy(); cls[up] = (255, 0, 0); cls[lo] = (0, 255, 0); cls[dark] = (255, 255, 0); k = 5
P = Image.fromarray(np.concatenate([v, cls], 0)).resize((c.shape[1] * k, c.shape[0] * 2 * k), Image.NEAREST); dr = ImageDraw.Draw(P)
for d, colr in ((Op, (255, 255, 255)), (Up, (0, 200, 255)), (Lo, (255, 0, 255))):
    if d:
        for off in (0, c.shape[0] * k): dr.rectangle([(d['box'][0] - x0) * k, (d['box'][1] - y0) * k + off, (d['box'][2] - x0 + 1) * k - 1, (d['box'][3] - y0 + 1) * k - 1 + off], outline=colr, width=2)
P.save(os.path.join(O, os.environ.get('RB_OUT', 'f1_classes.png'))); print(f"class picture {P.size[0]} by {P.size[1]} px (plain over classes, {k} times; boxes: white the opening, blue the upper row, pink the lower row), unpushed; {time.time() - t0:.1f} s")
