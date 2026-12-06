"""The toothpick's seat on a built head (pipeline/heads/vince/tripo; fit_head.py calls seat(); run alone it reads a built file).

  python3 pick_seat.py <vince-head.TIER.glb> <faces json: {"name": {shape: weight}}> [out.json] [key=value ...]

The page lays a man's own thing by a move only (src/faces/names.ts rideOf: the node's rest place + the sum of weight x the
file's extras.rideM), so the stick keeps ONE direction in every face. Lead's B1653 (2)(d), B1678 (3): the stick lies "on the
lip inside a band and not in it; its inner end behind the upper row's lower edge". So:

  the stick   its own shape is made here (stick_mesh): a round rod of tripo.json's toothpick radiusMm and lengthMm, blunt
              inside the mouth and drawn to a point over taperMm outside; its colour is tripo.json's toothpick colour.
  a place     in a face the stick is held over a patch of the lower lip (the showing skin of the lower jaw within patchMm of
              the lip's rim at restXMm at rest; it moves with the face) and let down square to itself until it stands restOnMm
              from the lower jaw's showing skin (under 0: that far in it); its inner end stands innerMm inward of the patch along it.
              Where the upper lip is in the way (a shut mouth) it sinks in both lips, squeezeLower of the way into the lower.
  the ride    one move a shape, fitted so that the sum lays the stick at its place in every face of the list and in every
              shape alone at 1 (least squares; the faces weigh faceWeight to a shape's 1).

Frame: the head mesh's own, metres, +x his left, +y up, +z forward. It changes no point of the head.
"""
import json, sys
import numpy as np

SEAT_EYE = np.array([-0.3222, -0.0354, 0.9460])   # the seat's eye from the mouth in the head's space, head turned -30, neckShare 0.4


def direction(heading, down):
    h, p = np.radians(heading), np.radians(down)
    return np.array([np.sin(h) * np.cos(p), -np.sin(p), np.cos(h) * np.cos(p)])


def tri_dist(X, A, B, C):
    """How far each place of X (n,3) lies from each triangle (m,3 each): (n,m). Ericson's closest point, all at once."""
    X = X[:, None, :]; A = A[None]; B = B[None]; C = C[None]
    ab = B - A; ac = C - A; ap = X - A
    d1 = (ab * ap).sum(-1); d2 = (ac * ap).sum(-1)
    bp = X - B; d3 = (ab * bp).sum(-1); d4 = (ac * bp).sum(-1)
    cp = X - C; d5 = (ab * cp).sum(-1); d6 = (ac * cp).sum(-1)
    va = d3 * d6 - d5 * d4; vb = d5 * d2 - d1 * d6; vc = d1 * d4 - d3 * d2
    den = va + vb + vc; den = np.where(np.abs(den) < 1e-30, 1e-30, den)
    v = vb / den; w = vc / den
    Q = A + ab * v[..., None] + ac * w[..., None]                                   # inside the face
    def put(mask, R):
        nonlocal Q
        Q = np.where(mask[..., None], R, Q)
    s = np.clip(d1 / np.where(np.abs(d1 - d3) < 1e-30, 1e-30, d1 - d3), 0, 1)
    put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A + ab * s[..., None])
    s = np.clip(d2 / np.where(np.abs(d2 - d6) < 1e-30, 1e-30, d2 - d6), 0, 1)
    put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A + ac * s[..., None])
    e = (d4 - d3) + (d5 - d6); s = np.clip((d4 - d3) / np.where(np.abs(e) < 1e-30, 1e-30, e), 0, 1)
    put((va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0), B + (C - B) * s[..., None])
    put((d1 <= 0) & (d2 <= 0), np.broadcast_to(A, Q.shape))
    put((d3 >= 0) & (d4 <= d3), np.broadcast_to(B, Q.shape))
    put((d6 >= 0) & (d5 <= d6), np.broadcast_to(C, Q.shape))
    return np.linalg.norm(X - Q, axis=-1)


