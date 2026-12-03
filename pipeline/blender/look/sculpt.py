"""The sculpt: a man's head as a warp of space, written as data in his own file.

Every template is first put in one common frame (look.json), where human heads
sit in nearly the same place, so one list of pushes makes the same man out of
any starting head. Because it is a warp of space, a face shape is carried
through it exactly: new delta = warp(point + delta) - warp(point), and a point
a shape does not move stays exactly unmoved.

Plain numpy. The pushes are in `sculpt.ops` of the man's file:
  ramp   a soft step along one or more axes; scales about a point and/or moves
  blob   a soft ball; moves and/or swells what is inside (mirror: both sides)
  crease a groove along a line drawn on the front of the face
Then the whole head is scaled (`sculpt.scale`).

After the scale come the named forms (`sculpt.forms`): the lower face built as
forms with a name each (a hanging cheek, the chin ball, the second chin, the
neck). They are the same three pushes, but placed on the finished head, with
place and size as shares of the head's height and width (`sculpt.formsFrame`),
and each says where on the reference it was read. See `form_ops`.
"""
import numpy as np


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def _axis(P, m):
    v = P[:, "xyz".index(m["axis"])]
    return np.abs(v) if m.get("abs") else v


def _seg_dist(X, Z, pts):
    best = np.full(len(X), 1e9)
    for (x0, z0), (x1, z1) in zip(pts[:-1], pts[1:]):
        dx, dz = x1 - x0, z1 - z0
        t = np.clip(((X - x0) * dx + (Z - z0) * dz) / (dx * dx + dz * dz), 0, 1)
        best = np.minimum(best, np.hypot(X - (x0 + t * dx), Z - (z0 + t * dz)))
    return best


def _seg_along(X, Z, pts):
    """how far along the drawn line (metres from its first point) the nearest place of the line lies, and the line's length."""
    best, along, run = np.full(len(X), 1e9), np.zeros(len(X)), 0.0
    for (x0, z0), (x1, z1) in zip(pts[:-1], pts[1:]):
        dx, dz = x1 - x0, z1 - z0
        ln = float(np.hypot(dx, dz))
        t = np.clip(((X - x0) * dx + (Z - z0) * dz) / (dx * dx + dz * dz), 0, 1)
        d = np.hypot(X - (x0 + t * dx), Z - (z0 + t * dz))
        nearer = d < best
        best, along = np.where(nearer, d, best), np.where(nearer, run + t * ln, along)
        run += ln
    return along, run


def displace(ops, P):
    """the sum of the pushes `ops` at the places P (common frame, metres)."""
    D = np.zeros_like(P)
    for op in ops:
        k = op["op"]
        if k == "ramp":
            m = np.ones(len(P))
            for a in op["masks"]:
                m = m * smooth(a["from"], a["to"], _axis(P, a))
            d = np.zeros_like(P)
            if "scale" in op:
                d += (P - np.array(op.get("about", [0, 0, 0]))) * (np.array(op["scale"]) - 1.0)
            if "move" in op:
                d += np.array(op["move"])
            D += d * m[:, None]
        elif k == "blob":
            for sx in ((1, -1) if op.get("mirror") else (1,)):
                c = np.array(op["at"]) * (sx, 1, 1)
                g = np.exp(-(((P - c) / np.array(op["radius"])) ** 2).sum(1))
                d = np.zeros_like(P)
                if "move" in op:
                    d += np.array(op["move"]) * (sx, 1, 1)
                if "swell" in op:
                    d += (P - c) * np.array(op["swell"])
                D += d * g[:, None]
        elif k == "crease":
            for sx in ((1, -1) if op.get("mirror") else (1,)):
                dist = _seg_dist(P[:, 0] * sx, P[:, 2], op["line"])
                g = np.exp(-(dist / op["width"]) ** 2) * (1 - smooth(op["frontUntilY"], op["frontUntilY"] + 0.02, P[:, 1]))
                if op.get("fadeEndsM"):            # the groove runs out to nothing at both ends, and does not start as a pit
                    s, ln = _seg_along(P[:, 0] * sx, P[:, 2], op["line"])
                    g = g * smooth(0.0, op["fadeEndsM"], s) * smooth(0.0, op["fadeEndsM"], ln - s)
                D[:, 1] += op["depth"] * g
        else:
            raise SystemExit(f"sculpt: unknown op {k}")
    return D


