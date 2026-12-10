#!/usr/bin/env python3
"""SCRATCH t2_tone.py <tool dir> <film glb> <k> [<k> ...]: line 7 of my list, film row 7 of the page (his upper teeth as lit 170 over his
lower lip's top band 160.7: 1.058 against the copy's 0.986 within 0.05, so 166.5 or under with the band as it reads). By files alone:
no build, no draw; nothing is written. The way forecast: the fit's knob teethLightAfterLift (it stands in fit_mouth.py; Donnie's fit does
not name it), film alone, the upper row alone: the row's point colours times k, laid here in memory on the file's own COLOR_0.
 (1) the tone row's number by paint_tone.py's own rule (the row's front: |x| < 20 mm, the front 6 mm in z; the median of the paint as a
     picture holds it) over the chin's 232.5 that the base's kept print names (tone.bcb.out); the tone row's floor is 0.96;
 (2) a RECKONING of the page's row 7, not a draw: the mean 170 taken back through the picture's curve, times k, and forward again;
     it holds only if the page lays no other curve between the paint and the still, which this tool does not read."""
import io, sys
import numpy as np
from PIL import Image
sys.path.insert(0, sys.argv[1]); import glbio
W = np.array([0.2126, 0.7152, 0.0722]); CHIN = 232.5; LIT = 170.0; BAND = 160.7; COPY = 0.986
def fwd(c): c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
def back(s): return np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
g, b = glbio.load(sys.argv[2]); T = glbio.read_draw(g, b, 'teeth_upper'); A = T['attrs']; tm = g['materials'][T['prim']['material']]['pbrMetallicRoughness']
tl = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, g['textures'][tm['baseColorTexture']['index']]['source']))).convert('RGB')).astype(float) / 255
tlin = back(tl); th, tw = tlin.shape[:2]; uv = A['TEXCOORD_0']
tex = tlin[np.clip((uv[:, 1] * th).astype(int), 0, th - 1), np.clip((uv[:, 0] * tw).astype(int), 0, tw - 1)] * np.array((tm.get('baseColorFactor') or [1, 1, 1, 1])[:3], float)
C = A['COLOR_0'][:, :3].astype(float); P = A['POSITION']; sel = (np.abs(P[:, 0]) < 0.02) & (P[:, 2] > P[:, 2].max() - 0.006)
print('teeth_upper: points %d, front points read %d; COLOR_0 kind %s, least %.4f, most %.4f' % (len(P), int(sel.sum()), A['COLOR_0'].dtype, C.min(), C.max()))
for ks in ['1.0'] + sys.argv[3:]:
    k = float(ks); tp = tex * C * k; pl = float(np.median(fwd(tp[sel]) @ W)) * 255; lin = float(np.median(tp[sel] @ W))
    lit = float(fwd(back(np.array(LIT / 255)) * k)) * 255
    print('k %.3f: (1) paint %.4f, picture lum %.1f, over the chin\'s %.1f: %.3f (floor 0.96: %s); (2) reckoned row 7: the row as lit %.1f over the band\'s %.1f: %.3f, from the copy\'s %.3f by %.3f (bar 0.05: %s)' % (k, lin, pl, CHIN, pl / CHIN, 'over' if round(pl / CHIN, 3) >= 0.96 else 'UNDER', lit, BAND, lit / BAND, COPY, abs(lit / BAND - COPY), 'within' if abs(lit / BAND - COPY) <= 0.05 else 'OUTSIDE'))