def ray_hits(o, d, A, B, C):
    """Whether the ray from o along d meets any of the triangles."""
    e1 = B - A; e2 = C - A; h = np.cross(d[None], e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-18; det = np.where(ok, det, 1.0)
    s = o[None] - A; u = (s * h).sum(1) / det; q = np.cross(s, e1); v = (q @ d) / det; t = (e2 * q).sum(1) / det
    return bool((ok & (u >= 0) & (u <= 1) & (v >= 0) & (u + v <= 1) & (t > 1e-6)).any())


class Head:
    """The head's points with its shapes, and its triangles sorted as the head's own test sorts them."""

    def __init__(s, P, T, part, behind, shapes, numbers):
        s.P = np.asarray(P, float); s.T = np.asarray(T).reshape(-1, 3); s.part = np.asarray(part).astype(int); s.shapes = shapes; n = len(s.P)
        hid = np.zeros(n, bool); hid[np.asarray(behind, int)] = True
        step = np.zeros(n); ix, d = shapes["jawOpen"]; step[ix] = np.linalg.norm(d, axis=1); most = step.max()
        pt = s.part[s.T]; skin = (pt == numbers["skin"]).all(1); low = (step[s.T] >= 0.5 * most).all(1); up = (step[s.T] < 0.5 * most).all(1); shows = ~hid[s.T].any(1)
        s.kind = {"lowerJaw": skin & low, "lowerShowing": skin & low & shows, "upperShowing": skin & up & shows, "skin": skin,
                  "upperTeeth": (pt == numbers["teeth_upper"]).all(1), "lowerTeeth": (pt == numbers["teeth_lower"]).all(1),
                  "tongue": (pt == numbers["tongue"]).all(1), "gums": (pt == numbers["gums"]).all(1)}
        s.lowShow = np.zeros(n, bool); s.lowShow[np.unique(s.T[s.kind["lowerShowing"]])] = True

    def posed(s, W):
        Q = s.P.copy()
        for k, w in W.items():
            if w and k in s.shapes:
                ix, d = s.shapes[k]; Q[ix] += w * d
        return Q


def clearance(X, Q, T, rad, reach=0.012):
    """The least distance from the places X of the stick's middle line to the triangles T of the points Q, less the radius; and
    how far along X."""
    if not len(T):
        return 9.0, -1
    c = Q[T].mean(1); near = (np.abs(c[:, None, :] - X[None, ::8, :]).max(2) < reach).any(1)
    if not near.any():
        return 9.0, -1
    t = T[near]; D = tri_dist(X, Q[t[:, 0]], Q[t[:, 1]], Q[t[:, 2]]).min(1); k = int(D.argmin())
    return float(D[k] - rad), k


def stick_mesh(d, cfg):
    """The stick's own shape, its inner tip at 0 and its middle line along d: a round rod of radiusMm, lengthMm long, blunt at
    its inner end and drawn to a point over taperMm at its outer end (F2's stick: thick as a twentieth of the mouth, a long
    taper). sides points a ring. Gives points, normals, triangles and the radius, in metres."""
    L = cfg["lengthMm"] * 1e-3; R = cfg["radiusMm"] * 1e-3; tp = cfg["taperMm"] * 1e-3; n = int(cfg["sides"])
    rings = [(0.0, 0.6 * R), (0.5 * R, R), (L - tp, R), (L - 0.45 * tp, 0.62 * R), (L, 0.08 * R)]
    a = np.array([0.0, 1.0, 0.0]); u = a - (a @ d) * d; u /= np.linalg.norm(u); v = np.cross(d, u)
    P, N = [], []
    for k, (t, r) in enumerate(rings):
        # the wall's lean at this ring: the mean of the two bands that meet in it
        lean = np.mean([(rings[j][1] - rings[j + 1][1]) / (rings[j + 1][0] - rings[j][0]) for j in (k - 1, k) if 0 <= j < len(rings) - 1])
        for i in range(n):
            th = 2 * np.pi * i / n; rad = np.cos(th) * u + np.sin(th) * v
            P.append(d * t + rad * r); nn = rad + d * lean; N.append(nn / np.linalg.norm(nn))
    T = []
    for k in range(len(rings) - 1):
        for i in range(n):
            a0, a1, b0, b1 = k * n + i, k * n + (i + 1) % n, (k + 1) * n + i, (k + 1) * n + (i + 1) % n
            T += [(a0, a1, b1), (a0, b1, b0)]
    last = (len(rings) - 1) * n
    for i in range(1, n - 1):
        T += [(0, i + 1, i), (last, last + i, last + i + 1)]
    P = np.array(P); T = np.array(T)
    # outward: every triangle's facing away from the middle line
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); c = P[T].mean(1); out = c - np.outer(c @ d, d)
    cap = np.linalg.norm(out, axis=1) < 1e-9; out[cap] = np.where((c[cap] @ d)[:, None] < L / 2, -d[None], d[None])
    flip = (fn * out).sum(1) < 0; T[flip] = T[flip][:, [0, 2, 1]]
    return P, np.array(N), T, R


