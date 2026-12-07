#!/usr/bin/env python3
"""ring_lab.py: the coloured ring of the eye in CIELAB, on the file, on the page's stills and on a copy of a picture (numpy, PIL; no render).

    python3 ring_lab.py file    --glb HEAD.glb [--report r.json]
    python3 ring_lab.py page    --marked WB.png --named NAMED.png [--reader read_eye_ring.py] [--report r.json]
    python3 ring_lab.py picture --image /tmp/COPY.png --eye y0,y1,x0,x1 --lid y0,y1,x0,x1 --white y0,y1,x0,x1 [--name left]
                                [--reader read_eye_ring.py] [--report r.json]          (repeat --eye/--lid/--white/--name per eye)

WHY: B1919 (2) (c): both blind readers read the ring in the lid skin's hue. The lead: say the ring's Lab on the file and on a /tmp copy
of F3. This says the ring's Lab, its chroma (the length of a,b) and its hue (the angle of a,b in degrees), and beside it the same of the
lid's skin and of the white, so "in the lid skin's hue" is a number: the hue's difference and the chroma's.
  file     the ball's iris points by pupil_mark.py's rule (white_parts.py's `whites`): their COLOR_0 (linear; the ball's material carries
           no picture and no factor), mean by the triangles' area, as an 8 bit sRGB value and its Lab. The base colour, before any light.
  page     on stills of one camera (ring_still.mjs): MARKED is the whole-ball marked copy's still (pupil_mark.py mark --whole-ball: the
           pupil green, the iris blue, the white red, lit like the ball; white_parts.py's `marks`: a ball's px is where MARKED differs
           from NAMED). Ring px = the iris's px; white px = the white's px; the eyes parted at the widest empty gap of columns; the lid's skin = in each column of the eye, px 3 to 8 above its
           highest marked px. For NAMED (the still of the same head file as MARKED's), per eye from the picture's left: the Lab of the mean colour of the ring's
           px, of the lid's px and of the white's px. With --reader, the shared reader's own ring (measure_disc of read_eye_ring.py) on
           the eye's box (the marked px's box widened by 6 px) is said too.
  picture  on a COPY of a picture (never a file under references/approved: the tool refuses that path): the shared reader's ring on the
           --eye box (with --reader; without it the box's px under its rule R < 115 and G < 95, the same rule), and the Lab of the mean
           colour of the --lid box and of the --white box. Boxes are y0,y1,x0,x1 in the picture's px and are written into the report.
What this does NOT say: how the eye looks.
"""
import argparse, hashlib, importlib.util, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
to_srgb = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.power(np.maximum(l, 0), 1 / 2.4) - 0.055)

def lab_of(rgb255):
    c = np.asarray(rgb255, float) / 255.0; lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    X = lin @ np.array([0.4124564, 0.3575761, 0.1804375]); Y = lin @ np.array([0.2126729, 0.7151522, 0.0721750]); Z = lin @ np.array([0.0193339, 0.1191920, 0.9503041])
    f = lambda t: np.cbrt(t) if t > 0.008856 else 7.787 * t + 16.0 / 116.0; fx, fy, fz = f(X / 0.95047), f(Y), f(Z / 1.08883)
    return [116.0 * fy - 16.0, 500.0 * (fx - fy), 200.0 * (fy - fz)]

def said(rgb255, px=None):
    L, a, b = lab_of(rgb255); d = dict(rgb=[round(float(v), 1) for v in rgb255], lab=[round(L, 1), round(a, 1), round(b, 1)], chroma=round(float(np.hypot(a, b)), 1), hueDeg=round(float(np.degrees(np.arctan2(b, a))), 1))
    if px is not None: d['px'] = int(px)
    return d

def shared(reader):
    if not reader: return None
    spec = importlib.util.spec_from_file_location('read_eye_ring', reader); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

def by_reader(m, box):
    try: r = m.measure_disc(box.astype(np.float32))
    except ValueError as e: return dict(none=str(e))
    L, a, b = r['ring_lab']; r.update(chroma=round(float(np.hypot(a, b)), 1), hueDeg=round(float(np.degrees(np.arctan2(b, a))), 1)); return r

def file_(a):
    import glbio
    from white_parts import whites
    J, B = glbio.load(a.glb); rep = dict(tool='pipeline/heads/donnie/tripo/ring_lab.py file', head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), eyes={})
    for name in ('eyeball_L', 'eyeball_R'):
        nd, pr, P, C16, C, T, ang, keys, wh, iris = whites(J, B, glbio, name); area = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
        def mean(mask):
            t = mask[T].all(1)
            return (area[t, None] * C[T[t], :3].mean(1)).sum(0) / max(area[t].sum(), 1e-12) if t.any() else C[mask, :3].mean(0)
        lin = mean(iris); w = wh & (ang <= 60.0); wl = mean(w)
        rep['eyes'][name] = dict(irisPoints=int(iris.sum()), irisFromToDeg=[round(float(ang[iris].min()), 1), round(float(ang[iris].max()), 1)], ringLinear=[round(float(v), 4) for v in lin], ring=said(to_srgb(lin) * 255.0),
                                 whiteLinear=[round(float(v), 4) for v in wl], white=said(to_srgb(wl) * 255.0))
    print(json.dumps({k: (v['ring']['lab'], v['ring']['chroma'], v['ring']['hueDeg'], v['white']['lab']) for k, v in rep['eyes'].items()}))
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)

