"""Vince's head: the fine tool work as pictures the head's clay carries (written by the builder from sculpt.json, no hand work).

  skin_normal.jpg   the creases' sharp beds, short tool strokes, the lips' edge: a tangent-space normal map
  skin_colour.jpg   the clay's colour: darker and redder in a crease's bed, the lips, a little red on the cheeks and the nose
  hair_normal.jpg   fine comb lines inside each strand; tiles across the strands
  brow_normal.png   the brow's combed strands; tiles along the brow (the film head only)

The skin's picture is the face seen from the front: u runs with x (his left), v with z (up), over sculpt.json maps.box.
A point of the back of the head is given a place on the picture's flat margin (see uv_skin).
"""
import numpy as np
from PIL import Image


def _seg_dist(P2, pts):
    best = np.full(len(P2), np.inf)
    for a, b in zip(pts[:-1], pts[1:]):
        ab = b - a
        if ab @ ab < 1e-18:
            continue
        t = np.clip(((P2 - a) @ ab) / (ab @ ab), 0, 1)
        best = np.minimum(best, np.linalg.norm(P2 - (a + t[:, None] * ab), axis=1))
    return best


def rounded(pts, times=2):
    """a drawn line's corners cut round (Chaikin), its two ends kept."""
    p = np.asarray(pts, dtype=float)
    for _ in range(times):
        q = [p[0]]
        for a, b in zip(p[:-1], p[1:]):
            q += [0.75 * a + 0.25 * b, 0.25 * a + 0.75 * b]
        q.append(p[-1])
        p = np.array(q)
    return p


def _line_field(X, Z, pts, reach):
    """distance (metres) to a polyline for the picture's points within reach of it; inf elsewhere."""
    out = np.full(X.shape, np.inf)
    lo, hi = pts.min(0) - reach, pts.max(0) + reach
    m = (X >= lo[0]) & (X <= hi[0]) & (Z >= lo[1]) & (Z <= hi[1])
    if m.any():
        out[m] = _seg_dist(np.c_[X[m], Z[m]], pts)
    return out


def _inside(X, Z, poly):
    ins = np.zeros(X.shape, dtype=bool)
    for a, b in zip(poly, np.roll(poly, -1, axis=0)):
        cond = (a[1] > Z) != (b[1] > Z)
        xi = a[0] + (Z - a[1]) * (b[0] - a[0]) / (b[1] - a[1] if b[1] != a[1] else 1e-12)
        ins ^= cond & (X < xi)
    return ins


def uv_skin(xz, behind, box):
    """the skin's place on its picture. xz: metres, front view, as the sculpt saw the point; behind: the point lies behind
    the face (it is put on the side margin, which is flat, so no crease is printed on the back of the head)."""
    x = np.where(behind, np.sign(xz[:, 0] + 1e-12) * np.maximum(np.abs(xz[:, 0]), box["x"] - 0.004), xz[:, 0])
    u = np.clip(0.5 + x / (2 * box["x"]), 0.004, 0.996)
    v = np.clip((xz[:, 1] - box["z"][0]) / (box["z"][1] - box["z"][0]), 0.004, 0.996)
    return np.c_[u, v]


