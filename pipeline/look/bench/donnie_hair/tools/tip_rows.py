"""Which rows of the head's draw a still shows where: the rows a patch added or changed, drawn over the still, with their px.

  python3 -B tip_rows.py --still S.png --head patched.glb --base before.glb [--his his.png] [--crop x0,y0,x1,y1] [--zoom 3] [--check other.png:ROW] --json out.json --sheet out.jpg

The still must have its record beside it (game_three_views.mjs). The rows are projected with the record's camera and the head's turn:
the head's z goes to asDrawn.headsForwardInTheRoom, its x to cross(up, forward), no roll taken. --check other.png:ROW counts how many of the
px that differ by over 8 between the still and other.png lie on ROW's px by this projection (a test of the projection on a still pair
that differs in one row only). A row is "new or changed" when its three places are not the three places of any row of --base.
The sheet: his crop (if given), the still's crop, the still's crop with the new or changed rows' edges (yellow) and every hair row's edges (thin blue)."""
import sys, os, json, argparse
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g

def cam(rec):
    W, H = rec['format']; e = np.array(rec['camera']['placeM'], float); f = np.array(rec['camera']['aimM'], float) - e; f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(rec['camera']['fovDeg']) / 2)
    c = np.array(rec['centreInTheHeadFileM'], float); C = np.array(rec['asDrawn']['centreInTheRoomM'], float)
    zf = np.array(rec['asDrawn']['headsForwardInTheRoom'], float); zf /= np.linalg.norm(zf); xr = np.cross([0, 1, 0], zf); xr /= np.linalg.norm(xr); yu = np.cross(zf, xr)
    def proj(P):
        q = P - c; room = C + q[:, :1] * xr + q[:, 1:2] * yu + q[:, 2:3] * zf; d = room - e; z = d @ f
        return np.stack([(d @ r / (z * t * W / H) + 1) / 2 * W, (1 - d @ u / (z * t)) / 2 * H, z], 1)
    return W, H, proj

