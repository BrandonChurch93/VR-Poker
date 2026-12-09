import json
p='/home/user/workspace/VR-Poker/pipeline/heads/vince/finish_head.py'; s=open(p).read()
a='lap("sculpt")\n'
b='''# the lid's dome and the bag made even. Between each fold and the eye's opening a line ran across the upper lid and a second
# line under the lower lid's edge (SEEN Dec 5 at 4 times the size; MEASURED on the points at x -52 mm: the lid's skin 1 mm
# farther back at 15 to 16.5 mm over the eye's middle than at 14 and at 19.5). The skin's outer points inside the mound's
# rim, clear of the rim (the folds) by lidEven.clearOfRimMm and outside the no-sculpt ellipse, take the mean depth of the
# points they share an edge with, lidEven.rounds times; depth only, so the front view's layout stays.
LE = SC["eyes"].get("lidEven")
if LE:
    def _inside(xz, poly):
        x, z = xz[:, 0], xz[:, 1]; ins = np.zeros(len(xz), dtype=bool)
        for (x0, z0), (x1, z1) in zip(poly, np.roll(poly, -1, axis=0)):
            if z0 == z1:
                continue
            cr = ((z0 > z) != (z1 > z)) & (x < x0 + (z - z0) * (x1 - x0) / (z1 - z0))
            ins ^= cr
        return ins
    _vn = vnormals(V, tris_of([p for p in polys if skin[p[0]]]))
    _mound = [d for d in SC["domes"]["spots"] if d["name"] == "eyeMound"][0]
    _w = np.zeros(len(V)); _xz = V[:, [0, 2]]
    _cand = np.zeros(len(V), dtype=bool); _cand[face] = True
    _cand &= _vn[:, 1] < -0.2
    for _side in ("L", "R"):
        _rim = np.array(_mound["rim"][_side], dtype=float) * 1e-3
        _ci = np.where(_cand)[0]
        _in = _inside(_xz[_ci], _rim)
        _dr = _seg_dist(_xz[_ci], np.vstack([_rim, _rim[:1]]))
        _w[_ci] = np.maximum(_w[_ci], np.where(_in, smooth(LE["clearOfRimMm"] * 1e-3, (LE["clearOfRimMm"] + LE["easeMm"]) * 1e-3, _dr), 0.0) * smooth(0.9, 1.0, guard[_ci]))
    _nb = [[] for _ in range(len(V))]
    for p in polys:
        if skin[p[0]]:
            for i, j in zip(p, p[1:] + p[:1]):
                _nb[i].append(j); _nb[j].append(i)
    _zi = np.where(_w > 0)[0]; _y0 = V[_zi, 1].copy()
    for _ in range(LE["rounds"]):
        _m = np.array([V[_nb[i], 1].mean() for i in _zi])
        V[_zi, 1] += _w[_zi] * (_m - V[_zi, 1])
    REC["lidEven"] = {"points": int(len(_zi)), "movedAtMostMm": round(float(np.abs(V[_zi, 1] - _y0).max()) * 1e3, 2), "movedMeanMm": round(float(np.abs(V[_zi, 1] - _y0).mean()) * 1e3, 2)}
lap("sculpt")
'''
assert s.count(a)==1; s=s.replace(a,b); open(p,'w').write(s)
p='/home/user/workspace/VR-Poker/pipeline/heads/vince/sculpt.json'; s=open(p).read()
a='"lidThickM": 0.0035,'
b='"lidThickM": 0.0035, "lidEven": {"clearOfRimMm": 3.5, "easeMm": 2.5, "rounds": 20, "note": "the skin between each fold and the eye\'s opening made even in depth (finish_head.py, the lid\'s dome and the bag made even)"},'
assert s.count(a)==1; s=s.replace(a,b); open(p,'w').write(s); json.load(open(p))
