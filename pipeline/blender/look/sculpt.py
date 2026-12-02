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
                D[:, 1] += op["depth"] * g
        else:
            raise SystemExit(f"sculpt: unknown op {k}")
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

    def warp(self, P):
        """the skin: the warp, made rigid around each eye so lids still fit a ball."""
        W = self.raw(P)
        for c, r_in, r_out, s, back in self.eyes:
            m = 1 - smooth(r_in, r_out, np.linalg.norm(P - c, axis=1))
            rigid = self.raw(c[None])[0] + back + (P - c) * s
            W = W * (1 - m[:, None]) + rigid * m[:, None]
        if self.late:
            W = W + displace(self.late, P) * self.scale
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
            m = m * smooth(a["from"], a["to"], _axis(P, a))
        return m
    raise SystemExit("relief: unknown kind")
