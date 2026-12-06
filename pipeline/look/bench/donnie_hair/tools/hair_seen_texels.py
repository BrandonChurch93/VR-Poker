"""The rough hair's texels by where the seat sees them: how many texels and mm2 the roll has, the rest of the seen hair, and the hair no seat view sees
(B1840 (2): the re-pack takes its texels from the hair no seat camera sees).

  python3 -B hair_seen_texels.py --head head.glb --stills 'a.png;b.png' [--also 'toSal:-0.8733,-0.0148,-0.4870'] --frame x0,y0,x1,y1
        --roll 'a.png:x0,y0,x1,y1;b.png:x0,y0,x1,y1' [--fringe 'a.png:x0,y0,x1,y1;…'] --json out.json [--sheet uv.jpg] [--hair 6]

A VIEW is a still of tools/game_three_views.mjs (its .record.json: camera, the head's forward, the centre's place) or, by --also, the first still's record with another
forward (a view that was not drawn; the head turns about the same centre). Each row is stood as tools/still_rows.py does (no roll about the forward, scale 1) and the
nearest front-facing row of each px of --frame is kept. A hair row is SEEN when it is the nearest row of at least one px in at least one view; rows with fewer px than
--least in every view are counted apart as `seenByUnderLeastPx`. THE ROLL: the all-hair rows seen in a --roll box. THE FRINGE: the all-hair rows seen in a --fringe box that are not the roll's.
For each group: rows, area (mm2), texels (the rows' three-cornered places in TEXCOORD_0 times the colour picture's side, summed; rows may share border texels),
texels a mm (the square root of texels over area), the px they draw in each view, and by --floors how many of its rows hold fewer texels a mm than each floor along their worse direction (the lesser singular value of the row's map from mm to texels, as tools/picture_stretch.py).
RECKONED at the end, for densities asked by --ask (texels a mm for the roll and fringe): the texels they would want, and what the unseen hair, or all the other hair alike (seen or not), would fall to if they paid for it inside the hair's present texels.
"""
import sys, os, io, json, argparse, hashlib, copy
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
import still_rows as sr

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--also', default=''); ap.add_argument('--frame', required=True); ap.add_argument('--roll', required=True); ap.add_argument('--fringe', default='')
    ap.add_argument('--json'); ap.add_argument('--rows', help='npz of the groups\' row numbers, for tools/hair_repack_trial.py'); ap.add_argument('--sheet'); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--least', type=int, default=4); ap.add_argument('--ask', default='1.13,2.15,4.3'); ap.add_argument('--floors', default='0.567,1.2')
    a = ap.parse_args(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); T = M['T']; part = M['part'].ravel(); UV = M['UV'].astype(float); allh = (part[T] == a.hair).all(1); frame = [int(v) for v in a.frame.split(',')]
    mat = J['materials'][pr['material']]; v = J['bufferViews'][J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']]; o = v.get('byteOffset', 0); side = Image.open(io.BytesIO(bytes(B[o:o + v['byteLength']]))).size[0]
    P = M['P'].astype(float) * 1000; area = 0.5 * np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1); u = UV[T] * side; tex = 0.5 * np.abs((u[:, 1, 0] - u[:, 0, 0]) * (u[:, 2, 1] - u[:, 0, 1]) - (u[:, 2, 0] - u[:, 0, 0]) * (u[:, 1, 1] - u[:, 0, 1]))
    e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]; l1 = np.maximum(np.linalg.norm(e1, axis=1), 1e-12); ax = e1 / l1[:, None]; x2 = (e2 * ax).sum(1); y2 = np.maximum(np.linalg.norm(e2 - x2[:, None] * ax, axis=1), 1e-12)
    Xi = np.zeros((len(T), 2, 2)); Xi[:, 0, 0] = 1 / l1; Xi[:, 0, 1] = -x2 / (l1 * y2); Xi[:, 1, 1] = 1 / y2; Um = np.stack([u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]], -1); sv = np.linalg.svd(Um @ Xi, compute_uv=False); least = sv[:, 1]; mostT = sv[:, 0]   # texels a mm along the row's two chief directions
    floors = [float(x) for x in a.floors.split(',')]
    views = []; recs = {}
    for p in a.stills.split(';'):
        rec = json.load(open(p + '.record.json')); recs[p] = rec; views.append((os.path.basename(p), rec, 'drawn'))
    for s in [x for x in a.also.split(';') if x]:
        n, f = s.split(':'); rec = copy.deepcopy(views[0][1]); rec['asDrawn']['headsForwardInTheRoom'] = [float(x) for x in f.split(',')]; views.append((n, rec, 'not drawn: the first still\'s record with this forward'))
    px = np.zeros((len(views), len(T)), int)
    for k, (n, rec, how) in enumerate(views):
        ids = sr.raster(sr.stand(M, rec), T, frame); t, c = np.unique(ids[ids >= 0], return_counts=True); px[k, t] = c
    def boxed(spec):
        m = np.zeros(len(T), bool)
        for s in [x for x in spec.split(';') if x]:
            p, b = s.split(':'); ids = sr.raster(sr.stand(M, recs[p]), T, [int(x) for x in b.split(',')]); t = np.unique(ids[ids >= 0]); m[t[allh[t]]] = True
        return m
    roll = boxed(a.roll); fringe = boxed(a.fringe) & ~roll; dense = roll | fringe
    most = px.max(0); seen = allh & (most >= a.least); faint = allh & (most > 0) & (most < a.least); unseen = allh & (most == 0)
    def grp(m): return {'rows': int(m.sum()), 'areaMm2': round(float(area[m].sum()), 1), 'texels': round(float(tex[m].sum()), 1), 'texelsAMm': round(float(np.sqrt(tex[m].sum() / max(area[m].sum(), 1e-9))), 3), 'pxInEachView': [int(px[k, m].sum()) for k in range(len(views))], 'leastTexelsAMmOfARow_least_middle': [round(float(least[m].min()), 3), round(float(np.median(least[m])), 3)] if m.any() else None, 'rowsWhoseLeastTexelsAMmIsUnder': {str(f): {'rows': int((m & (least < f)).sum()), 'areaMm2': round(float(area[m & (least < f)].sum()), 1)} for f in floors}}
    G = {'allHair': grp(allh), 'theRoll': grp(roll), 'theFringe': grp(fringe), 'theRollAndFringe': grp(dense), 'seenOutsideTheRoll': grp(seen & ~dense), 'seenByUnderLeastPx': grp(faint & ~dense), 'unseen': grp(unseen & ~dense)}
    tr, ar = G['theRollAndFringe']['texels'], G['theRollAndFringe']['areaMm2']; tu, au = G['unseen']['texels'], G['unseen']['areaMm2']; ts, as_ = G['seenOutsideTheRoll']['texels'] + G['seenByUnderLeastPx']['texels'], G['seenOutsideTheRoll']['areaMm2'] + G['seenByUnderLeastPx']['areaMm2']; reck = []
    for d in [float(x) for x in a.ask.split(',')]:
        want = d * d * ar; more = want - tr; left_u = tu - more; left_all = tu + ts - more
        reck.append({'rollAndFringeTexelsAMm': d, 'rollAndFringeWantTexels': round(want, 0), 'moreThanNow': round(more, 0), 'ifTheUnseenAlonePays_itsTexelsAMm': round(float(np.sqrt(left_u / au)), 3) if left_u > 0 else None,
                     'ifAllOtherHairPaysAlike_itsTexelsAMm': round(float(np.sqrt(left_all / (au + as_))), 3) if left_all > 0 else None})
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hair_seen_texels.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'colourPictureSide': side, 'frame': frame, 'rollBoxes': a.roll and [os.path.basename(x) for x in a.roll.split(';')], 'fringeBoxes': [os.path.basename(x) for x in a.fringe.split(';') if x], 'leastPx': a.least,
           'views': [{'name': n, 'how': how, 'forward': rec['asDrawn']['headsForwardInTheRoom'], 'fov': (rec.get('cameraOfThisStill') or {}).get('fov')} for n, rec, how in views], 'groups': G,
           'theUnseenHairsBox_mm': [[round(float(x), 1) for x in P[np.unique(T[unseen])].min(0)], [round(float(x), 1) for x in P[np.unique(T[unseen])].max(0)]] if unseen.any() else None, 'reckoned': reck}
    if a.rows: np.savez_compressed(a.rows, dense=np.where(dense)[0], roll=np.where(roll)[0], fringe=np.where(fringe)[0], unseen=np.where(unseen & ~dense)[0], mostPx=most, seen=np.where((seen | faint) & ~dense)[0], leastTexelsAMm=least, mostTexelsAMm=mostT)
    print(json.dumps(out, indent=1))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    if a.sheet:
        hu = UV[np.unique(T[allh])] * side; x0, y0 = np.floor(hu.min(0)).astype(int) - 4; x1, y1 = np.ceil(hu.max(0)).astype(int) + 4; k = 2; im = Image.new('RGB', ((x1 - x0) * k, (y1 - y0) * k + 22), (20, 20, 20)); d = ImageDraw.Draw(im)
        for t in np.where(allh)[0]:
            col = (220, 60, 60) if roll[t] else (240, 130, 200) if fringe[t] else (60, 170, 60) if seen[t] else (200, 180, 60) if faint[t] else (70, 90, 220); d.polygon([((u[t, i, 0] - x0) * k, (u[t, i, 1] - y0) * k + 22) for i in range(3)], fill=col, outline=(20, 20, 20))
        d.text((6, 5), 'the rough hair in the colour picture (texels x %d-%d, y %d-%d, 2 times): red the roll, pink the fringe, green other seen hair, yellow seen by under %d px, blue unseen' % (x0, x1, y0, y1, a.least), fill=(255, 255, 255)); im.save(a.sheet, quality=88)

if __name__ == '__main__': main()
