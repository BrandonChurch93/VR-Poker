"""Which rows (three-point pieces) of a head file draw which px of a game still, RECKONED from the still's own record (B1823 (5): the cause by parts).

  python3 -B still_rows.py --head head.glb --still still.png --box x0,y0,x1,y1 [--mesh head] [--hair 6] [--skin 0] [--dark 12] [--least 20] [--name 180] [--times 4] --json out.json [--sheet out.jpg]

The still is one of tools/game_three_views.mjs; its .record.json gives the camera (place, aim, upright angle, format), the head's forward in the room and the room's
place of the head file's centre. The head is stood by those (no roll about its forward, scale 1: an ASSUMPTION, checked by `skinAgreement` below and by eye on the sheet),
every row is projected and the nearest front-facing row of each px of the box is kept. The face's shapes at the still's frame are NOT applied (the hair has none).
For each row with --least px or more in the box: its px, its kind by _PART (all hair, all skin, hair and skin, other), its area (mm2), the least and the most texels of
TEXCOORD_0 to the mm on it (as tools/picture_stretch.py: the least is how far the colour picture is stretched along the row's worst direction; `streakMmATexel` = 1 / least),
the still's mean lum (0.2126 r + 0.7152 g + 0.0722 b) and mean r, g, b over its px, and its px under --dark.
`skinAgreement`: of the still's skin px in the box (lum over 105 and red over 150), the share that falls on rows that are all skin or hair and skin.
--sheet: the box enlarged 4 times, bare above and with the rows' edges drawn over it below (green all hair, yellow all skin, magenta hair and skin), rows of --name px and more numbered.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def stand(M, rec):
    f = np.array(rec['asDrawn']['headsForwardInTheRoom'], float); f /= np.linalg.norm(f); c = np.array(rec['asDrawn']['centreInTheRoomM']); c0 = np.array(rec['centreInTheHeadFileM'])
    x = np.cross([0, 1, 0], f); x /= np.linalg.norm(x); y = np.cross(f, x); R = np.stack([x, y, f], 1); Pw = (M['P'].astype(float) - c0) @ R.T + c
    place = np.array(rec['camera']['placeM'], float); aim = np.array(rec['cameraOfThisStill']['aim'], float); fov = rec['cameraOfThisStill']['fov']; W, H = rec['format'][:2]
    z = place - aim; z /= np.linalg.norm(z); cx = np.cross([0, 1, 0], z); cx /= np.linalg.norm(cx); cy = np.cross(z, cx); v = Pw - place; zc = -(v @ z); fl = (H / 2) / np.tan(np.radians(fov) / 2)
    return np.stack([W / 2 + fl * (v @ cx) / zc, H / 2 - fl * (v @ cy) / zc, zc], 1)

def raster(S, T, box):
    x0, y0, x1, y1 = box; ids = -np.ones((y1 - y0, x1 - x0), int); zb = np.full((y1 - y0, x1 - x0), 1e9)
    for t, (a, b, c) in enumerate(T):
        p = S[[a, b, c]]; mn = np.floor(p[:, :2].min(0)).astype(int); mx = np.ceil(p[:, :2].max(0)).astype(int)
        if mx[0] < x0 or mx[1] < y0 or mn[0] >= x1 or mn[1] >= y1 or (p[:, 2] <= 0).any(): continue
        d = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])
        if d >= 0: continue                                      # a back face (the px's y runs down)
        xs = np.arange(max(mn[0], x0), min(mx[0] + 1, x1)); ys = np.arange(max(mn[1], y0), min(mx[1] + 1, y1))
        if not len(xs) or not len(ys): continue
        X, Y = np.meshgrid(xs + 0.5, ys + 0.5); w1 = ((X - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (Y - p[0, 1])) / d; w2 = ((p[1, 0] - p[0, 0]) * (Y - p[0, 1]) - (X - p[0, 0]) * (p[1, 1] - p[0, 1])) / d; w0 = 1 - w1 - w2
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); zz = w0 * p[0, 2] + w1 * p[1, 2] + w2 * p[2, 2]; yy = ys[:, None] - y0 + 0 * xs[None, :]; xx = xs[None, :] - x0 + 0 * ys[:, None]
        m = ins & (zz < zb[yy, xx]); zb[yy[m], xx[m]] = zz[m]; ids[yy[m], xx[m]] = t
    return ids

def stretch(M, size):
    P = M['P'].astype(float) * 1000; T = M['T']; u = M['UV'].astype(float)[T] * np.array(size); p0, p1, p2 = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; e1 = p1 - p0; e2 = p2 - p0; n = np.cross(e1, e2); area = 0.5 * np.linalg.norm(n, axis=1); ok = area > 1e-9
    x = e1 / np.maximum(np.linalg.norm(e1, axis=1), 1e-12)[:, None]; nn = n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; y = np.cross(nn, x)
    Q = np.stack([np.stack([(e1 * x).sum(1), (e2 * x).sum(1)], 1), np.stack([(e1 * y).sum(1), (e2 * y).sum(1)], 1)], 1); D = np.stack([u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]], 2)
    Jm = np.zeros((len(T), 2, 2)); Jm[ok] = D[ok] @ np.linalg.inv(Q[ok]); sv = np.linalg.svd(Jm, compute_uv=False); return area, sv[:, 1], sv[:, 0]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--skin', type=int, default=0)
    ap.add_argument('--dark', type=float, default=12); ap.add_argument('--least', type=int, default=20); ap.add_argument('--name', type=int, default=180); ap.add_argument('--times', type=float, default=4.0); ap.add_argument('--json'); ap.add_argument('--sheet'); ap.add_argument('--title', default='')
    a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; J, B = g.load(a.head); M = g.read_mesh(J, B, a.mesh); T = M['T']; part = M['part'].ravel(); rec = json.load(open(a.still + '.record.json'))
    S = stand(M, rec); ids = raster(S, T, box); im = np.asarray(Image.open(a.still).convert('RGB')).astype(float)[y0:y1, x0:x1]; lum = im @ [0.2126, 0.7152, 0.0722]; area, least, most = stretch(M, (1024, 1024))
    hp = part[T] == a.hair; sk = part[T] == a.skin; kind = np.where(hp.all(1), 0, np.where(sk.all(1), 1, np.where(hp.any(1) & sk.any(1), 2, 3))); names = ['allHair', 'allSkin', 'hairAndSkin', 'other']; med = float(np.median(least[area > 1e-9]))
    skinS = (lum > 105) & (im[..., 0] > 150); on = ids >= 0; k_px = np.where(on, kind[np.clip(ids, 0, None)], -1); rows = []
    for t in np.unique(ids[on]):
        m = ids == t
        if m.sum() < a.least: continue
        yy, xx = np.where(m); rows.append({'row': int(t), 'px': int(m.sum()), 'kind': names[kind[t]], 'areaMm2': round(float(area[t]), 1), 'leastTexelsAMm': round(float(least[t]), 3), 'mostTexelsAMm': round(float(most[t]), 2), 'streakMmATexel': round(float(1 / max(least[t], 1e-9)), 1),
                                   'meanLum': round(float(lum[m].mean()), 1), 'meanRgb': [int(v) for v in im[m].mean(0)], 'darkPx': int((lum[m] < a.dark).sum()), 'midPx': [int(xx.mean() + x0), int(yy.mean() + y0)]})
    rows.sort(key=lambda r: -r['px']); hair = [r for r in rows if r['kind'] == 'allHair']; hs = [r for r in rows if r['kind'] == 'hairAndSkin']; dark = lum < a.dark
    def tot(rs): return {'rows': len(rs), 'px': sum(r['px'] for r in rs), 'darkPx': sum(r['darkPx'] for r in rs), 'areaMm2': round(sum(r['areaMm2'] for r in rs), 1)}
    st = [r for r in hair if r['leastTexelsAMm'] < med / a.times]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/still_rows.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'still': os.path.basename(a.still), 'stillSha256': hashlib.sha256(open(a.still, 'rb').read()).hexdigest(),
           'record': {k: rec[k] for k in ('checkout', 'view', 'cameraOfThisStill') if k in rec}, 'forward': rec['asDrawn']['headsForwardInTheRoom'], 'box_x0_y0_x1_y1': box, 'assumed': 'no roll about the forward, scale 1, the face\'s shapes not applied',
           'pxOfTheBox': int(on.size), 'pxWithARow': int(on.sum()), 'skinAgreement': {'stillSkinPx': int(skinS.sum()), 'onAllSkinOrHairAndSkinRows': int((skinS & ((k_px == 1) | (k_px == 2))).sum()), 'onAllHairRows': int((skinS & (k_px == 0)).sum()), 'onNoRow': int((skinS & ~on).sum())},
           'rowsOfTheHead': int(len(T)), 'leastTexelsAMm_middleOfAllRowsOfTheHead': round(med, 3), 'darkUnderLum': a.dark, 'darkPxOfTheBox': int(dark.sum()), 'darkPxByKind': {names[k]: int((dark & (k_px == k)).sum()) for k in range(4)},
           'allHairRows': tot(hair), 'hairAndSkinRows': tot(hs), 'allHairRowsStretchedOverTimes': {'times': a.times, **tot(st)},
           'allHairRows_areaMm2_middle_largest': [round(float(np.median([r['areaMm2'] for r in hair])), 1), max(r['areaMm2'] for r in hair)] if hair else None,
           'allHairRows_streakMmATexel_middle_most': [round(float(np.median([r['streakMmATexel'] for r in hair])), 1), max(r['streakMmATexel'] for r in hair)] if hair else None, 'rows': rows}
    print(json.dumps({k: v for k, v in out.items() if k != 'rows'}))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    if a.sheet:
        k = 4; pic = Image.open(a.still).convert('RGB').crop((x0, y0, x1, y1)).resize(((x1 - x0) * k, (y1 - y0) * k), Image.LANCZOS); sheet = Image.new('RGB', (pic.width, pic.height * 2 + 44), (20, 20, 20)); sheet.paste(pic, (0, 22)); o = pic.copy(); d = ImageDraw.Draw(o)
        for r in rows:
            t = r['row']; p = [((S[i, 0] - x0) * k, (S[i, 1] - y0) * k) for i in T[t]]; d.line(p + [p[0]], fill=[(0, 255, 0), (255, 255, 0), (255, 0, 255), (0, 255, 255)][kind[t]], width=1)
        for r in rows:
            if r['px'] >= a.name and r['kind'] != 'allSkin': d.text(((r['midPx'][0] - x0) * k - 10, (r['midPx'][1] - y0) * k - 5), str(r['row']), fill=(255, 255, 255))
        sheet.paste(o, (0, pic.height + 44)); dd = ImageDraw.Draw(sheet); dd.text((6, 5), a.title + ' | px x %d-%d, y %d-%d, 4 times' % (x0, x1, y0, y1), fill=(255, 255, 255))
        dd.text((6, pic.height + 27), 'the same with the rows drawn over it by reckoning from the still\'s record: green all hair, yellow all skin, magenta hair and skin; numbered: rows of %d px and more' % a.name, fill=(255, 255, 255)); sheet.save(a.sheet, quality=88)

if __name__ == '__main__': main()
