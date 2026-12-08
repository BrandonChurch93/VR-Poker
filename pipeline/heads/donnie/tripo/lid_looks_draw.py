"""A plain drawing of what lid_looks.py counts as discThroughTheSkin: one ball of one head file straight from the front, at the looks named.

Not a picture of the page: no light, no camera of the page. Flat tones only: skin by its depth, the ball's white pale, the ball's disc (the
places that stand more than 0.3 mm in front of a plain ball of the white's own radius) dark, and in red the places where the ball shows
although that plain ball would be hidden by the skin there (the skin 0.1 mm or more in front of it): the proud disc through the lid's skin.
One cell a look, left to right in the order given, a black bar between. It prints each cell's count.

  python3 lid_looks_draw.py --glb donnie-head.rough.glb --ball R --looks "0,0;4.45,0;17.97,2.96:eyeLookInRight=0.5989,eyeLookDownRight=0.114,eyeBlinkRight=0.0101" --out X.png
  a look is yaw,pitch in degrees (yaw + to his left, pitch + down, as src/faces/head.ts) and after a colon the shapes laid on the lids.
"""
import argparse, sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, eye_rows as er
from lid_clear import raster
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--ball', default='R'); ap.add_argument('--looks', required=True); ap.add_argument('--out', required=True); ap.add_argument('--step-mm', type=float, default=0.1); ap.add_argument('--times', type=int, default=2)
a = ap.parse_args(); step = a.step_mm / 1000
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); M = er.load(a.glb); head = M['head']; I = head['I']
part = np.asarray(m['part']).reshape(-1).round().astype(int); skin = I[(part[I] == 0).all(1)]
c = [np.array(n.get('translation') or [0, 0, 0], float) for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'eyeball_' + a.ball][0]
def turn(yaw, pitch):
    y, p = np.radians(yaw), np.radians(pitch); Ry = np.array([[np.cos(y), 0, np.sin(y)], [0, 1, 0], [-np.sin(y), 0, np.cos(y)]]); Rx = np.array([[1, 0, 0], [0, np.cos(p), -np.sin(p)], [0, np.sin(p), np.cos(p)]]); return Ry @ Rx
ims = []; said = []
for look in a.looks.split(';'):
    ang, _, sh = look.partition(':'); yw, pt = [float(v) for v in ang.split(',')]; w = {k: float(v) for k, v in (s.split('=') for s in sh.split(',') if s)}
    e = er.eye(M, a.ball, step, whole=True); x0, x1, y0, y1 = e['box']; ball = M['eyeball_' + a.ball]; rw = np.linalg.norm(ball['P'] - c, axis=1).min()
    Pb = c + (ball['P'] - c) @ turn(yw, pt).T; ze = er.zbuffer(Pb, ball['I'], x0, x1, y0, y1, step); zh, tid = raster(er.posed(head, w), skin, x0, x1, y0, y1, step); vis = (ze > -1e8) & (ze >= zh - 1e-4); ny, nx = vis.shape
    X, Y = np.meshgrid(x0 + (np.arange(nx) + 0.5) * step, y0 + (np.arange(ny) + 0.5) * step); r2 = rw ** 2 - (X - c[0]) ** 2 - (Y - c[1]) ** 2; zs = np.where(r2 > 0, c[2] + np.sqrt(np.maximum(r2, 0)), -1e9)
    thr = vis & (tid >= 0) & (zs < zh - 1e-4) & (zs > -1e8); on = tid >= 0
    d = np.clip((zh - zh[on].min()) / (zh[on].max() - zh[on].min() + 1e-9), 0, 1); im = np.zeros((ny, nx, 3), np.uint8); im[:] = (150, 110, 100); im[on] = np.stack([120 + 100 * d, 90 + 80 * d, 80 + 70 * d], -1)[on].astype(np.uint8)
    disc = (ze - zs) > 0.0003; im[vis & ~disc] = (235, 235, 235); im[vis & disc] = (60, 40, 40); im[thr] = (255, 0, 0)
    ims.append(Image.fromarray(im[::-1]).resize((nx * a.times, ny * a.times), Image.NEAREST)); said.append(dict(yaw=yw, pitch=pt, shapes=w, discThroughTheSkinMm2=round(int(thr.sum()) * a.step_mm ** 2, 2)))
s = Image.new('RGB', (sum(i.size[0] for i in ims) + 10 * (len(ims) - 1), ims[0].size[1]), (0, 0, 0)); x = 0
for i in ims: s.paste(i, (x, 0)); x += i.size[0] + 10
s.save(a.out); print(json.dumps(dict(out=a.out, size=s.size, cells=said)))
