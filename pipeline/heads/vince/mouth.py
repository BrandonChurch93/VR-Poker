"""The inside of the mouth, built from numbers (donnie.json "mouth"): two rows of rounded teeth on an arch, the two
gums that hold them, one soft tongue. Nothing here is taken from the template's mesh; build_head.py drops the
template's teeth, gums and tongue and puts these in their place before the lips are settled on the teeth, so the lips
lie on these teeth in every shape. The dark space behind is the head's own lining (mouth_interior), which is not
touched.

Frame: mm, x to his left, y minus to the front, z up from the eye line. Plain numpy; no Blender.

A tooth is one closed rounded block: rings round the row's own line, a point at each end. Across its width it is a
box with rounded corners (|u|^p + |v|^p = 1), so two teeth side by side meet over most of their height and part in a
small notch at the biting edge; each is a little wider than its place, so there is no slot between two teeth. Its
front face lies on the arch, its back slopes (thin at the edge, thick at the neck).

Both tiers are built by the same numbers: film with more rings, rough with fewer. Nothing is thinned afterwards.
"""
import numpy as np


def _sp(v, e):
    return np.sign(v) * np.abs(v) ** e


def _smooth01(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3 - 2 * t)


class Arch:
    """a row's outer face seen from above: a quarter of an ellipse each side of the middle (halfWidthMm across,
    depthMm front to back), then straight back. `inset` sets the whole line that far inside (the lower row)."""

    def __init__(self, half_width, depth, y_front, inset=0.0):
        t = np.linspace(0.0, np.pi / 2, 241)
        x = half_width * np.sin(t); y = y_front + depth * (1 - np.cos(t))
        x = np.concatenate([x, [half_width] * 40]); y = np.concatenate([y, y[-1] + np.arange(1, 41) * 2.0])
        tx = np.gradient(x); ty = np.gradient(y)
        ln = np.hypot(tx, ty); tx /= ln; ty /= ln
        nx, ny = tx * 0 + ty, -tx                                  # outward: to the front at the middle, to the side further back
        x = x - inset * nx; y = y - inset * ny
        self.s = np.concatenate([[0.0], np.cumsum(np.hypot(np.diff(x), np.diff(y)))]) + x[0]
        self.x, self.y, self.nx, self.ny = x, y, nx, ny

    def at(self, s):
        a = np.abs(s); g = np.sign(s) + (s == 0)
        f = lambda v: np.interp(a, self.s, v)
        nx, ny = f(self.nx), f(self.ny)
        ln = np.hypot(nx, ny)
        return g * np.where(a < self.s[0], a, f(self.x)), f(self.y), g * nx / ln, ny / ln


def _outward(V, F, inside):
    """every face turned to look away from `inside` (one point, or one a face)."""
    out = []
    inside = np.asarray(inside, float)
    for k, f in enumerate(F):
        p = V[list(f)]
        n = np.zeros(3)
        for i in range(len(f)):
            n += np.cross(p[i], p[(i + 1) % len(f)])
        c = inside if inside.ndim == 1 else inside[k]
        out.append(tuple(f) if n @ (p.mean(0) - c) >= 0 else tuple(f[::-1]))
    return out


def tooth(arch, s_c, w, h, z_edge, d_edge, d_neck, lean, upper, us, n_ring, pu, pv, wider):
    """one tooth. s_c: its middle along the row; w: its place along the row; h: its height end to end; z_edge: the
    height of its biting edge; d_edge, d_neck: how thick it is there, front to back; lean: mm further in per mm from
    the edge; us: where its rings stand across its width (-1..1, ends not given: they are points)."""
    V = []
    rings = []
    om = (np.arange(n_ring) + 0.5) / n_ring * 2 * np.pi

    def place(u, cz, cn):
        f = (1 - abs(u) ** pu) ** (1 / pu)
        zl = 0.5 * h * f * cz
        e = 0.5 * h + (zl if upper else -zl)                       # how far from the biting edge
        hn = 0.5 * (d_edge + (d_neck - d_edge) * e / h)
        n = -hn + f * hn * cn - lean * e
        s = s_c + 0.5 * w * (1 + wider) * u
        x, y, nx, ny = arch.at(np.array([s]))
        return [float(x[0] + n * nx[0]), float(y[0] + n * ny[0]), z_edge + (e if upper else -e)]
    V.append(place(-1.0, 0.0, 0.0))
    for u in us:
        rings.append(list(range(len(V), len(V) + n_ring)))
        for o in om:
            V.append(place(u, _sp(np.sin(o), 2 / pv), _sp(np.cos(o), 2 / pv)))
    V.append(place(1.0, 0.0, 0.0))
    V = np.array(V)
    F = []
    for j in range(n_ring):
        k = (j + 1) % n_ring
        F.append((0, rings[0][j], rings[0][k]))
        F.append((len(V) - 1, rings[-1][k], rings[-1][j]))
        for a, b in zip(rings[:-1], rings[1:]):
            F.append((a[j], b[j], b[k], a[k]))
    return V, _outward(V, F, V[1:-1].mean(0))