def write(out, SC, lip_z):
    M = SC["maps"]
    box, n = M["box"], M["size"]
    xs = np.linspace(-box["x"], box["x"], n)
    zs = np.linspace(box["z"][1], box["z"][0], n)                 # the picture's first row is the top
    X, Z = np.meshgrid(xs, zs)
    dx, dz = xs[1] - xs[0], zs[0] - zs[1]
    h = np.zeros((n, n))                                          # metres, out of the face when positive
    bed = np.zeros((n, n))
    lines = []
    for g in SC["grooves"]["lines"]:
        if g["name"] in M["notFor"]:
            continue
        for sgn in ((1, -1) if g["both"] else (1,)):
            lines.append((rounded(g["pts"]) * 1e-3 * np.array([sgn, 1]), M["coreWideMm"] * 1e-3, M["coreDeepMm"] * 1e-3 * min(1.0, g["depth"] / 4.0)))
    for g in M["lines"]:
        for sgn in ((1, -1) if g.get("both", True) else (1,)):
            lines.append((rounded(g["pts"]) * 1e-3 * np.array([sgn, 1]), g["w"] * 1e-3, g["depth"] * 1e-3))
    for pts, w, dp in lines:
        d = _line_field(X, Z, pts, 4 * w)
        # a crease runs out to nothing at its two ends
        along = np.minimum(np.hypot(X - pts[0, 0], Z - pts[0, 1]), np.hypot(X - pts[-1, 0], Z - pts[-1, 1]))
        k = np.exp(-(d / w) ** 2) * np.clip(along / 0.006, 0.0, 1.0) ** 0.7
        h -= dp * k
        bed = np.maximum(bed, np.exp(-(d / (1.5 * w)) ** 2) * np.clip(along / 0.006, 0.0, 1.0) * min(1.0, dp / 0.0006))
    # short tool strokes, seeded: the clay was worked with a tool and it shows
    rng = np.random.default_rng(M["strokes"]["seed"])
    st = M["strokes"]
    for i_st in range(st["count"]):
        c = np.array([rng.uniform(-0.1, 0.1), rng.uniform(box["z"][0] + 0.02, box["z"][1] - 0.02)])
        a = rng.uniform(0, np.pi); L = rng.uniform(*st["lengthMm"]) * 1e-3
        pts = np.array([c - 0.5 * L * np.array([np.cos(a), np.sin(a)]), c + 0.5 * L * np.array([np.cos(a), np.sin(a)])])
        w = st["wideMm"] * 1e-3
        deep = st["deepMm"] * 1e-3 * rng.uniform(0.5, 1.0)
        if i_st in st.get("leftOut", []):                           # its numbers are drawn all the same, so every other stroke stays where it was
            continue
        d = _line_field(X, Z, pts, 4 * w)
        h -= deep * np.exp(-(d / w) ** 2)
    # the lips: a low edge all round, and the colour
    L = M["lips"]
    up = np.array(L["upper"], dtype=float) * 1e-3; lo = np.array(L["lower"], dtype=float) * 1e-3
    up = np.r_[up, up[-2::-1] * np.array([-1, 1])]                 # mirrored: his right corner ... middle ... his left corner
    lo = np.r_[lo, lo[-2::-1] * np.array([-1, 1])]
    off = np.array([0.0, lip_z - L["lineZMm"] * 1e-3])
    poly = np.r_[up, lo[::-1]] + off
    ins = _inside(X, Z, poly)
    dl = _line_field(X, Z, np.r_[poly, poly[:1]], 0.012)
    lipm = np.where(ins, np.clip(dl / (L["softMm"] * 1e-3), 0, 1), 0.0)
    h += L["edgeHighMm"] * 1e-3 * lipm
    # everything fades to flat at the picture's sides and its bottom, where the back of the head and the neck are put
    fade = np.clip((box["x"] - 0.012 - np.abs(X)) / 0.008, 0, 1) * np.clip((Z - box["z"][0] - 0.006) / 0.008, 0, 1) * np.clip((box["z"][1] - 0.004 - Z) / 0.006, 0, 1)
    h *= fade; bed *= fade; lipm = lipm * fade
    gx = np.gradient(h, axis=1) / dx
    gz = -np.gradient(h, axis=0) / dz                              # rows run downward
    s = M["normalStrength"]
    nrm = np.stack([-gx * s, -gz * s, np.ones_like(h)], axis=-1)
    nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)
    Image.fromarray(np.clip((nrm * 0.5 + 0.5) * 255 + 0.5, 0, 255).astype(np.uint8)).save(f"{out}/skin_normal.png")
    col = np.ones((n, n, 3))
    C = M["colour"]
    col *= 1 - bed[..., None] * np.array(C["bed"])[None, None]
    col *= 1 - lipm[..., None] * (1 - np.array(L["tint"]))[None, None]
    for sp in C["spots"]:
        for sgn in (1, -1):
            c = np.array(sp["c"]) * 1e-3 * np.array([sgn, 1])
            k = np.exp(-(np.hypot(X - c[0], Z - c[1]) / (sp["r"] * 1e-3)) ** 2) * fade
            col *= 1 - k[..., None] * (1 - np.array(sp["tint"]))[None, None]
            if sp["c"][0] == 0:
                break
    # headroom: a tint may make the clay paler than its own colour. The picture holds the colour over C["headroom"] (in
    # light, not in the picture's own steps) and finish_head.py makes the points under it that much brighter, so a
    # tint of 1 is the same clay as before.
    hr = C.get("headroom", 1.0)
    if hr != 1.0:
        lin = np.where(col <= 0.04045, col / 12.92, ((col + 0.055) / 1.055) ** 2.4) / hr
        col = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - 0.055)
    Image.fromarray(np.clip(col * 255 + 0.5, 0, 255).astype(np.uint8)).save(f"{out}/skin_colour.png")
    # the hair: fine comb lines, the same all along a strand; the picture tiles across tileStrands strands
    Hm = M["hair"]
    nu = Hm["size"]
    rng = np.random.default_rng(Hm["seed"])
    u = (np.arange(nu) + 0.5) / nu
    hh = np.zeros(nu)
    k_lines = Hm["linesATile"]
    centres = (np.arange(k_lines) + rng.uniform(-0.3, 0.3, k_lines)) / k_lines
    for c, a, w in zip(centres, rng.uniform(0.4, 1.0, k_lines), rng.uniform(0.6, 1.3, k_lines)):
        d = np.abs(((u - c + 0.5) % 1.0) - 0.5) * Hm["tileWideMm"]            # mm, round the tile
        hh -= a * Hm["deepMm"] * np.exp(-(d / (w * Hm["wideMm"])) ** 2)
    g = np.gradient(np.r_[hh[-1], hh, hh[0]])[1:-1] / (Hm["tileWideMm"] / nu)   # mm per mm
    nh = np.stack([-g * Hm["strength"], np.zeros(nu), np.ones(nu)], axis=-1)
    nh /= np.linalg.norm(nh, axis=-1, keepdims=True)
    Image.fromarray(np.repeat(np.clip((nh * 0.5 + 0.5) * 255 + 0.5, 0, 255).astype(np.uint8)[None], 8, axis=0)).save(f"{out}/hair_normal.png")
    # the brow: rounded strands side by side, the same all along a strand; the picture tiles along the brow
    Bm = M["brow"]
    nb = Bm["size"]
    rngb = np.random.default_rng(Bm["seed"])
    wb = 1.0 + rngb.uniform(-0.22, 0.22, Bm["strands"])
    eb = np.r_[0.0, np.cumsum(wb) / wb.sum()]
    ub = (np.arange(nb) + 0.5) / nb
    hb = np.zeros(nb)
    for e0, e1, a in zip(eb[:-1], eb[1:], rngb.uniform(0.6, 1.0, Bm["strands"])):
        inside = (ub >= e0) & (ub < e1)
        hb[inside] = a * Bm["deepMm"] * np.sin(np.pi * (ub[inside] - e0) / (e1 - e0)) ** Bm["round"]
    gb = np.gradient(np.r_[hb[-1], hb, hb[0]])[1:-1] / (Bm["strands"] * Bm["pitchMm"] / nb)   # mm per mm
    nbm = np.stack([-gb * Bm["strength"], np.zeros(nb), np.ones(nb)], axis=-1)
    nbm /= np.linalg.norm(nbm, axis=-1, keepdims=True)
    Image.fromarray(np.repeat(np.clip((nbm * 0.5 + 0.5) * 255 + 0.5, 0, 255).astype(np.uint8)[None], 8, axis=0)).save(f"{out}/brow_normal.png")
    return {"skin": {"size": n, "lines": len(lines), "strokes": st["count"] - len(st.get("leftOut", [])), "lipsInsidePixels": int(ins.sum())}, "hair": {"size": [nu, 8], "linesATile": k_lines},
            "brow": {"size": [nb, 8], "strands": Bm["strands"], "steepestMmPerMm": round(float(np.abs(gb).max()), 3)}}
