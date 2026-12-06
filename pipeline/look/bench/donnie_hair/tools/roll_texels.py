"""The picture's texels to the mm ALONG and ACROSS the strands in the roll, in Brandon's file and in a rough head file, and the px a texel from the seat (B1840 (2) (a), (c)).

  python3 -B roll_texels.py --head rough.glb --his his.inframe.glb --still rough_still.png --hisStill his_still.png --box x0,y0,x1,y1 --json out.json

Both files stand in the head file's frame; the still's .record.json (tools/game_three_views.mjs) gives the camera and how the head stood (as tools/still_rows.py: no roll about
the forward, scale 1). THE STRANDS' DIRECTION ON THE STILL: from Brandon's still alone, in --box, the direction along which the lum changes least (the structure tensor of the
lum's slopes, summed over the box); given in degrees from the still's x toward its y (down), with how strongly it stands (1 = all slopes one way, 0 = none).
A ROW (three-point piece) counts when it faces the camera and is seen in --box: for the rough file by the nearest row of each px (tools/still_rows.py's way); for Brandon's
file (rows smaller than a px) by its middle falling on a px of the box no farther than 3 mm behind the nearest row's middle on that px.
For each such row: A = px to the mm on the row (2 by 2, from its three points in the still), J = texels to the mm on it (TEXCOORD_0 times the picture's side). The strands'
direction on the row is s = A^-1 (cos, sin) made unit, across is c at right angles in the row's plane. Texels a mm along = |J s|, across = |J c|; px a texel along
= |A s| / |J s|, across = |A c| / |J c|. Also the row's least and most texels a mm (any direction). Each is given as the middle value over the rows, every row weighted by the
px it covers in the box (rough) or by its area in the still (his). Pictures: the colour and the normal picture of each file, with their sides (one TEXCOORD_0 serves both).
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g

def cam(rec):
    c = rec.get('cameraOfThisStill') or {}; k = rec['camera']; return np.array(k['placeM'], float), np.array(c.get('aim', k.get('aimM')), float), float(c.get('fov', k.get('fovDeg'))), rec['format'][0], rec['format'][1]

def stand(P, rec):
    f = np.array(rec['asDrawn']['headsForwardInTheRoom'], float); f /= np.linalg.norm(f); c = np.array(rec['asDrawn']['centreInTheRoomM']); c0 = np.array(rec['centreInTheHeadFileM'])
    x = np.cross([0, 1, 0], f); x /= np.linalg.norm(x); y = np.cross(f, x); R = np.stack([x, y, f], 1); Pw = (P.astype(float) - c0) @ R.T + c; place, aim, fov, W, H = cam(rec)
    z = place - aim; z /= np.linalg.norm(z); cx = np.cross([0, 1, 0], z); cx /= np.linalg.norm(cx); cy = np.cross(z, cx); v = Pw - place; zc = -(v @ z); fl = (H / 2) / np.tan(np.radians(fov) / 2)
    return np.stack([W / 2 + fl * (v @ cx) / zc, H / 2 - fl * (v @ cy) / zc, zc], 1)

def wmid(v, w):
    o = np.argsort(v); cw = np.cumsum(w[o]); return float(v[o][np.searchsorted(cw, cw[-1] / 2)])

def rows_numbers(Pmm, S, T, UV, side, e):
    p0, p1, p2 = Pmm[T[:, 0]], Pmm[T[:, 1]], Pmm[T[:, 2]]; e1 = p1 - p0; e2 = p2 - p0; n = np.cross(e1, e2); x = e1 / np.maximum(np.linalg.norm(e1, axis=1), 1e-12)[:, None]; nn = n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; y = np.cross(nn, x)
    Q = np.stack([np.stack([(e1 * x).sum(1), (e2 * x).sum(1)], 1), np.stack([(e1 * y).sum(1), (e2 * y).sum(1)], 1)], 1); Qi = np.linalg.inv(Q)
    u = UV[T] * side; Dt = np.stack([u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]], 2); Jt = Dt @ Qi; s2 = S[T][:, :, :2]; Ds = np.stack([s2[:, 1] - s2[:, 0], s2[:, 2] - s2[:, 0]], 2); A = Ds @ Qi
    s = np.linalg.solve(A, np.broadcast_to(e, (len(T), 2))[..., None])[..., 0]; s /= np.maximum(np.linalg.norm(s, axis=1), 1e-12)[:, None]; c = np.stack([-s[:, 1], s[:, 0]], 1)
    al = np.linalg.norm((Jt @ s[..., None])[..., 0], axis=1); ac = np.linalg.norm((Jt @ c[..., None])[..., 0], axis=1); pa = np.linalg.norm((A @ s[..., None])[..., 0], axis=1); pc = np.linalg.norm((A @ c[..., None])[..., 0], axis=1)
    sv = np.linalg.svd(Jt, compute_uv=False); return al, ac, pa / np.maximum(al, 1e-12), pc / np.maximum(ac, 1e-12), sv[:, 1], sv[:, 0], pa, pc

def say(al, ac, xa, xc, least, most, pa, pc, w, sides):
    o = {'rows': int(len(w)), 'pxOrAreaWeighed': round(float(w.sum()), 1), 'pxAMmAlong_across_middle': [round(wmid(pa, w), 3), round(wmid(pc, w), 3)], 'pictures': {}}
    for name, side in sides.items():
        k = side / sides['colour']
        o['pictures'][name] = {'side': side, 'texelsAMm_along_across_middle': [round(wmid(al, w) * k, 3), round(wmid(ac, w) * k, 3)], 'texelsAMm_least_most_middle': [round(wmid(least, w) * k, 3), round(wmid(most, w) * k, 3)],
                               'pxATexel_along_across_middle': [round(wmid(xa, w) / k, 2), round(wmid(xc, w) / k, 2)]}
    return o

def sides_of(J, B, mat):
    def sz(ti):
        v = J['bufferViews'][J['images'][J['textures'][ti]['source']]['bufferView']]; o = v.get('byteOffset', 0); return Image.open(io.BytesIO(bytes(B[o:o + v['byteLength']]))).size[0]
    return {'colour': sz(mat['pbrMetallicRoughness']['baseColorTexture']['index']), 'normal': sz(mat['normalTexture']['index'])}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--his', required=True); ap.add_argument('--still', required=True); ap.add_argument('--hisStill', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json'); ap.add_argument('--behindMm', type=float, default=3.0)
    a = ap.parse_args(); x0, y0, x1, y1 = box = [int(v) for v in a.box.split(',')]; rec = json.load(open(a.still + '.record.json'))
    lum = (np.asarray(Image.open(a.hisStill).convert('RGB')).astype(float) @ [0.2126, 0.7152, 0.0722])[y0:y1, x0:x1]; gy = nd.sobel(lum, 0); gx = nd.sobel(lum, 1); jxx, jyy, jxy = (gx * gx).sum(), (gy * gy).sum(), (gx * gy).sum()
    th = 0.5 * np.arctan2(2 * jxy, jxx - jyy) + np.pi / 2; e = np.array([np.cos(th), np.sin(th)]); coh = float(np.sqrt((jxx - jyy) ** 2 + 4 * jxy ** 2) / (jxx + jyy))
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/roll_texels.py', 'box_x0_y0_x1_y1': box, 'still': os.path.basename(a.still), 'hisStill': os.path.basename(a.hisStill), 'camera': {'fov': cam(rec)[2]}, 'forward': rec['asDrawn']['headsForwardInTheRoom'], 'checkout': rec.get('checkout'),
           'strandsOnTheStill_degFromXTowardDown': round(float(np.degrees(th)) % 180, 1), 'howStronglyItStands_0to1': round(coh, 3), 'assumed': 'no roll about the forward, scale 1'}
    # the rough file
    import still_rows as sr
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); T = M['T']; S = stand(M['P'], rec); ids = sr.raster(S, T, box); t, n = np.unique(ids[ids >= 0], return_counts=True); sd = sides_of(J, B, J['materials'][pr['material']])
    r = rows_numbers(M['P'].astype(float) * 1000, S, T[t], M['UV'].astype(float), sd['colour'], e); out['rough'] = {'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'pxOfTheBoxWithARow': int((ids >= 0).sum()), 'pxOfTheBox': int(ids.size), **say(*r, n.astype(float), sd)}
    # his file
    J, B = g.load(a.his); pr = J['meshes'][0]['primitives'][0]; P = g.acc(J, B, pr['attributes']['POSITION']); UV = g.acc(J, B, pr['attributes']['TEXCOORD_0']).astype(float); T = g.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64); sd = sides_of(J, B, J['materials'][pr['material']]); S = stand(P, rec)
    s2 = S[T]; mid = s2.mean(1); d = (s2[:, 1, 0] - s2[:, 0, 0]) * (s2[:, 2, 1] - s2[:, 0, 1]) - (s2[:, 2, 0] - s2[:, 0, 0]) * (s2[:, 1, 1] - s2[:, 0, 1]); inb = (d < 0) & (mid[:, 0] >= x0) & (mid[:, 0] < x1) & (mid[:, 1] >= y0) & (mid[:, 1] < y1); k = np.where(inb)[0]
    cell = (mid[k, 1].astype(int) - y0) * (x1 - x0) + (mid[k, 0].astype(int) - x0); near = np.full((y1 - y0) * (x1 - x0), 1e9); np.minimum.at(near, cell, mid[k, 2]); keep = k[mid[k, 2] <= near[cell] + a.behindMm / 1000]
    r = rows_numbers(P.astype(float) * 1000, S, T[keep], UV, sd['colour'], e); out['his'] = {'file': os.path.basename(a.his), 'rowsFacingInTheBox': int(len(k)), 'pxOfTheBoxWithARowsMiddle': int((near < 1e8).sum()), **say(*r, -0.5 * d[keep], sd)}
    hc = out['his']['pictures']; rc = out['rough']['pictures']
    out['roughOverHis_texelsAMm_along_across'] = {p: [round(rc[p]['texelsAMm_along_across_middle'][i] / hc[p]['texelsAMm_along_across_middle'][i], 3) for i in (0, 1)] for p in ('colour', 'normal')}
    print(json.dumps(out, indent=1))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