def row(arch, spec, tier, upper):
    """a row of teeth, both sides. Returns points, faces, and each tooth's place: middle along the row, width, edge."""
    t = spec[tier]
    V, F, places = [], [], []
    for side in (1.0, -1.0):
        s0 = 0.0
        for k, (w, h, dz, d_edge, d_neck) in enumerate(spec["teeth"]):
            fine = k < t["fineTeeth"]
            v, f = tooth(arch, side * (s0 + 0.5 * w), w, h, spec["edgeZMm"] + dz, d_edge, d_neck, spec["leanMmPerMm"], upper,
                         t["rings"] if fine else t["ringsBehind"], t["round"] if fine else t["roundBehind"], spec["cornerPower"], spec["roundPower"], spec["widerBy"])
            F += [tuple(i + sum(len(q) for q in V) for i in face) for face in f]
            V.append(v)
            places.append(dict(middleAlongRowMm=round(side * (s0 + 0.5 * w), 2), widthMm=w, edgeZMm=round(spec["edgeZMm"] + dz, 2)))
            s0 += w
    return np.vstack(V), F, places


def gum(arch, spec, row_spec, tier, upper):
    """the gum that holds a row: a bar along the arch from the teeth's necks away from their edges, closed at both ends."""
    g = spec[tier]
    length = sum(t[0] for t in row_spec["teeth"]) + spec["pastLastToothMm"]
    mids = np.cumsum([t[0] for t in row_spec["teeth"]]) - 0.5 * np.array([t[0] for t in row_spec["teeth"]])
    neck = np.array([row_spec["edgeZMm"] + t[2] + (1 if upper else -1) * spec["crownShownShare"] * t[1] for t in row_spec["teeth"]])
    depth = np.array([t[4] for t in row_spec["teeth"]])
    S = np.linspace(-length, length, g["stations"])
    up = 1.0 if upper else -1.0
    loop = g["loop"]                                                  # [share of the tooth's depth inward (0 the front face, 1 the back), mm outward, share of heightMm from the neck]
    V = []
    for s in S:
        zn = float(np.interp(abs(s), mids, neck)); dp = float(np.interp(abs(s), mids, depth))
        x, y, nx, ny = arch.at(np.array([s]))
        for a, o, hsh in loop:
            hh = hsh * spec["heightMm"]
            e = abs(zn + up * hh - row_spec["edgeZMm"])               # from the biting edge, for the lean
            n = -a * dp + o - row_spec["leanMmPerMm"] * e
            V.append([float(x[0] + n * nx[0]), float(y[0] + n * ny[0]), zn + up * hh])
    m = len(loop)
    V = np.array(V)
    F, C = [], []
    for i in range(len(S) - 1):
        c = 0.5 * (V[i * m:(i + 1) * m].mean(0) + V[(i + 1) * m:(i + 2) * m].mean(0))
        for j in range(m):
            k = (j + 1) % m
            F.append((i * m + j, (i + 1) * m + j, (i + 1) * m + k, i * m + k)); C.append(c)
    for i, c in ((0, V[m:2 * m].mean(0)), (len(S) - 1, V[(len(S) - 2) * m:(len(S) - 1) * m].mean(0))):   # the two ends, each closed round a point
        V = np.vstack([V, V[i * m:(i + 1) * m].mean(0)[None]])
        for j in range(m):
            F.append((len(V) - 1, i * m + j, i * m + (j + 1) % m)); C.append(c)
    return V, _outward(V, F, np.array(C))