def raster(S, T, W, H):
    zb = np.full((H, W), np.inf); who = np.full((H, W), -1, np.int32)
    for k, tr in enumerate(T):
        p = S[tr]; x0 = int(max(np.floor(p[:, 0].min()), 0)); x1 = int(min(np.ceil(p[:, 0].max()), W - 1)); y0 = int(max(np.floor(p[:, 1].min()), 0)); y1 = int(min(np.ceil(p[:, 1].max()), H - 1))
        if x1 < x0 or y1 < y0: continue
        d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
        if abs(d) < 1e-9: continue
        gy, gx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; gx = gx + 0.5; gy = gy + 0.5
        w0 = ((p[1, 1] - p[2, 1]) * (gx - p[2, 0]) + (p[2, 0] - p[1, 0]) * (gy - p[2, 1])) / d; w1 = ((p[2, 1] - p[0, 1]) * (gx - p[2, 0]) + (p[0, 0] - p[2, 0]) * (gy - p[2, 1])) / d; w2 = 1 - w0 - w1
        z = w0 * p[0, 2] + w1 * p[1, 2] + w2 * p[2, 2]; sub = zb[y0:y1 + 1, x0:x1 + 1]; m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (z < sub)
        sub[m] = z[m]; who[y0:y1 + 1, x0:x1 + 1][m] = k
    return who

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--head', required=True); ap.add_argument('--base', required=True); ap.add_argument('--his')
    ap.add_argument('--crop', default=''); ap.add_argument('--zoom', type=int, default=3); ap.add_argument('--check', default=''); ap.add_argument('--json'); ap.add_argument('--sheet'); ap.add_argument('--hairPart', type=int, default=6)
    a = ap.parse_args()
    rec = json.load(open(a.still + '.record.json')); W, H, proj = cam(rec); im = np.asarray(Image.open(a.still).convert('RGB'))
    M = g.read_mesh(*g.load(a.head), 'head'); P = M['P'].astype(float); T = M['T']; part = M['part'].ravel(); Mb = g.read_mesh(*g.load(a.base), 'head')
    key = lambda P_, T_: {tuple(sorted(map(tuple, np.round(P_[t] * 1e5).astype(int).tolist()))) for t in T_}
    kb = key(Mb['P'], Mb['T']); new = np.array([tuple(sorted(map(tuple, np.round(P[t] * 1e5).astype(int).tolist()))) not in kb for t in T])
    hair = (part[T] == a.hairPart).all(1); S = proj(P); who = raster(S, T, W, H)
    out = {'still': os.path.basename(a.still), 'head': rec.get('head'), 'view': rec.get('view'), 'rows': int(len(T)), 'hairRows': int(hair.sum()), 'rowsNewOrChanged': int(new.sum()),
           'pxOfTheHeadsDrawByTheProjection': int((who >= 0).sum()), 'pxOfHairRows': int(hair[who[who >= 0]].sum()), 'pxOfNewOrChangedRows': int(new[who[who >= 0]].sum())}
    if a.check:
        other, row = a.check.rsplit(':', 1); row = int(row); ob = np.asarray(Image.open(other).convert('RGB')).astype(int); df = np.abs(ob - im.astype(int)).max(2) > 8
        out['projectionCheck'] = {'other': os.path.basename(other), 'row': row, 'pxThatDifferByOver8': int(df.sum()), 'ofThemOnTheRowsPx': int((df & (who == row)).sum()), 'rowsPx': int((who == row).sum()), 'ofTheRowsPxThatDiffer': int((df & (who == row)).sum())}
    if a.crop: x0, y0, x1, y1 = [int(v) for v in a.crop.split(',')]
    else:
        yy, xx = np.where(new[np.clip(who, 0, None)] & (who >= 0)); x0, y0, x1, y1 = max(int(xx.min()) - 30, 0), max(int(yy.min()) - 30, 0), min(int(xx.max()) + 30, W - 1), min(int(yy.max()) + 30, H - 1)
    out['crop'] = [x0, y0, x1, y1]; rows = []
    for r in np.where(new)[0]:
        m = who == r; yy, xx = np.where(m)
        rows.append({'row': int(r), 'points': [int(v) for v in T[r]], 'pxSeen': int(m.sum()), 'box': [int(xx.min()), int(yy.min()), int(xx.max()), int(yy.max())] if m.any() else None,
                     'meanRgb': [round(float(v), 1) for v in im[m].mean(0)] if m.any() else None, 'mm2': round(float(np.linalg.norm(np.cross(P[T[r][1]] - P[T[r][0]], P[T[r][2]] - P[T[r][0]])) / 2 * 1e6), 2)})
    out['newOrChangedRows'] = rows
    if a.sheet:
        z = a.zoom; cr = lambda A: Image.fromarray(A[y0:y1 + 1, x0:x1 + 1]).resize(((x1 - x0 + 1) * z, (y1 - y0 + 1) * z), Image.NEAREST)
        cells = ([cr(np.asarray(Image.open(a.his).convert('RGB')))] if a.his else []) + [cr(im), cr(im)]; d = ImageDraw.Draw(cells[-1])
        for r in np.where(hair)[0]:
            p = (S[T[r]][:, :2] - [x0, y0]) * z
            if p[:, 0].max() < 0 or p[:, 1].max() < 0 or p[:, 0].min() > cells[-1].width or p[:, 1].min() > cells[-1].height: continue
            if not new[r]: d.line([tuple(p[0]), tuple(p[1]), tuple(p[2]), tuple(p[0])], fill=(70, 120, 255), width=1)
        for r in np.where(new)[0]:
            p = (S[T[r]][:, :2] - [x0, y0]) * z; d.line([tuple(p[0]), tuple(p[1]), tuple(p[2]), tuple(p[0])], fill=(255, 230, 0), width=1)
            if (who == r).sum() > 40: d.text(tuple(p.mean(0) - [12, 5]), str(r), fill=(255, 255, 255))
        w = sum(c.width for c in cells) + 4 * (len(cells) - 1); sh = Image.new('RGB', (w, cells[0].height), (60, 60, 60)); x = 0
        for c in cells: sh.paste(c, (x, 0)); x += c.width + 4
        sh.save(a.sheet, quality=90); out['sheet'] = os.path.basename(a.sheet); out['sheetPx'] = list(sh.size)
    print(json.dumps({k: v for k, v in out.items() if k != 'newOrChangedRows'}, indent=1)); print(len(rows), 'rows listed')
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == "__main__": main()