def form_ops(spec):
    """the named forms of the man's file as pushes in metres on the finished head.

    Shares: across and deep are shares of the head's width, down is a share of the
    head's height, counted from the crown. A place is [across from the middle line,
    back from the line between the eyes (front is negative), down from the crown].
    A move is [outward, back, down]."""
    fr = spec.get("formsFrame")
    out = []
    if not fr:
        return out
    Wd, Ht, top = fr["widthM"], fr["heightM"], fr["crownZM"]
    def place(p):
        return [p[0] * Wd, p[1] * Wd, top - p[2] * Ht]
    def move(m):
        return [m[0] * Wd, m[1] * Wd, -m[2] * Ht]
    for f in spec.get("forms", []):
        for need in ("name", "readOn", "parts"):
            if not f.get(need):
                raise SystemExit(f"sculpt: a form needs '{need}': {f.get('name', f)}")
        for q in f["parts"]:
            k = q["op"]
            o = dict(op=k)
            if k == "blob":
                o["mirror"] = q.get("mirror", False)
                o["at"] = place(q["atShare"])
                o["radius"] = [q["sizeShare"][0] * Wd, q["sizeShare"][1] * Wd, q["sizeShare"][2] * Ht]
                if "moveShare" in q:
                    o["move"] = move(q["moveShare"])
                if "swell" in q:
                    o["swell"] = q["swell"]
            elif k == "ramp":
                o["masks"] = []
                for a in q["masks"]:
                    if a["axis"] == "z":
                        o["masks"].append(dict(axis="z", **{"from": top - a["fromShare"] * Ht, "to": top - a["toShare"] * Ht}))
                    else:
                        o["masks"].append(dict(axis=a["axis"], abs=a.get("abs", False), **{"from": a["fromShare"] * Wd, "to": a["toShare"] * Wd}))
                if "scale" in q:
                    o["scale"] = q["scale"]
                    o["about"] = place(q.get("aboutShare", [0, 0, 0]))
                if "moveShare" in q:
                    o["move"] = move(q["moveShare"])
            elif k == "crease":
                o["mirror"] = q.get("mirror", False)
                o["line"] = [[x * Wd, top - z * Ht] for x, z in q["lineShare"]]
                o["width"] = q["widthShare"] * Ht
                o["depth"] = q["depthShare"] * Wd
                o["frontUntilY"] = q["frontUntilShare"] * Wd
            else:
                raise SystemExit(f"sculpt: unknown part {k} in form {f['name']}")
            out.append(o)
    return out


def form_keeps(spec):
    """places the named forms leave as they are (the mouth's line): soft balls, in metres on the finished head."""
    fr = spec.get("formsFrame")
    out = []
    for k in spec.get("formsKeep", []):
        Wd, Ht, top = fr["widthM"], fr["heightM"], fr["crownZM"]
        out.append((np.array([k["atShare"][0] * Wd, k["atShare"][1] * Wd, top - k["atShare"][2] * Ht]),
                    np.array([k["sizeShare"][0] * Wd, k["sizeShare"][1] * Wd, k["sizeShare"][2] * Ht]), k["fadeBy"]))
    return out


def form_push(ops, keeps, W):
    """the forms' push at the places W of the finished head: nothing inside a kept place, all of it past its fade."""
    D = displace(ops, W)
    for c, r, fade in keeps:
        q = np.sqrt((((W - c) / r) ** 2).sum(1))
        D = D * smooth(1.0, fade, q)[:, None]
    return D


def mirrored(ops):
    """the same pushes for the other side of the face (X flipped)."""
    out = []
    for op in ops:
        o = dict(op)
        if o["op"] == "crease" and not o.get("mirror"):       # a groove on one side: its line is flipped
            o["line"] = [[-x, z] for x, z in o["line"]]
            out.append(o)
            continue
        if o["op"] != "blob" or o.get("mirror"):
            raise SystemExit("sculpt: only one-sided blobs and grooves can be mirrored")
        o["at"] = [-o["at"][0], o["at"][1], o["at"][2]]
        if "move" in o:
            o["move"] = [-o["move"][0], o["move"][1], o["move"][2]]
        out.append(o)
    return out