def tongue(spec, tier):
    """one soft mound: an egg seen from above (tip to the front), highest at its hump, down to the floor all round.
    Returns points, faces, and for each point how far it goes with the tip (1) or the back (0), and how much of it
    stays when the tongue comes out (the foot and the back end stay)."""
    t = spec[tier]
    yt, yc, yb, W = spec["tipYMm"], spec["widestYMm"], spec["backYMm"], spec["halfWidthMm"]
    zf = spec["floorZMm"]
    ys, zs = zip(*spec["topLine"])                                    # [y, z] along the middle, tip to back

    def top(y):
        return np.interp(y, ys, zs)
    V = [[0.0, yc, float(top(yc))]]
    rings = []
    for r in t["rings"]:
        rings.append(list(range(len(V), len(V) + t["round"])))
        for j in range(t["round"]):
            ph = (j + 0.5) / t["round"] * 2 * np.pi
            c, s = np.cos(ph), np.sin(ph)
            y = yc + r * ((yt - yc) * _sp(c, spec["tipRoundPower"]) if c > 0 else (yb - yc) * -c)
            x = r * W * _sp(s, 0.8) * (1 - spec["tipNarrows"] * _smooth01((yc - y) / (yc - yt)))
            z = zf + (float(top(y)) - zf) * (1 - r ** spec["domePower"]) ** (1 / spec["domePower"])
            V.append([x, y, z])
    V.append([0.0, yc, zf])                                           # the foot is closed round this point
    V = np.array(V)
    F = []
    n = t["round"]
    for j in range(n):
        k = (j + 1) % n
        F.append((0, rings[0][j], rings[0][k]))
        for a, b in zip(rings[:-1], rings[1:]):
            F.append((a[j], b[j], b[k], a[k]))
        F.append((len(V) - 1, rings[-1][k], rings[-1][j]))
    inside = np.array([0.0, yc, zf + 1.0])
    front = _smooth01((yt + spec["tipReachMm"] - V[:, 1]) / spec["tipReachMm"])
    stays = _smooth01((V[:, 2] - zf) / spec["footStaysOverMm"]) * _smooth01((yb - V[:, 1]) / spec["backStaysOverMm"])
    # how much of the lower jaw's move each point takes: all of it at the tip, `backShare` from `toYMm` back. The
    # tongue's root hangs on the throat, not on the jaw: with the jaw down its back stays up and its top is seen as a
    # slope rising from behind the lower teeth
    jf = spec.get("jawFollow")
    follows = np.ones(len(V)) if not jf else 1.0 - (1.0 - jf["backShare"]) * _smooth01((V[:, 1] - jf["fromYMm"]) / (jf["toYMm"] - jf["fromYMm"]))
    return V, _outward(V, F, inside), front, stays, follows


def build(M):
    """everything, both tiers. Returns a list of pieces: dict(part, tier, V, F, jaw (does it go with the lower jaw),
    and for the tongue front, stays), and what was built, for the record."""
    pieces = []
    said = {}
    up_arch = Arch(M["arch"]["halfWidthMm"], M["arch"]["depthMm"], M["arch"]["frontYMm"])
    lo_arch = Arch(M["arch"]["halfWidthMm"], M["arch"]["depthMm"], M["arch"]["frontYMm"], inset=M["lower"]["insideTheUpperRowMm"])
    for tier in ("film", "rough"):
        v, f, places = row(up_arch, M["upper"], tier, True)
        pieces.append(dict(part="teeth_upper", tier=tier, V=v, F=f, jaw=False))
        vl, fl, places_l = row(lo_arch, M["lower"], tier, False)
        pieces.append(dict(part="teeth_lower", tier=tier, V=vl, F=fl, jaw=True))
        gu, gfu = gum(up_arch, M["gums"], M["upper"], tier, True)
        gl, gfl = gum(lo_arch, M["gums"], M["lower"], tier, False)
        pieces.append(dict(part="gums", tier=tier, V=gu, F=gfu, jaw=False))
        pieces.append(dict(part="gums", tier=tier, V=gl, F=gfl, jaw=True))
        tv, tf, front, stays, follows = tongue(M["tongue"], tier)
        pieces.append(dict(part="tongue", tier=tier, V=tv, F=tf, jaw=True, front=front, stays=stays, follows=follows))
        tri = lambda F_: int(sum(len(q) - 2 for q in F_))
        said[tier] = dict(upperTeeth=len(M["upper"]["teeth"]) * 2, lowerTeeth=len(M["lower"]["teeth"]) * 2,
                          points=dict(teeth_upper=len(v), teeth_lower=len(vl), gums=len(gu) + len(gl), tongue=len(tv)),
                          triangles=dict(teeth_upper=tri(f), teeth_lower=tri(fl), gums=tri(gfu) + tri(gfl), tongue=tri(tf)))
        if tier == "film":
            x_of = lambda arch, s: float(arch.at(np.array([s]))[0][0])
            said["upperRowSeenFromTheFront"] = dict(
                note="each upper tooth on his left: where its two sides stand off the middle seen from the front, and so how wide it is seen (the row turns away, so the teeth further back are seen narrower)",
                teeth=[dict(alongRowMm=[round(p["middleAlongRowMm"] - 0.5 * p["widthMm"], 1), round(p["middleAlongRowMm"] + 0.5 * p["widthMm"], 1)],
                            xMm=[round(x_of(up_arch, p["middleAlongRowMm"] - 0.5 * p["widthMm"]), 1), round(x_of(up_arch, p["middleAlongRowMm"] + 0.5 * p["widthMm"]), 1)],
                            seenWideMm=round(x_of(up_arch, p["middleAlongRowMm"] + 0.5 * p["widthMm"]) - x_of(up_arch, p["middleAlongRowMm"] - 0.5 * p["widthMm"]), 1))
                       for p in places[:len(M["upper"]["teeth"])]])
    return pieces, said