def row_of(head, W, t, t0, d, ts, rad):
    """What stands where with the stick's inner tip at t in the face W: clear of each kind (mm, under 0 = in it), the inner
    end and whether the upper teeth hide it, and the stick past the lips against all skin."""
    Q = head.posed(W); X = t[None] + d[None] * ts[:, None]
    row = {k_: round(clearance(X, Q, head.T[head.kind[k_]], rad)[0] * 1e3, 2) for k_ in ("lowerJaw", "upperShowing", "lowerShowing", "upperTeeth", "lowerTeeth", "tongue")}
    ut = head.T[head.kind["upperTeeth"]]; A, B, C = Q[ut[:, 0]], Q[ut[:, 1]], Q[ut[:, 2]]
    row["innerEndMm"] = [round(float(x) * 1e3, 2) for x in t]; row["hiddenFromTheFront"] = ray_hits(t, np.array([0.0, 0.0, 1.0]), A, B, C); row["hiddenFromTheSeat"] = ray_hits(t, SEAT_EYE, A, B, C)
    # how far the upper teeth still hide it when it is let down: the margin under the inner end, mm
    m = 0.0
    while m < 0.008 and ray_hits(t - np.array([0, m + 0.0005, 0]), np.array([0.0, 0.0, 1.0]), A, B, C) and ray_hits(t - np.array([0, m + 0.0005, 0]), SEAT_EYE, A, B, C):
        m += 0.0005
    row["hiddenStillWhenLetDownMm"] = round(m * 1e3, 1) if row["hiddenFromTheFront"] and row["hiddenFromTheSeat"] else 0.0
    row["moveMm"] = [round(float(x) * 1e3, 2) for x in t - t0]
    # past the lips: from 4 mm beyond where the middle line is nearest a lip's showing skin; before them: up to 4 mm short of it
    ku = clearance(X, Q, head.T[head.kind["upperShowing"]], rad)[1]; kl = clearance(X, Q, head.T[head.kind["lowerShowing"]], rad)[1]
    row["crossesTheLipsAtMm"] = [round(ku * 0.5, 1), round(kl * 0.5, 1)]
    row["pastTheLipsClearOfSkinMm"] = round(clearance(X[max(ku, kl) + 8:], Q, head.T[head.kind["skin"]], rad)[0] * 1e3, 2)
    # how far past that place the stick still stands in skin (0: nowhere)
    k0 = max(ku, kl); sk = head.T[head.kind["skin"]]; inn = [k for k in range(k0, len(X)) if clearance(X[k:k + 1], Q, sk, rad)[0] < 0]
    row["inSkinPastTheLipsForMm"] = round((max(inn) - k0) * 0.5, 1) if inn else 0.0
    return row