class Sculpt:
    def __init__(self, spec, template=None):
        # opsByTemplate: pushes one template needs and the other does not (its nose ends lower, say); counted in that head's minutes
        self.ops = spec["ops"] + spec.get("opsByTemplate", {}).get(template, [])
        self.late = spec.get("lateOps", [])   # pushes laid over the stiff eye regions: lids, bags, the hood of the brow
        self.forms = form_ops(spec)           # the named forms of the lower face, placed on the finished head
        self.keeps = form_keeps(spec)         # what the forms leave alone: the mouth's line
        self.scale = np.array(spec["scale"], dtype=np.float64)
        self.eyes = []          # (centre in the common frame, inner radius, outer radius, scale, set back)
        self.dome = None        # (from z, factor): the skull above the brows brought to one height before the ops

    def _disp(self, P):
        return displace(self.ops, P)

    def raw(self, P):
        if self.dome:
            z0, f = self.dome
            P = P.copy()
            up = P[:, 2] > z0
            P[up, 2] = z0 + (P[up, 2] - z0) * f
        return (P + self._disp(P)) * self.scale

    def warp(self, P, forms=True, rest=None):
        """the skin: the warp, made rigid around each eye so lids still fit a ball; then the named forms.
        rest: where each point of P lies at rest, when P is a point a shape has moved. A late push marked
        "rides" is then read at the rest place: it goes with the skin, and a shape that lifts a point
        across it does not carry the point over the push's slope."""
        W = self.raw(P)
        for c, r_in, r_out, s, back in self.eyes:
            m = 1 - smooth(r_in, r_out, np.linalg.norm(P - c, axis=1))
            rigid = self.raw(c[None])[0] + back + (P - c) * s
            W = W * (1 - m[:, None]) + rigid * m[:, None]
        if self.late:
            ride = [o for o in self.late if o.get("rides")] if rest is not None else []
            if ride:        # "rides": true or a share from 0 to 1 (1: wholly with the skin)
                W = W + displace([o for o in self.late if not o.get("rides")], P) * self.scale
                for o in ride:
                    r = float(o["rides"])
                    if o.get("ridesFromZ"):             # over a height (rest place, the common frame) the push rides by another
                        zA, zB, r2 = o["ridesFromZ"]    # share: [from, to, the share over it]. For the lids over a push under the eye.
                        r = (r + (r2 - r) * smooth(zA, zB, rest[:, 2]))[:, None]
                    W = W + (r * displace([o], rest) + (1 - r) * displace([o], P)) * self.scale
            else:
                W = W + displace(self.late, P) * self.scale
        if self.forms and forms:
            W = W + form_push(self.forms, self.keeps, W)
        return W

    def jacobian_diag(self, c, h=0.004):
        return np.array([(self.raw((c + e * h)[None])[0] - self.raw((c - e * h)[None])[0])[i] / (2 * h)
                         for i, e in enumerate(np.eye(3))])


def fit_sphere(P, rounds=6):
    keep = np.ones(len(P), bool)
    for _ in range(rounds):
        Q = P[keep]
        A = np.c_[2 * Q, np.ones(len(Q))]
        sol = np.linalg.lstsq(A, (Q ** 2).sum(1), rcond=None)[0]
        c = sol[:3]
        r = np.sqrt(sol[3] + c @ c)
        res = np.abs(np.linalg.norm(P - c, axis=1) - r)
        keep = res < max(3 * np.median(res[keep]), 1e-4)
    return c, float(r), float(keep.mean())


def thumb_marks(P, spec):
    """the unevenness of a hand-made thing: a few fixed waves, same for every
    template because it is a function of the place on the head, not the point."""
    rng = np.random.default_rng(spec["seed"])
    out = np.zeros(len(P))
    for wave in spec["waves"]:
        for _ in range(wave["count"]):
            d = rng.normal(size=3); d /= np.linalg.norm(d)
            out += wave["heightM"] / wave["count"] ** 0.5 * np.sin(P @ d * (2 * np.pi / wave["lengthM"]) + rng.uniform(0, 6.283))
    return out


