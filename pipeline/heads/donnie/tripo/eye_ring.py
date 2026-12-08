"""eye_ring.py: the iris of the two eyeballs made lighter by one factor, in the points' colours alone (numpy; no render).

    python3 eye_ring.py --glb donnie-head.rough.glb --out OUT.glb --times 3.0 --report R.json

What it does to each eyeball (the draws eyeball_L and eyeball_R; the head's own draw, the pictures, the material, the points' places, normals,
counts and triangles are not written):
  * the ball's axis is the way from its middle to the point at the top of the bulge; the iris's colour is the lightest ring's mean among the
    rings inside --rim-deg (the ring eye_disc.py laid at the pupil's edge), the white is the lightest ring's mean inside 30 degrees;
  * the pupil (every point whose luma is under --pupil-luma) keeps its colour;
  * a point as dark as the iris or darker (the iris and the dark ring at its rim) takes its own colour times --times;
  * a point between the iris and the white keeps its share of white and its share of iris takes the factor: colour + (1 - t)(times - 1) iris,
    t the point's luma's place between the iris's luma and the white's;
  * nothing goes over 1.
The file's other bytes stay as they were (glbio.put writes the colours' own accessor in place).
"""
import argparse, json, sys, os, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
LUM = np.array([0.2126, 0.7152, 0.0722])

def lab(rgb_lin):
    c = np.clip(np.asarray(rgb_lin, float), 0, 1)
    M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    x = M @ c / np.array([0.95047, 1.0, 1.08883]); f = np.where(x > 216 / 24389, np.cbrt(x), (24389 / 27 * x + 16) / 116)
    return [round(float(116 * f[1] - 16), 2), round(float(500 * (f[0] - f[1])), 2), round(float(200 * (f[1] - f[2])), 2)]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report')
    ap.add_argument('--times', type=float, required=True); ap.add_argument('--rim-deg', type=float, default=18.0); ap.add_argument('--pupil-luma', type=float, default=0.006)
    a = ap.parse_args()
    sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
    J, B = glbio.load(a.glb); rep = dict(tool='pipeline/heads/donnie/tripo/eye_ring.py', read=a.glb, readSha256=sha(a.glb), times=a.times, eyes={})
    for name in ('eyeball_L', 'eyeball_R'):
        nd = next(n for n in J['nodes'] if n.get('name') == name); pr = J['meshes'][nd['mesh']]['primitives'][0]
        ca = J['accessors'][pr['attributes']['COLOR_0']]; assert ca['componentType'] == 5123 and ca.get('normalized') and ca['type'] == 'VEC4'
        P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); C16 = glbio.acc(J, B, pr['attributes']['COLOR_0']); C = C16.astype(float) / 65535.0
        r = np.linalg.norm(P, axis=1); ax = P[int(np.argmax(r))] / r.max(); ang = np.degrees(np.arccos(np.clip(P @ ax / np.maximum(r, 1e-12), -1, 1))); lum = C[:, :3] @ LUM
        keys = np.round(ang, 1)
        ring_mean = lambda k: C[keys == k, :3].mean(0)
        inner = [k for k in sorted(set(keys.tolist())) if k < a.rim_deg]; front = [k for k in sorted(set(keys.tolist())) if k < 30]
        ik = max(inner, key=lambda k: float(ring_mean(k) @ LUM)); wk = max(front, key=lambda k: float(ring_mean(k) @ LUM))
        iris = ring_mean(ik); white = ring_mean(wk); li = float(iris @ LUM); lw = float(white @ LUM)
        pupil = lum < a.pupil_luma; dark = (~pupil) & (lum <= li * 1.02) & (ang < 30); mix = (~pupil) & (~dark) & (ang < 30)
        t = np.clip((lum - li) / (lw - li), 0, 1); new = C.copy()
        new[dark, :3] = C[dark, :3] * a.times
        new[mix, :3] = C[mix, :3] + ((1 - t[mix]) * (a.times - 1))[:, None] * iris[None, :]
        new = np.clip(new, 0, 1); out16 = np.round(new * 65535.0).astype(np.uint16); out16[:, 3] = C16[:, 3]
        glbio.put(J, B, pr['attributes']['COLOR_0'], out16)
        ni = out16[keys == ik, :3].astype(float).mean(0) / 65535.0
        rep['eyes'][name] = dict(points=len(P), irisRingDeg=ik, whiteRingDeg=wk, irisWasLinear=[round(float(v), 4) for v in iris], irisWasLab=lab(iris), irisIsLinear=[round(float(v), 4) for v in ni], irisIsLab=lab(ni),
                                 irisLumaWas=round(li, 4), irisLumaIs=round(float(ni @ LUM), 4), pupilPointsKept=int(pupil.sum()), pointsTimesTheFactor=int(dark.sum()), pointsBetweenIrisAndWhite=int(mix.sum()),
                                 pointsWhoseColourChanged=int((out16 != C16).any(1).sum()), mostAnyColourIs=round(float(new[(dark | mix), :3].max()), 4))
    glbio.save(a.out, J, B); rep.update(wrote=a.out, sha256=sha(a.out), bytes=os.path.getsize(a.out), bytesWere=os.path.getsize(a.glb))
    print(json.dumps(rep))
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)

if __name__ == '__main__':
    main()