def seat(head, cfg, faces, say=None):
    """The stick's points, normals and triangles in its own node's space (inner tip at 0), the node's rest place, the rides and a record."""
    d = direction(cfg["headingDeg"], cfg["downDeg"]); L = cfg["lengthMm"] * 1e-3
    SP, SN, ST, rad = stick_mesh(d, cfg)
    up = np.array([0.0, 1.0, 0.0]); n = up - (up @ d) * d; n /= np.linalg.norm(n)
    # the patch: the lower lip's showing skin near its rim at restXMm, at rest
    P = head.P; rim_x = cfg["restXMm"] * 1e-3; cand = np.where(head.lowShow & (np.abs(P[:, 0] - rim_x) < 0.0015))[0]
    top = cand[P[cand, 1].argmax()]; patch = np.where(head.lowShow & (np.linalg.norm(P - P[top], axis=1) < cfg["patchMm"] * 1e-3))[0]
    ts = np.arange(0.0, L + 1e-9, 0.0005); inner = cfg["innerMm"] * 1e-3; want = cfg["restOnMm"] * 1e-3
    upp = head.T[head.kind["upperShowing"]]; q = cfg["squeezeLower"]
    low = head.T[head.kind["lowerShowing"]]                       # the showing skin: what a lip hides behind itself holds no stick

    def place(W):
        """The inner tip's place in a face: over the patch, let down square to the stick onto the lower jaw's skin."""
        Q = head.posed(W); a0 = Q[patch].mean(0) - d * inner

        def down(a0):
            def cl(s_):
                return clearance(a0[None] + n[None] * s_ + d[None] * ts[:, None], Q, low, rad)[0]
            s_ = 0.012
            while s_ > -0.006 and cl(s_ - 0.0005) >= want:
                s_ -= 0.0005
            lo_, hi_ = s_ - 0.0005, s_
            for _ in range(14):
                mid = (lo_ + hi_) / 2
                if cl(mid) >= want:
                    hi_ = mid
                else:
                    lo_ = mid
            return lo_, hi_
        lo_, hi_ = down(a0)
        # between shut lips: the upper lip is in the way, so the stick sinks in both, squeezeLower of the way into the lower
        X = lambda s__: a0[None] + n[None] * s__ + d[None] * ts[:, None]
        # lips that stand shut beside a short stick (the upper lip's showing skin under holdNearMm from it and not on it):
        # the stick is slid in along itself, a quarter of a mm at a time and holdSlideMm at most, until the upper lip holds it
        cu = clearance(X(hi_), Q, upp, rad)[0]; k_ = 0
        while want <= cu < cfg.get("holdNearMm", 0.0) * 1e-3 and (k_ + 1) * 0.00025 <= cfg.get("holdSlideMm", 0.0) * 1e-3 + 1e-12:
            k_ += 1; a0 = Q[patch].mean(0) - d * (inner + k_ * 0.00025); lo_, hi_ = down(a0); cu = clearance(X(hi_), Q, upp, rad)[0]
        if clearance(X(hi_), Q, upp, rad)[0] < want:
            g = lambda s__: (1 - q) * clearance(X(s__), Q, low, rad)[0] - q * clearance(X(s__), Q, upp, rad)[0]
            lo_ = hi_ - 2.5 * rad
            if g(lo_) < 0:
                for _ in range(14):
                    mid = (lo_ + hi_) / 2
                    if g(mid) >= 0:
                        hi_ = mid
                    else:
                        lo_ = mid
        return a0 + n * hi_, Q

    names = sorted(head.shapes); t0, _ = place({})
    fn = sorted(faces); Wf = np.array([[faces[f].get(k, 0.0) for k in names] for f in fn]); Tf = np.array([place(faces[f])[0] - t0 for f in fn])
    if cfg.get("placesOnly"):
        # a trial of the places alone, no ride fitted: each face's row is read with the stick at that face's own place
        return {f: row_of(head, faces[f], t0 + Tf[i], t0, d, ts, rad) for i, f in enumerate(fn)}
    alone = np.array([place({k: 1.0})[0] - t0 for k in names])                       # each shape alone at 1
    lam = cfg["faceWeight"]; R = alone + Wf.T @ np.linalg.solve(Wf @ Wf.T + np.eye(len(fn)) / lam, Tf - Wf @ alone)
    ride = {k: [round(float(x), 6) for x in R[i]] for i, k in enumerate(names) if np.linalg.norm(R[i]) > 2e-5}
    rec = {"headingDeg": cfg["headingDeg"], "downDeg": cfg["downDeg"], "lengthMm": cfg["lengthMm"], "radiusMm": round(rad * 1e3, 2), "taperMm": cfg["taperMm"], "points": int(len(SP)), "triangles": int(len(ST)), "innerMm": cfg["innerMm"], "patchPoints": int(len(patch)),
           "patchMiddleAtRestMm": [round(float(x) * 1e3, 2) for x in P[patch].mean(0)], "restPlaceMm": [round(float(x) * 1e3, 2) for x in t0], "shapesWithARide": len(ride),
           "greatestRideMm": round(float(np.linalg.norm(R, axis=1).max()) * 1e3, 2), "faces": {}}
    for f in fn + ["shapes alone at 1"]:
        rows = []
        for W in ([faces[f]] if f in faces else [{k: 1.0} for k in names]):
            row = row_of(head, W, t0 + sum(np.array(ride[k]) * w for k, w in W.items() if k in ride and w), t0, d, ts, rad)
            rows.append(row)
        if f in faces:
            rec["faces"][f] = rows[0]
        else:
            lj = [r["lowerShowing"] for r in rows]; rec["shapesAloneAt1"] = {"lowerShowingClearMmLeast": min(lj), "lowerShowingClearMmMost": max(lj), "leastAt": names[int(np.argmin(lj))], "mostAt": names[int(np.argmax(lj))]}
    if say:
        say(json.dumps(rec))
    return SP, SN, ST, t0, ride, rec


def load(glb):
    import mouth_read as mr
    g = mr.load(glb); h = g["head"]; j = g["json"]; names = h["names"]; shapes = {}
    for k, tg in zip(names, h["targets"]):
        a = j["accessors"][tg["POSITION"]]; dlt = g["acc"](tg["POSITION"]).astype(float); ix = np.where(np.abs(dlt).max(1) > 0)[0]; shapes[k] = (ix, dlt[ix])
    ex = h["node"]["extras"]
    return Head(h["P"], h["T"], h["part"], ex.get("skinBehindTheLips", []), shapes, ex["partNumbers"]), g


if __name__ == "__main__":
    sys.dont_write_bytecode = True
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    cfg = dict(json.load(open(os.path.join(here, "tripo.json")))["toothpick"])
    for a in sys.argv[4:]:
        k, v = a.split("="); cfg[k] = float(v)
    head, g = load(sys.argv[1]); faces = json.load(open(sys.argv[2]))
    if cfg.get("placesOnly"):
        for f, r in seat(head, cfg, faces).items():
            print(f, json.dumps(r))
        sys.exit(0)
    SP, SN, ST, t0, ride, rec = seat(head, cfg, faces)
    if len(sys.argv) > 3 and sys.argv[3] != "-":
        json.dump(rec, open(sys.argv[3], "w"), indent=1)
    for f, r in rec["faces"].items():
        print(f, json.dumps(r))
    print(json.dumps({k: v for k, v in rec.items() if k != "faces"}))