def page(a):
    from PIL import Image
    rec = lambda p: json.load(open(p + '.record.json')); mk = np.asarray(Image.open(a.marked).convert('RGB'), float); rm = rec(a.marked); m = shared(a.reader)
    from white_parts import marks
    red, green, blue, ball = marks(mk, np.asarray(Image.open(a.named).convert('RGB'), float)); cols = np.where(ball.any(0))[0]; cut = int(cols[int(np.argmax(np.diff(cols)))]) + 1; H, W = ball.shape; eyes = []
    for (s, e) in ((int(cols[0]), cut), (cut, int(cols[-1]) + 1)):
        part = np.zeros_like(ball); part[:, s:e] = True; lid = np.zeros_like(ball); ys_all = np.where((ball & part).any(1))[0]
        for x in range(s, e):
            ys = np.where(ball[:, x])[0]
            if len(ys): lid[max(ys.min() - 8, 0):max(ys.min() - 2, 0), x] = True
        eyes.append((blue & part, red & part, lid, (max(int(ys_all[0]) - 6, 0), min(int(ys_all[-1]) + 7, H), max(s - 6, 0), min(e + 6, W))))
    rep = dict(tool='pipeline/heads/donnie/tripo/ring_lab.py page', marked=dict(still=os.path.basename(a.marked), sha256=sha(a.marked), headSha256=rm['head']['sha256']), camera=rm['camera'], state=rm['state'], lookJsonSha256=rm['lookJsonSha256'], tier=rm['tier'],
               lidPxAboveTheHighestMarkedPx=[3, 8], stills={})
    for nm, p in [('named', a.named)]:
        r = rec(p); assert r['camera'] == rm['camera'] and r['checkout']['filesThatDifferFromTheCommit'] == 0 and r['tier'] == rm['tier']; im = np.asarray(Image.open(p).convert('RGB'), float); out = []
        for (ring, white, lid, (y0, y1, x0, x1)) in eyes:
            d = dict(ring=said(im[ring].mean(0), ring.sum()) if ring.any() else None, lid=said(im[lid].mean(0), lid.sum()), white=said(im[white].mean(0), white.sum()) if white.any() else None, boxY0Y1X0X1=[y0, y1, x0, x1])
            if d['ring']: d['ringHueLessLidHueDeg'] = round(d['ring']['hueDeg'] - d['lid']['hueDeg'], 1)
            if m: d['sharedReader'] = by_reader(m, im[y0:y1, x0:x1])
            out.append(d)
        rep['stills'][nm] = dict(still=os.path.basename(p), sha256=sha(p), headSha256=r['head']['sha256'], checkout=r['checkout']['commit'], eyesFromThePicturesLeft=out)
    print(json.dumps({k: [(e['ring'] and (e['ring']['lab'], e['ring']['hueDeg'], e['ring']['px']), e['lid']['lab'], e['lid']['hueDeg'], e['white'] and e['white']['lab']) for e in v['eyesFromThePicturesLeft']] for k, v in rep['stills'].items()}))
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)

def picture(a):
    from PIL import Image
    assert 'references/approved' not in os.path.abspath(a.image).replace('\\', '/'), 'a copy in /tmp, never the file under references/approved'
    im = np.asarray(Image.open(a.image).convert('RGB'), float); m = shared(a.reader); box = lambda s: [int(v) for v in s.split(',')]; cut = lambda b: im[b[0]:b[1], b[2]:b[3]]
    rep = dict(tool='pipeline/heads/donnie/tripo/ring_lab.py picture', image=dict(file=os.path.basename(a.image), sha256=sha(a.image), px=[im.shape[1], im.shape[0]]), eyes={})
    names = a.name or ['eye%d' % i for i in range(len(a.eye))]
    for nm, e, l, w in zip(names, a.eye, a.lid, a.white):
        eb, lb, wb = box(e), box(l), box(w); c = cut(eb); d = dict(eyeBoxY0Y1X0X1=eb, lidBoxY0Y1X0X1=lb, whiteBoxY0Y1X0X1=wb, lid=said(cut(lb).reshape(-1, 3).mean(0), (lb[1] - lb[0]) * (lb[3] - lb[2])), white=said(cut(wb).reshape(-1, 3).mean(0), (wb[1] - wb[0]) * (wb[3] - wb[2])))
        if m:
            d['sharedReader'] = by_reader(m, c)
            if 'hueDeg' in d['sharedReader']: d['ringHueLessLidHueDeg'] = round(d['sharedReader']['hueDeg'] - d['lid']['hueDeg'], 1)
        rep['eyes'][nm] = d
    print(json.dumps({k: (v.get('sharedReader', {}).get('ring_lab'), v.get('sharedReader', {}).get('hueDeg'), v['lid']['lab'], v['lid']['hueDeg'], v['white']['lab']) for k, v in rep['eyes'].items()}))
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)

def main():
    ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest='cmd', required=True)
    f = sub.add_parser('file'); f.add_argument('--glb', required=True); f.add_argument('--report')
    p = sub.add_parser('page'); p.add_argument('--marked', required=True); p.add_argument('--named', required=True); p.add_argument('--reader'); p.add_argument('--report')
    c = sub.add_parser('picture'); c.add_argument('--image', required=True); c.add_argument('--eye', action='append', required=True); c.add_argument('--lid', action='append', required=True); c.add_argument('--white', action='append', required=True)
    c.add_argument('--name', action='append'); c.add_argument('--reader'); c.add_argument('--report')
    a = ap.parse_args(); dict(file=file_, page=page, picture=picture)[a.cmd](a)

if __name__ == '__main__':
    main()