def relief_mask(P, spec):
    """a raised strip (a brow, a fringe of hair) or a sunk spot (a nostril): 0..1 per point, in the common frame."""
    if spec["kind"] == "line":
        m = np.zeros(len(P))
        for sx in ((1, -1) if spec.get("mirror") else (1,)):
            d = _seg_dist(P[:, 0] * sx, P[:, 2], spec["line"])
            m = np.maximum(m, (1 - smooth(spec["halfWidth"] * spec.get("edgeShare", 0.6), spec["halfWidth"], d)) * (1 - smooth(spec["frontUntilY"], spec["frontUntilY"] + 0.01, P[:, 1])))
        return m
    if spec["kind"] == "spot":              # a small round patch in space: a nostril
        m = np.zeros(len(P))
        for sx in ((1, -1) if spec.get("mirror") else (1,)):
            q = np.sqrt((((P - np.array(spec["at"]) * (sx, 1, 1)) / np.array(spec["radius"])) ** 2).sum(1))
            m = np.maximum(m, 1 - smooth(0.6, 1.0, q))
        return m
    if spec["kind"] == "band":
        m = np.ones(len(P))
        for a in spec["masks"]:
            v = _axis(P, a)
            if "lean" in a:                 # the fade's line leans: past `at` on a second axis it moves `per` metres for every metre
                ln = a["lean"]
                v = v - ln["per"] * np.maximum(P[:, "xyz".index(ln["axis"])] - ln.get("at", 0.0), 0.0)
            m = m * smooth(a["from"], a["to"], v)
        return m
    if spec["kind"] == "patch":             # a closed outline drawn on the head's side (y back, z up): hair with no straight edge
        y, z = P[:, 1], P[:, 2]
        d = _inside_dist(y, z, spec["outline"])
        for w in spec.get("edgeWaves", []):  # the edge wanders: a wave moves it out and in along its run
            d = d + w["heightM"] * np.sin((y * w["dir"][0] + z * w["dir"][1]) * (2 * np.pi / w["lengthM"]) + w.get("phase", 0.0))
        m = smooth(0.0, spec["fadeM"], d)
        for a in spec.get("masks", []):
            cut = smooth(a["from"], a["to"], _axis(P, a))
            if "only" in a:                  # the cut holds only in a part of the head (the ear's height, say)
                o = a["only"]
                cut = 1 - (1 - cut) * smooth(o["from"], o["to"], _axis(P, o))
            m = m * cut
        return m
    raise SystemExit("relief: unknown kind")


def _inside_dist(Y, Z, pts):
    """metres from a closed outline's edge: above 0 inside it, below 0 outside (the outline is closed by its first point)."""
    ring = list(pts) + [pts[0]]
    inside = np.zeros(len(Y), dtype=bool)
    for (y0, z0), (y1, z1) in zip(ring[:-1], ring[1:]):
        if z0 == z1:
            continue
        cross = ((z0 > Z) != (z1 > Z)) & (Y < y0 + (Z - z0) * (y1 - y0) / (z1 - z0))
        inside ^= cross
    return np.where(inside, 1.0, -1.0) * _seg_dist(Y, Z, ring)


def strokes(P, spec):
    """the grooves a tool leaves in a strip of clay hair: 0 on a ridge, 1 in a groove, per point (common frame).
    The strokes run back from the face and `angleDeg` down; they bend by `bendM` over every `bendLengthM` of their run.
    With `plane` "front" they lie on the face instead (x across, z up). A stroke is `lengthM` wide: the mesh has to carry
    at least two points across one, or the strokes come out as scattered spots."""
    a = np.radians(spec["angleDeg"])
    if spec.get("plane") == "front":          # a strip on the face (a brow): the strokes run out from the middle line and `angleDeg` up, the same on both sides
        u = np.abs(P[:, 0])
        run = u * np.cos(a) + P[:, 2] * np.sin(a)
        across = -u * np.sin(a) + P[:, 2] * np.cos(a)
    else:
        run = P[:, 1] * np.cos(a) - P[:, 2] * np.sin(a)
        across = P[:, 1] * np.sin(a) + P[:, 2] * np.cos(a)
    across = across + spec.get("bendM", 0.0) * np.sin(run * (2 * np.pi / spec.get("bendLengthM", 0.08)))
    return 0.5 - 0.5 * np.cos(across * (2 * np.pi / spec["lengthM"]))
