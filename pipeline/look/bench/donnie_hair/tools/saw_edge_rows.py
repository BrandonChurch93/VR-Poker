"""Which rows of the head stand under the saw edge of row S and under a named spot of a still (B1916 (3), Vince). A reading; nothing is made.

  python3 -B saw_edge_rows.py --stills 'name=still.png:head.glb[,...]' --his his.png --rows rows39.json --box x0,y0,x1,y1 --json out.json
        [--spot x0,y0,x1,y1] [--run 3] [--jump 2] [--hair 6] [--dark 40] [--skinLum 105] [--skinRed 150]

THE SKIN'S TOP of a column and a JUMP are those of tools/skin_top_rows.py (row S): the first y from the box's top where --run px running downward are skin
(lum over --skinLum and red over --skinRed, lum = 0.299 r + 0.587 g + 0.114 b); a jump is a change of the top of --jump px or more between neighbour columns.
For every jump of a still: its two columns, the two tops, and THE ROW DRAWN AT THE PX JUST ABOVE EACH TOP (the hair's lowest px there; the head's rows stood as
tools/still_rows.py stands them): whether that row is one of --rows (the step's island), an all-hair row outside them, a hair-and-skin row, a skin row or no row.
--rows is matched by the row's number; the largest gap between the rows' middles in the file and in --rows' own places is told (the step keeps the rows' order).
--spot: the px of that box that are neither dark hair (lum under --dark) nor skin: their count, the rows they are drawn from by kind, their mean colour in the
still and the mean colour of the colour picture's texels under them.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
import still_rows as sr

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--his', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--spot')
    ap.add_argument('--run', type=int, default=3); ap.add_argument('--jump', type=int, default=2); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--dark', type=float, default=40); ap.add_argument('--skinLum', type=float, default=105); ap.add_argument('--skinRed', type=float, default=150)
    a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; R = json.load(open(a.rows)); rows = np.array(R['rows'], int)
    def tops(full):
        im = full[y0:y1, x0:x1]; Y = im @ [0.299, 0.587, 0.114]; skin = (Y > a.skinLum) & (im[..., 0] > a.skinRed); H = skin.shape[0]; run = np.ones((H - a.run + 1, skin.shape[1]), bool)
        for k in range(a.run): run &= skin[k:H - a.run + 1 + k]
        return np.where(run.any(0), run.argmax(0), -1)
    def jumps(top): return [int(x) for x in range(len(top) - 1) if top[x] >= 0 and top[x + 1] >= 0 and abs(int(top[x + 1]) - int(top[x])) >= a.jump]
    hf = np.asarray(Image.open(a.his).convert('RGB')).astype(float); ht = tops(hf); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/saw_edge_rows.py', 'box': box, 'rowsFile': os.path.basename(a.rows), 'runPx': a.run, 'jumpPx': a.jump,
        'his': {'still': os.path.basename(a.his), 'stillSha256': hashlib.sha256(open(a.his, 'rb').read()).hexdigest(), 'jumps': [{'columns': [x0 + x, x0 + x + 1], 'tops': [int(y0 + ht[x]), int(y0 + ht[x + 1])]} for x in jumps(ht)]}, 'stills': {}}
    for s in a.stills.split(','):
        name, rest = s.split('=', 1); png, glb = rest.rsplit(':', 1); rec = json.load(open(png + '.record.json')); J, B = g.load(glb); M = g.read_mesh(J, B, 'head'); T = M['T']; part = M['part'].ravel()[T]; allh = (part == a.hair).all(1); anyh = (part == a.hair).any(1)
        inr = np.zeros(len(T), bool); inr[rows] = True; gap = float(np.abs(M['P'].astype(float)[T[rows]].mean(1) * 1000 - np.array(R['rowPlacesMm'], float).reshape(len(rows), -1, 3).mean(1)).max()) if 'rowPlacesMm' in R else None
        full = np.asarray(Image.open(png).convert('RGB')).astype(float); S2 = sr.stand(M, rec); big = [x0, y0 - 2, x1, y1]; ids = sr.raster(S2, T, big)
        def kind(r): return 'no row' if r < 0 else 'a row of the island' if inr[r] else 'an all-hair row outside the island' if allh[r] else 'a hair-and-skin row' if anyh[r] else 'a skin row'
        top = tops(full); js = []
        for x in jumps(top):
            e = {'columns': [x0 + x, x0 + x + 1], 'tops': [int(y0 + top[x]), int(y0 + top[x + 1])], 'rowJustAboveEachTop': [], 'rowAtEachTop': []}
            for xx in (x, x + 1):
                ra = int(ids[top[xx] + 2 - 1, xx]); rt = int(ids[top[xx] + 2, xx]); e['rowJustAboveEachTop'].append([ra, kind(ra)]); e['rowAtEachTop'].append([rt, kind(rt)])
            js.append(e)
        tally = {}
        for e in js:
            for r, k in e['rowJustAboveEachTop']: tally[k] = tally.get(k, 0) + 1
        o = {'still': os.path.basename(png), 'stillSha256': hashlib.sha256(open(png, 'rb').read()).hexdigest(), 'head': os.path.basename(glb), 'headSha256': hashlib.sha256(open(glb, 'rb').read()).hexdigest(), 'rowsLargestGapMm': None if gap is None else round(gap, 4), 'jumps': js, 'jumpsCount': len(js), 'thePxJustAboveTheTops_byKindOfRow': tally,
             'jumpsWithBothSidesOnTheIsland': sum(all(k == 'a row of the island' for r, k in e['rowJustAboveEachTop']) for e in js), 'jumpsWithASideOffTheIsland': sum(any(k != 'a row of the island' for r, k in e['rowJustAboveEachTop']) for e in js)}
        if a.spot:
            sx0, sy0, sx1, sy1 = [int(v) for v in a.spot.split(',')]; sb = [sx0, sy0, sx1, sy1]; si = sr.raster(S2, T, sb); im = full[sy0:sy1, sx0:sx1]; Y = im @ [0.299, 0.587, 0.114]; m = ~(Y < a.dark) & ~((Y > a.skinLum) & (im[..., 0] > a.skinRed))
            sp = {'box': sb, 'pxNeitherDarkNorSkin': int(m.sum())}
            if m.any():
                ys, xs = np.where(m); r = si[ys, xs]; kt = {}
                for q in r: kt[kind(int(q))] = kt.get(kind(int(q)), 0) + 1
                sp['byKindOfRow'] = kt; sp['rows'] = sorted(set(int(q) for q in r)); sp['meanColourInTheStill'] = [round(float(c), 1) for c in im[ys, xs].mean(0)]; ok = r >= 0
                if ok.any():
                    mat = J['materials'][g.mesh(J, B, 'head')[1]['material']]; v = J['bufferViews'][J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']]; of = v.get('byteOffset', 0); col = np.asarray(Image.open(io.BytesIO(bytes(B[of:of + v['byteLength']]))).convert('RGB')).astype(float); Sd = col.shape[0]
                    p = S2[T[r[ok]]][:, :, :2]; X = xs[ok] + sx0 + 0.5; Yp = ys[ok] + sy0 + 0.5; d = (p[:, 1, 0] - p[:, 0, 0]) * (p[:, 2, 1] - p[:, 0, 1]) - (p[:, 2, 0] - p[:, 0, 0]) * (p[:, 1, 1] - p[:, 0, 1])
                    w1 = ((X - p[:, 0, 0]) * (p[:, 2, 1] - p[:, 0, 1]) - (p[:, 2, 0] - p[:, 0, 0]) * (Yp - p[:, 0, 1])) / d; w2 = ((p[:, 1, 0] - p[:, 0, 0]) * (Yp - p[:, 0, 1]) - (X - p[:, 0, 0]) * (p[:, 1, 1] - p[:, 0, 1])) / d; w = np.stack([1 - w1 - w2, w1, w2], -1)
                    uv = (M['UV'].astype(float)[T[r[ok]]] * w[:, :, None]).sum(1) * Sd; tx = col[np.clip(uv[:, 1].astype(int), 0, Sd - 1), np.clip(uv[:, 0].astype(int), 0, Sd - 1)]; tl = tx @ [0.299, 0.587, 0.114]
                    sp['theTexelsUnderThem_meanColour'] = [round(float(c), 1) for c in tx.mean(0)]; sp['theTexelsUnderThem_darkUnderLum40'] = int((tl < a.dark).sum()); sp['theTexelsUnderThem_lumOver40'] = int((tl >= a.dark).sum()); sp['theTexelsUnderThem_skin'] = int(((tl > a.skinLum) & (tx[:, 0] > a.skinRed)).sum())
            o['spot'] = sp
        out['stills'][name] = o
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps(out, indent=0))

if __name__ == '__main__': main()
