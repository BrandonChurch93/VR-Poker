# The inside of the mouth, authored once: two gum arches, 24 separate teeth, a tongue with its shapes,
# and the rings of the dark red hollow. One script, both tiers, no input file.
#
#   .tools/blender/blender --background --python pipeline/mouth/make_piece.py -- [out folder]
#   (it also runs as `python3 pipeline/mouth/make_piece.py [out folder]`; the geometry is the same numbers,
#    Blender adds the .blend to look at.)
#
# Writes <out>/piece.film.npz, <out>/piece.rough.npz and <out>/piece.json (counts). Default out: pipeline/mouth/built.
#
# The piece's own frame (millimetres at a grown man's size; fit_mouth.py sizes and places it on each head):
#   origin = the middle of the upper front teeth's biting edge, on their front face, jaw shut
#   +x = the man's left, +y = up, +z = out of the mouth (forward)
# Every point carries: part (1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 the hollow), a colour (linear),
# jaw (0 stays with the skull, 1 rides the jaw) and, for the hollow, its ring and its place round the ring.
import sys, os, json, math
import numpy as np

TIERS = ("film", "rough")
SEED = 7

# ---- the two arches -----------------------------------------------------------------------------------------
# A tooth row is an ellipse quarter each side: x = A sin t, z = z0 - B (1 - cos t); the front faces lie on it.
UP = dict(A=27.0, B=36.0, z0=0.0)
LO = dict(A=24.5, B=33.0, z0=-2.6)

# name, width along the row, crown height, thickness front to back, kind, biting edge's y
UP_TEETH = [("central", 8.6, 10.6, 7.0, "incisor", 0.0), ("lateral", 6.7, 9.2, 6.2, "incisor", 0.8),
            ("canine", 7.6, 10.2, 7.8, "canine", -0.2), ("premolar1", 7.0, 8.4, 8.8, "premolar", 0.9),
            ("premolar2", 6.7, 7.8, 8.8, "premolar", 1.1), ("molar1", 10.0, 7.4, 10.6, "molar", 1.2)]
LO_TEETH = [("central", 5.4, 9.0, 5.8, "incisor", 1.6), ("lateral", 5.9, 9.4, 6.1, "incisor", 1.5),
            ("canine", 6.9, 10.6, 7.0, "canine", 1.7), ("premolar1", 7.0, 8.4, 7.6, "premolar", 1.0),
            ("premolar2", 7.1, 7.9, 8.0, "premolar", 1.1), ("molar1", 11.0, 7.4, 10.2, "molar", 1.2)]
GAP = 0.35  # between neighbours along the row

# colours, linear
TOOTH = np.array([0.86, 0.90, 0.99]); TOOTH_NECK = np.array([0.60, 0.55, 0.50]); TOOTH_BETWEEN = 0.62
LOWER_BETWEEN = None  # `--lowerBetween <v>`: on film the lower row's side faces are shaded to v in place of TOOTH_BETWEEN (trial, B4636)
GUM = np.array([0.42, 0.115, 0.105]); GUM_EDGE = np.array([0.30, 0.07, 0.065])
TONGUE = np.array([0.36, 0.085, 0.085]); TONGUE_ROOT = np.array([0.16, 0.03, 0.03])
HOLLOW_LIP = np.array([0.30, 0.055, 0.05]); HOLLOW_MID = np.array([0.17, 0.028, 0.025]); HOLLOW_THROAT = np.array([0.012, 0.002, 0.002])


def smooth(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def shade_depth(z):
    """What the mouth's own shadow takes off a colour, by how far back the point is (no light gets in there)."""
    return 1.0 - 0.72 * smooth(-4.0, -46.0, -np.asarray(z, float) * -1.0) if False else 1.0 - 0.72 * smooth(4.0, 46.0, -np.asarray(z, float))


class Arch:
    def __init__(self, A, B, z0):
        self.A, self.B, self.z0 = A, B, z0
        t = np.linspace(0, math.pi * 0.62, 4000)
        x = A * np.sin(t); z = z0 - B * (1 - np.cos(t))
        s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(z)))])
        self.t, self.s = t, s

    def at(self, s):
        """Place, tangent (toward the man's left / the back) and outward normal at signed run s along the row."""
        sign = 1.0 if s >= 0 else -1.0
        t = np.interp(abs(s), self.s, self.t)
        p = np.array([sign * self.A * math.sin(t), 0.0, self.z0 - self.B * (1 - math.cos(t))])
        tan = np.array([self.A * math.cos(t), 0.0, -sign * self.B * math.sin(t)]); tan /= np.linalg.norm(tan)
        if sign < 0:
            tan = np.array([self.A * math.cos(t), 0.0, self.B * math.sin(t)]); tan /= np.linalg.norm(tan)
        nor = np.array([-tan[2], 0.0, tan[0]])  # outward: forward at the middle
        if nor[2] < 0 and abs(s) < 1e-6:
            nor = -nor
        # make sure it points away from the row's inside
        inside = np.array([0.0, 0.0, self.z0 - self.B]) - p
        if np.dot(nor, inside) > 0:
            nor = -nor
        return p, tan, nor


class Mesh:
    def __init__(self):
        self.v, self.f, self.part, self.col, self.jaw, self.ring, self.turn, self.tag, self.q = [], [], [], [], [], [], [], [], []

    def add(self, pts, part, cols, jaw, ring=-1, turn=None, tag=0, q=None):
        base = len(self.v)
        pts = np.asarray(pts, float).reshape(-1, 3)
        cols = np.broadcast_to(np.asarray(cols, float), (len(pts), 3))
        turn = np.zeros(len(pts)) if turn is None else np.broadcast_to(turn, (len(pts),))
        q = np.zeros(len(pts)) if q is None else np.broadcast_to(q, (len(pts),))
        for i in range(len(pts)):
            self.v.append(pts[i]); self.part.append(part); self.col.append(cols[i]); self.jaw.append(jaw)
            self.ring.append(ring); self.turn.append(turn[i]); self.tag.append(tag); self.q.append(q[i])
        return base

    def quad_band(self, a, b, n, closed=True, flip=False):
        """Triangles between two rows of n points starting at a and b."""
        m = n if closed else n - 1
        for i in range(m):
            j = (i + 1) % n
            t1, t2 = (a + i, a + j, b + j), (a + i, b + j, b + i)
            if flip:
                t1, t2 = t1[::-1], t2[::-1]
            self.f.append(t1); self.f.append(t2)

    def fan(self, ring, n, centre, flip=False):
        for i in range(n):
            t = (ring + i, ring + (i + 1) % n, centre)
            self.f.append(t[::-1] if flip else t)


# ---- one tooth ----------------------------------------------------------------------------------------------
PROFILE = {  # v from the neck (0) to the biting edge (1): share of width, share of thickness
    "incisor": dict(v=[-0.14, 0.12, 0.45, 0.80, 0.95, 1.0], w=[0.70, 0.80, 0.96, 1.00, 0.93, 0.80], d=[0.80, 0.95, 0.78, 0.46, 0.28, 0.16], e=3.2),
    "canine": dict(v=[-0.14, 0.12, 0.45, 0.72, 0.90, 1.0], w=[0.72, 0.84, 1.00, 0.90, 0.58, 0.22], d=[0.80, 0.96, 0.94, 0.72, 0.46, 0.20], e=2.4),
    "premolar": dict(v=[-0.14, 0.12, 0.45, 0.78, 0.93, 1.0], w=[0.78, 0.88, 1.00, 0.98, 0.86, 0.62], d=[0.78, 0.92, 1.00, 0.96, 0.82, 0.58], e=2.6),
    "molar": dict(v=[-0.14, 0.12, 0.45, 0.78, 0.93, 1.0], w=[0.84, 0.92, 1.00, 0.99, 0.90, 0.70], d=[0.82, 0.94, 1.00, 0.97, 0.86, 0.64], e=3.0),
}
# `--upperCanineBlunt` (B3003 (2), Vince's trial VT31): the upper canine without its point: its width at the biting edge 0.66 of the crown's in place of
# 0.22 (between an incisor's 0.80 and a premolar's 0.62), and on rough its corners level with its middle. `--upperBackSquare` (trial VT32): rough's upper
# premolars and molar keep their width to the edge and stand a gap's width apart on their front face, as rough's front teeth do, in place of a front face
# 0.92 of the width that narrows to 0.46 at the edge (the dark upright slits of m85 and m93). Without the options the piece is point for point as it was.
CANINE_BLUNT = dict(v=[-0.14, 0.12, 0.45, 0.72, 0.90, 1.0], w=[0.72, 0.84, 1.00, 0.97, 0.88, 0.66], d=[0.80, 0.96, 0.94, 0.72, 0.46, 0.20], e=2.8)
UPPER_CANINE_BLUNT = False
UPPER_BACK_SQUARE = False
# `--upperBackEdge 0.9` (B3261 (2), the greatest step of the upper row's edge; Vince's trial VT57): the upper premolars' and molar's width at the biting edge
# as a share of the crown's, on both tiers, in place of 0.62 and 0.70 (film) and 0.80 of those (rough): with `--upperEdgeLean` the leant edges of two
# neighbours then nearly meet and the row's lower line has no stair at each gap. Without the option the piece is point for point as it was.
UPPER_BACK_EDGE = None
# `--upperBackEdgeDepth 0.22` (Vince's trial VT58): the same teeth's thickness at the biting edge as a share of the crown's, in place of 0.58 and 0.64 (a
# canine's is 0.20). MEASURED on VT56's film piece from 46 degrees to the side: a back tooth's edge ring is 5 to 6 mm deep, its lowest corner draws the
# tooth's whole lower line level (within 1 mm) and the lean of `--upperEdgeLean` shows only as a stair of 1.3 to 2.3 mm at each gap.
UPPER_BACK_EDGE_DEPTH = None
# `--upperEdgeEven` (Vince's trial VT59): the upper teeth's biting edges stand at their list's own y, without the 0.28 mm each way that every tooth's edge
# is given below, so that with `--upperEdgeLean` two neighbours' leant edges meet. The scatter's numbers are still drawn, so nothing else moves.
UPPER_EDGE_EVEN = False
# `--lowerGumMid <n>` (B3411 (2), Sal's trials GM1 with 1 and GM2 with 2; for the three men alike when carried): on film the lower gum's section gets n more
# points evenly between its two necks (under the teeth's roots), so that no edge of the gum's under face runs the tooth's whole depth: jawOpen moves the
# lower gum's front more than its back, and an edge 11.3 mm long parted its two ends 3.15 mm on Sal's film at the lower lip (pieceedge.py, bar 3.0 mm).
# Rough's section is not changed. Without the option the piece is built as it was.
LOWER_GUM_MID = 0
# `--upperSide lateral:8.0,canine:9.1,premolar1:9.3,molar1:11.95` (B3333 (2), Vince's trial VT60): the upper row's side teeth by name with their widths
# along the row, the central kept as it is; a tooth not named is left out of the row (here premolar2), so that fewer, wider teeth stand on the same arc
# (the widths' sum with the gaps is the six teeth's: 38.35 + 5 gaps of 0.35 against 38.0 + 6). `--upperCrown` and `--upperEdgeY` then want one number a
# tooth that is left. UP_LEFT_OUT holds (place in the row, the tooth) of each tooth left out: build() makes it into a mesh that is thrown away, so the
# other teeth's small scatter is drawn as it was and nothing else moves. Without the option the piece is point for point as it was.
UP_LEFT_OUT = []
# `--lowerEdgeY -0.1,0.7,1.3,1.0,1.1,1.2` (B3003 (2), Vince's lower row: "the lower row's top line evened and bowed with the lip"): the biting edge's y of
# the lower row's six teeth a side, the central first, in place of LO_TEETH's own (1.6, 1.5, 1.7, 1.0, 1.1, 1.2: a level line), and each lower crown leant
# along the line through its neighbours' edges (y more by the slope times the place along the row), so that the tops make one line and not a stair. The gum
# reads the same list. LOWER_EDGE_LINE is that line as (run, y) pairs, the man's right end first. Without the option the piece is point for point as it was.
LOWER_EDGE_LINE = None


def lower_slope(s):
    """The slope (mm of y a mm of run) of the lower row's edge line at the tooth whose middle stands at run s."""
    i = min(range(len(LOWER_EDGE_LINE)), key=lambda k: abs(LOWER_EDGE_LINE[k][0] - s))
    lo, hi = LOWER_EDGE_LINE[max(i - 1, 0)], LOWER_EDGE_LINE[min(i + 1, len(LOWER_EDGE_LINE) - 1)]
    return (hi[1] - lo[1]) / (hi[0] - lo[0])
# `--upperEdgeLean` (B3261 (2), B3269 (2), Vince's upper row: "the edge moves in stairs", "the edge is stepped tooth by tooth with square corners"): with
# `--upperEdgeY`, each upper crown is leant along the line through its neighbours' edges, as `--lowerEdgeY` leans the lower crowns, so that the biting
# edges make one line and not a stair. UPPER_EDGE_LINE is that line as (run, y) pairs, the man's right end first. Without the option the piece is point
# for point as it was.
UPPER_EDGE_LINE = None


def upper_slope(s):
    """The slope (mm of y a mm of run) of the upper row's edge line at the tooth whose middle stands at run s."""
    i = min(range(len(UPPER_EDGE_LINE)), key=lambda k: abs(UPPER_EDGE_LINE[k][0] - s))
    lo, hi = UPPER_EDGE_LINE[max(i - 1, 0)], UPPER_EDGE_LINE[min(i + 1, len(UPPER_EDGE_LINE) - 1)]
    return (hi[1] - lo[1]) / (hi[0] - lo[0])
ROUGH_ROWS = {"incisor": [0, 3, 5], "canine": [0, 2, 5], "premolar": [0, 3, 5], "molar": [0, 3, 5]}


def tooth(mesh, arch, s, spec, upper, tier, rng, front):
    name, w, h, d, kind, edge_y = spec
    # small differences, the same every build
    w = w * (1 + rng.uniform(-0.035, 0.035)); h = h * (1 + rng.uniform(-0.05, 0.04)); edge_y = edge_y + rng.uniform(-0.28, 0.28) * (0.0 if upper and UPPER_EDGE_EVEN else 1.0)
    yaw = math.radians(rng.uniform(-4.5, 4.5)); lean = math.radians(rng.uniform(-2.5, 2.5)); push = rng.uniform(-0.3, 0.25)
    tint = 1 + rng.uniform(-0.04, 0.03)
    p0, tan, nor = arch.at(s)
    up = 1.0 if upper else -1.0  # the neck is above the edge on the upper row
    prof = CANINE_BLUNT if (upper and kind == "canine" and UPPER_CANINE_BLUNT) else PROFILE[kind]
    wide = upper and kind in ("premolar", "molar") and UPPER_BACK_EDGE is not None
    if wide:
        prof = dict(prof, w=prof["w"][:4] + [0.5 * (prof["w"][3] + UPPER_BACK_EDGE), UPPER_BACK_EDGE])
    if upper and kind in ("premolar", "molar") and UPPER_BACK_EDGE_DEPTH is not None:
        prof = dict(prof, d=prof["d"][:4] + [0.5 * (prof["d"][3] + UPPER_BACK_EDGE_DEPTH), UPPER_BACK_EDGE_DEPTH])
    square = tier == "rough" and upper and not front and UPPER_BACK_SQUARE
    rows = list(range(6)) if tier == "film" else ROUGH_ROWS[kind]
    if tier == "rough" and not front:
        rows = [0, 3, 5] if kind != "molar" else [0, 5]
    n = (12 if front else 10) if tier == "film" else (5 if front else 4)
    five = tier == "rough" and front  # a rough front tooth has a point in the middle of its front face, so that the gaps are drawn in colour
    part = 1 if upper else 2
    rings = []
    cy, sy = math.cos(yaw), math.sin(yaw)
    for r in rows:
        v = prof["v"][r]; fw = prof["w"][r] * w * 0.5; fd = prof["d"][r] * d
        if five:  # no taper to the neck (rough's gum has too few points to fill it); neighbours stay within a pixel of each other at the biting edge
            fw = ((0.97 if kind == "incisor" else 0.94) if r == rows[-1] else 1.0) * w * 0.5
        elif square:  # `--upperBackSquare`: no taper to the neck or to the edge, as a rough front tooth above
            fw = (0.94 if r == rows[-1] else 1.0) * w * 0.5
        elif tier == "rough" and r == rows[-1] and kind in ("incisor", "premolar", "molar") and not wide:
            fw *= 0.80  # with few rows the crown's corners are cut harder, so that each edge reads rounded
        pts, cols = [], []
        for k in range(n):
            if tier == "film":
                ang = 2 * math.pi * (k + 0.5) / n
                ca, sa = math.cos(ang), math.sin(ang)
                e = prof["e"]
                a = fw * math.copysign(abs(ca) ** (2 / e), ca)
                b = 0.5 * fd * math.copysign(abs(sa) ** (2 / e), sa)
            elif five:
                ca, sa = (1, 0, -1, -1, 1)[k], (1, 1, 1, -1, -1)[k]
                a = (fw + (0.5 * GAP + 0.05 if r != rows[-1] and k != 3 and k != 4 else 0.0)) * ca * (1.0 if k < 3 else 0.80)
                b = 0.5 * fd * sa + (0.3 if k == 1 else 0.0)
            else:
                a = (fw + (0.5 * GAP if square and r != rows[-1] else 0.0)) * (1, -1, -1, 1)[k] * ((1.0 if square else 0.92) if k in (0, 1) else 0.80)
                b = 0.5 * fd * (1, 1, -1, -1)[k]
                ca, sa = (1, -1, -1, 1)[k], (1, 1, -1, -1)[k]
            # the front face stays near the row's line; the edge of a front tooth sits toward the front
            bulge = 0.45 * math.sin(math.pi * min(max(v, 0), 1)) if kind in ("incisor", "canine") else 0.25 * math.sin(math.pi * min(max(v, 0), 1))
            b_centre = -0.5 * fd + bulge - (1 - prof["d"][r]) * d * (0.18 if kind in ("incisor", "canine") else 0.0) + push
            la, lb = a * cy - (b + b_centre) * sy, a * sy + (b + b_centre) * cy
            y = edge_y + up * (1 - v) * h
            if not upper and LOWER_EDGE_LINE is not None:
                y += lower_slope(s) * la  # `--lowerEdgeY`: the crown leans along the row's edge line
            if upper and UPPER_EDGE_LINE is not None:
                y += upper_slope(s) * la  # `--upperEdgeLean`: the crown leans along the row's edge line
            if five and r == rows[-1] and kind == "canine" and k != 1 and not (upper and UPPER_CANINE_BLUNT):
                y += up * 0.9  # the canine keeps its point: its corners sit higher than its middle
            lb += (1 - v) * h * math.tan(lean) * 0.5
            pts.append(p0 + tan * la + nor * lb + np.array([0, y, 0]))
            neck = smooth(0.0, 0.5, v)
            c = (TOOTH_NECK + (TOOTH - TOOTH_NECK) * neck) * tint
            side = abs(ca)  # 1 at the two sides that face the neighbours
            if five:
                c = c * (0.52 if side else 1.0)  # the gap between two crowns, drawn in colour
            else:
                c = c * (1 - (1 - (LOWER_BETWEEN if (LOWER_BETWEEN is not None and not upper and tier == "film") else TOOTH_BETWEEN)) * smooth(0.55, 1.0, side) * (0.6 + 0.4 * (1 - neck)))
            if sa < 0:
                c = c * 0.78  # the face toward the tongue
            cols.append(c * shade_depth(pts[-1][2]))
        rings.append(mesh.add(pts, part, np.array(cols), 0.0 if upper else 1.0))
    for a, b in zip(rings[:-1], rings[1:]):
        mesh.quad_band(a, b, n, flip=not upper)
    # the cap over the biting edge
    last = rings[-1]
    if tier == "film":
        ring_pts = np.array(mesh.v[last:last + n]); cen = ring_pts.mean(0) + np.array([0, -up * 0.22, 0])
        c = mesh.add([cen], part, np.array(mesh.col[last:last + n]).mean(0), 0.0 if upper else 1.0)
        mesh.fan(last, n, c, flip=not upper)
    else:
        for j in range(1, n - 1):
            t = (last, last + j, last + j + 1)
            mesh.f.append(t if upper else t[::-1])
    return w


def row_runs(teeth):
    """Signed runs along the row of each tooth's middle, the man's left first then his right; and the boundaries."""
    runs, s = [], GAP * 0.5
    for spec in teeth:
        runs.append(s + spec[1] * 0.5); s += spec[1] + GAP
    return runs, s


# ---- gums ---------------------------------------------------------------------------------------------------
def gum(mesh, arch, teeth, upper, tier):
    up = 1.0 if upper else -1.0
    runs, end = row_runs(teeth)
    # stations along the row: each tooth's two sides and its middle on film; sides only on rough
    stations = []  # (run, neck height there, tooth thickness there, edge y)
    bounds = [0.0]
    s = GAP * 0.5
    for spec in teeth:
        bounds.append(s + spec[1] + GAP * 0.5); s += spec[1] + GAP
    for i, spec in enumerate(teeth):
        lo, hi = bounds[i], bounds[i + 1]
        if tier == "film":
            stations += [(lo, spec, True), ((lo + hi) / 2, spec, False)]
        else:
            stations += [(lo, spec, True)] if i % 2 == 0 or i == 0 else []
            if i in (0, 2):
                stations += [((lo + hi) / 2, spec, False)]
    stations.append((bounds[-1], teeth[-1], True))
    stations.append((bounds[-1] + 5.0, teeth[-1], True))  # past the last tooth
    both = [(-r, sp, b) for (r, sp, b) in reversed(stations) if r > 0] + stations
    # the middle station is at run 0 with the first tooth's numbers
    rows = []
    jaw = 0.0 if upper else 1.0
    for run, spec, between in both:
        name, w, h, d, kind, edge_y = spec
        p0, tan, nor = arch.at(run)
        # the gum comes down between the teeth on film; rough has too few stations to hold that line, and a gum drawn
        # down over the crowns there stood as a band between the lip and the row (B1383 (2) (i))
        neck = edge_y + up * (h - ((1.6 if between else 0.2) if tier == "film" else 0.2))
        top = edge_y + up * (h + 5.0)
        sect = [(2.2, top + up * 1.5), (2.5, top - up * 3.5), (0.9, neck), (-d - 0.9, neck + up * 0.6), (-d - 3.2, top - up * 3.0), (-d - 5.5, top + up * 2.0)]
        if tier == "rough":
            sect = [sect[0], sect[2], sect[3], sect[5]]
        mid = LOWER_GUM_MID and tier == "film" and not upper
        if mid:
            n = LOWER_GUM_MID; sect = sect[:3] + [(sect[2][0] + (sect[3][0] - sect[2][0]) * q / (n + 1), sect[2][1] + (sect[3][1] - sect[2][1]) * q / (n + 1)) for q in range(1, n + 1)] + sect[3:]
        pts = [p0 + nor * a + np.array([0, y, 0]) for a, y in sect]
        cols = []
        for k, (a, y) in enumerate(sect):
            edge = k in ((tuple(range(2, 4 + (LOWER_GUM_MID if mid else 0)))) if tier == "film" else (1, 2))
            c = GUM_EDGE if (edge and between) else GUM
            cols.append(c * shade_depth(pts[k][2]) * (0.8 if a < -d else 1.0))
        rows.append(mesh.add(pts, 4, np.array(cols), jaw))
    m = len(sect)
    for a, b in zip(rows[:-1], rows[1:]):
        mesh.quad_band(a, b, m, closed=False, flip=not upper)
    # close the two ends
    for end_row, fl in ((rows[0], False), (rows[-1], True)):
        for k in range(1, m - 1):
            t = (end_row, end_row + k, end_row + k + 1)
            mesh.f.append(t if (fl != (not upper)) else t[::-1])


# ---- the tongue ---------------------------------------------------------------------------------------------
# stations from the tip to the root, in the lower row's frame: z, the middle's y, width, thickness
TONGUE_ST = [(-9.0, -3.2, 9.0, 3.0), (-11.5, -2.6, 15.0, 6.0), (-16.0, -1.6, 20.5, 8.5), (-22.0, -0.4, 24.5, 10.5), (-29.0, 0.8, 27.0, 11.5),
             (-36.0, 1.6, 28.0, 12.0), (-43.0, 1.4, 27.5, 12.0), (-50.0, -0.8, 25.0, 11.5), (-56.0, -5.0, 21.0, 10.0), (-60.0, -10.0, 16.0, 8.0)]


# TONGUE_RING (B2303 (3): "add points to its ring on film ...; on rough spend the 25 spare on the top of the ring"): off
# unless `--tongueRound` is given, and without it the piece is built point for point as it was. With it a ring is
# {tier: (pieces over the top from side to side, points under)}: the top's points stand at even steps along the top's
# own curve (not at even angles, which leave the top one long piece and crowd the sides), the under side, which no view
# shows, keeps few; the top is a plain half ellipse (the even-angle ring's powers 0.8 and 0.9 make it a box: level within
# 0.5 mm over 16 mm of its 28); the groove is a bell TONGUE_GROOVE (mm deep, mm wide) and not the middle point alone,
# whole as far back as q 0.6 (the stations that stand highest, which the front view shows) and gone at q 0.95.
TONGUE_RING = None
TONGUE_ROUND = {"film": (16, 7), "rough": (10, 3)}
TONGUE_GROOVE = (1.0, 2.5)
TONGUE_BELL = False  # `--tongueGroove`: the bell groove, a trial of its own (B2330 (4)); `--tongueRound` alone keeps the groove as it was


def tongue_angles(tier, w, th):
    top, under = TONGUE_RING[tier]
    a = np.linspace(0.0, math.pi, 721)
    x = 0.5 * w * np.cos(a); y = 0.5 * th * np.sin(a)
    s = np.concatenate([[0.0], np.cumsum(np.hypot(np.diff(x), np.diff(y)))])
    up = np.interp(np.linspace(0.0, s[-1], top + 1), s, a)
    up[top // 2] = math.pi / 2  # the middle point stands on the middle line
    return list(up) + [math.pi + math.pi * (k + 1) / (under + 1) for k in range(under)]


def tongue(mesh, tier):
    st = TONGUE_ST if tier == "film" else [TONGUE_ST[i] for i in (0, 2, 4, 6, 9)]
    n = 12  # both tiers: with eight round, rough's top read from the seat as a flat plate with a creased edge (B1567 (5))
    if TONGUE_RING:
        n = TONGUE_RING[tier][0] + 1 + TONGUE_RING[tier][1]
    rows = []
    for i, (z, y, w, th) in enumerate(st):
        q = (TONGUE_ST[0][0] - z) / (TONGUE_ST[0][0] - TONGUE_ST[-1][0])
        pts, cols = [], []
        angs = tongue_angles(tier, w, th) if TONGUE_RING else None
        for k in range(n):
            ang = angs[k] if TONGUE_RING else 2 * math.pi * k / n  # 0 = the man's left side, pi/2 = top
            ca, sa = math.cos(ang), math.sin(ang)
            x = 0.5 * w * math.copysign(abs(ca) ** 0.8, ca)
            yy = y + LO_Y0 + 0.5 * th * (math.copysign(abs(sa) ** 0.9, sa) if sa > 0 else 0.55 * sa)
            if TONGUE_RING:
                x = 0.5 * w * ca
                yy = y + LO_Y0 + 0.5 * th * (sa if sa > 0 else 0.55 * sa)
                if sa > 0 and TONGUE_BELL:
                    yy -= TONGUE_GROOVE[0] * math.exp(-(x / TONGUE_GROOVE[1]) ** 2) * (1 - smooth(0.6, 0.95, q))
                elif sa > 0.5:
                    yy -= 0.7 * math.exp(-(x / 3.0) ** 2) * (1 - q)  # the groove as it was (B2330 (4): one change a trial)
            elif sa > 0.5:
                yy -= 0.7 * math.exp(-(x / 3.0) ** 2) * (1 - q)  # the groove down the middle
            pts.append([x, yy, z + LO["z0"]])
            c = TONGUE + (TONGUE_ROOT - TONGUE) * smooth(0.45, 1.0, q)
            c = c * (1.0 if sa > -0.2 else 0.6)
            if tier == "rough":
                c = c * (0.34 + 0.66 * max(sa, 0.0) ** 1.6) * 1.12  # rough has too few points to be lit round: the top's fall to the sides is drawn
            cols.append(c * shade_depth(z + LO["z0"]) ** 0.6)
        rows.append(mesh.add(pts, 3, np.array(cols), 1.0, q=q))
    for a, b in zip(rows[:-1], rows[1:]):
        mesh.quad_band(a, b, n, flip=False)
    tip = np.array(mesh.v[rows[0]:rows[0] + n]).mean(0) + np.array([0, 0.2, 1.6])
    c = mesh.add([tip], 3, TONGUE * shade_depth(tip[2]) ** 0.6, 1.0, q=0.0)
    mesh.fan(rows[0], n, c, flip=True)
    root = np.array(mesh.v[rows[-1]:rows[-1] + n]).mean(0)
    c = mesh.add([root], 3, TONGUE_ROOT * 0.5, 1.0, q=1.0)
    mesh.fan(rows[-1], n, c, flip=False)


LO_Y0 = 0.0  # the lower row's frame is the upper row's (its biting edges are written in the same y)


def tongue_shapes(v, part, q):
    """The tongue's shapes as steps in the jaw's frame (mm), one array a shape."""
    n = len(v); out = {}
    t = part == 3
    tip = np.where(t, np.clip(1 - q / 0.42, 0, 1) ** 1.5, 0.0)
    mid = np.where(t, np.exp(-((q - 0.45) / 0.22) ** 2), 0.0)
    back = np.where(t, np.exp(-((q - 0.72) / 0.2) ** 2), 0.0)
    whole = np.where(t, 1.0, 0.0)
    z3 = np.zeros((n, 3))
    def mk(dy, dz, dx_scale=None):
        d = z3.copy(); d[:, 1] = dy; d[:, 2] = dz
        if dx_scale is not None:
            d[:, 0] = v[:, 0] * dx_scale
        d[~t] = 0.0   # the tongue's shapes move the tongue only
        return d
    # the tip raised to the ridge behind the upper front teeth (L, T, D, N)
    out["tipUp"] = mk(10.5 * tip + 2.0 * mid, 1.5 * tip, -0.12 * tip)
    # drawn back and down in the open laugh: flatter, lower, further back
    out["backDown"] = mk(-3.0 * whole * (1 - 0.5 * q) - 3.5 * mid - 1.5 * back, -6.5 * whole * (1 - q) - 1.0, 0.06 * mid)
    # the back raised to the roof (K, G)
    out["backUp"] = mk(7.0 * back + 2.0 * mid, -1.5 * back)
    # the tip between the teeth (TH)
    out["between"] = mk(3.4 * tip, 7.5 * tip + 2.5 * mid * 0.5)
    # out of the mouth
    out["out"] = mk(1.5 * tip, 17.0 * tip + 9.0 * mid + 4.0 * back * 0.5, -0.1 * tip)
    return out


# which of the head's shapes carries which tongue shape, and how much
TONGUE_BY_SHAPE = {
    "jawOpen": {"backDown": 1.0}, "tongueOut": {"out": 1.0},
    "viseme_DD": {"tipUp": 1.0}, "viseme_nn": {"tipUp": 1.0}, "viseme_SS": {"tipUp": 0.55}, "viseme_CH": {"tipUp": 0.45, "backUp": 0.2},
    "viseme_RR": {"tipUp": 0.55, "backDown": 0.25}, "viseme_TH": {"between": 1.0}, "viseme_kk": {"backUp": 1.0},
    "viseme_aa": {"backDown": 0.45}, "viseme_E": {"tipUp": 0.12}, "viseme_I": {"backUp": 0.35}, "viseme_O": {"backDown": 0.4},
    "viseme_U": {"backDown": 0.3, "backUp": 0.25},
}


# ---- the hollow ---------------------------------------------------------------------------------------------
# Rings from just behind the lips to the throat. Ring 1 wraps round the front of the two rows (the back of the lips
# and cheeks); the rest are flat. z, half width, height above the origin, depth below it, squareness.
HOLLOW_RINGS = [  # ring 0 is the head's own lip loop, made by fit_mouth.py
    dict(z=4.2, a=33.0, up=21.5, dn=20.0, e=3.0, wrap=True),
    dict(z=-24.0, a=35.0, up=24.0, dn=22.0, e=3.2, wrap=False),
    dict(z=-37.0, a=35.5, up=24.5, dn=22.5, e=3.2, wrap=False),
    dict(z=-52.0, a=30.0, up=21.5, dn=21.0, e=2.6, wrap=False),
    dict(z=-66.0, a=22.0, up=16.0, dn=19.0, e=2.2, wrap=False),
]
THROAT = (0.0, -2.0, -76.0)


def hollow(mesh, tier):
    m = 48 if tier == "film" else 14
    rings = HOLLOW_RINGS if tier == "film" else [HOLLOW_RINGS[i] for i in (0, 2, 4)]
    rows = []
    for ri, R in enumerate(rings):
        pts, cols, turns, jaws = [], [], [], []
        for k in range(m):
            u = k / m  # 0 = the man's left corner, 0.25 = top, 0.5 = his right corner, 0.75 = bottom
            ang = 2 * math.pi * u
            ca, sa = math.cos(ang), math.sin(ang)
            x = R["a"] * math.copysign(abs(ca) ** (2 / R["e"]), ca)
            y = (R["up"] if sa >= 0 else R["dn"]) * math.copysign(abs(sa) ** (2 / R["e"]), sa)
            z = R["z"]
            if R["wrap"]:
                # follow the upper row's front, a little outside it
                A, B = UP["A"] + 4.5, UP["B"] + 4.0
                xx = min(abs(x), A * 0.985)
                z = R["z"] - B * (1 - math.sqrt(1 - (xx / A) ** 2))
            pts.append([x, y, z]); turns.append(u)
            depth = smooth(0.0, 1.0, (4.0 - z) / 80.0)
            c = HOLLOW_LIP + (HOLLOW_MID - HOLLOW_LIP) * smooth(0.0, 0.45, depth)
            c = c + (HOLLOW_THROAT - c) * smooth(0.4, 1.0, depth)
            cols.append(c)
            jaws.append(float(smooth(5.0, -5.0, y)))  # the lower half rides the jaw, the cheeks' inside stretches between
        base = len(mesh.v)
        for i in range(m):
            mesh.add([pts[i]], 5, cols[i], jaws[i], ring=ri + 1, turn=turns[i])
        rows.append(base)
    for a, b in zip(rows[:-1], rows[1:]):
        mesh.quad_band(a, b, m, flip=True)  # seen from inside
    c = mesh.add([THROAT], 5, HOLLOW_THROAT, 0.5, ring=len(rings) + 1, turn=0.0)
    mesh.fan(rows[-1], m, c, flip=True)
    return m


def outward(v, f, part):
    """Every closed lump of teeth and tongue shows its outside: a lump whose triangles enclose a negative volume is turned."""
    parent = list(range(len(v)))
    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]; a = parent[a]
        return a
    solid = np.isin(part[f], (1, 2, 3)).all(1)
    for a, b, c in f[solid]:
        ra, rb, rc = find(a), find(b), find(c)
        parent[rb] = ra; parent[rc] = ra
    lump = np.array([find(int(t[0])) for t in f])
    f = f.copy()
    for L in np.unique(lump[solid]):
        sel = solid & (lump == L)
        t = v[f[sel]]
        cen = t.reshape(-1, 3).mean(0)
        vol = np.einsum("ij,ij->i", t[:, 0] - cen, np.cross(t[:, 1] - cen, t[:, 2] - cen)).sum()
        if vol < 0:
            f[sel] = f[sel][:, ::-1]
    return f


def build(tier):
    rng = np.random.default_rng(SEED)
    mesh = Mesh()
    for upper, arch_spec, teeth in ((True, UP, UP_TEETH), (False, LO, LO_TEETH)):
        arch = Arch(**arch_spec)
        runs, _ = row_runs(teeth)
        for side in (1, -1):
            for i, spec in enumerate(teeth):
                for at, gone in (UP_LEFT_OUT if upper else []):
                    if at == i: tooth(Mesh(), arch, side * runs[i], gone, upper, tier, rng, front=i < 3)  # `--upperSide`: a tooth left out still draws its scatter
                tooth(mesh, arch, side * runs[i], spec, upper, tier, rng, front=i < 3)
        gum(mesh, arch, teeth, upper, tier)
    tongue(mesh, tier)
    m = hollow(mesh, tier)
    v = np.array(mesh.v); f = np.array(mesh.f, dtype=np.int32)
    part = np.array(mesh.part, dtype=np.int32); q = np.array(mesh.q)
    f = outward(v, f, part)
    shapes = tongue_shapes(v, part, q)
    out = dict(v=v.astype(np.float32), f=f, part=part, col=np.array(mesh.col, dtype=np.float32), jaw=np.array(mesh.jaw, dtype=np.float32),
               ring=np.array(mesh.ring, dtype=np.int32), turn=np.array(mesh.turn, dtype=np.float32), columns=np.int32(m))
    for k, d in shapes.items():
        out["tongue_" + k] = d.astype(np.float32)
    return out


def counts(p):
    tp = p["part"][p["f"]].max(1)
    return {"points": int(len(p["v"])), "triangles": int(len(p["f"])),
            "trianglesByPart": {name: int((tp == n).sum()) for n, name in ((1, "teeth_upper"), (2, "teeth_lower"), (3, "tongue"), (4, "gums"), (5, "hollow"))}}


def main():
    global TONGUE_RING, TONGUE_BELL, UP_TEETH, LO_TEETH, UPPER_CANINE_BLUNT, UPPER_BACK_SQUARE, LOWER_EDGE_LINE, UPPER_EDGE_LINE, UPPER_BACK_EDGE, UPPER_BACK_EDGE_DEPTH, UPPER_EDGE_EVEN, UP_LEFT_OUT, LOWER_GUM_MID, LOWER_BETWEEN
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    # `--upperEdgeY 0,0.5,1.3,2.4,3.4,4.5` (B2964 (i), Vince's trial VT30): the biting edge's y of the upper row's six teeth a side, the central first, in
    # place of UP_TEETH's own (0, 0.8, -0.2, 0.9, 1.1, 1.2: a level row with the canine 1.0 mm under its neighbours). The gum reads the same list, so it
    # follows. Without the option the piece is built point for point as it was.
    # `--upperSecondMolar` (B3269 (2), Vince's trial VT54): the upper row is one tooth longer a side, a second molar behind the first, so that the row's end
    # stands nearer the lip's corner from the seat's eye; `--upperEdgeY` then wants seven numbers. Without the option the piece is built as it was.
    if "--upperSide" in argv:
        i = argv.index("--upperSide"); named = dict((k, float(w)) for k, w in (x.split(":") for x in argv[i + 1].split(","))); argv = argv[:i] + argv[i + 2:]
        assert all(k in [t[0] for t in UP_TEETH[1:]] for k in named), "--upperSide names side teeth of the upper row"
        kept = []
        for t in UP_TEETH:
            if t[0] == "central" or t[0] in named: kept.append(t[:1] + (named.get(t[0], t[1]),) + t[2:])
            else: UP_LEFT_OUT.append((len(kept), t))
        assert all(at < len(kept) for at, _ in UP_LEFT_OUT), "--upperSide keeps the last tooth of the row"
        UP_TEETH = kept
    if "--upperSecondMolar" in argv:
        argv = [x for x in argv if x != "--upperSecondMolar"]; UP_TEETH = UP_TEETH + [("molar2", 9.5, 7.0, 10.4, "molar", 1.2)]
    # `--upperCrown 10.6,9.2,10.2,7.8,6.4,5.2` (B3299 (4), Vince's trial VT56): the crown's height of each upper tooth of a side, the central first, in place
    # of UP_TEETH's own (10.6, 9.2, 10.2, 8.4, 7.8, 7.4). With `--upperEdgeY` raised by what a crown lost, a tooth is shorter from its edge and its neck (and
    # the gum over it) stays where it was. Without the option the piece is built as it was.
    if "--upperCrown" in argv:
        i = argv.index("--upperCrown"); hs = [float(x) for x in argv[i + 1].split(",")]; argv = argv[:i] + argv[i + 2:]
        assert len(hs) == len(UP_TEETH), "--upperCrown wants one height a tooth of a side"
        UP_TEETH = [t[:2] + (h,) + t[3:] for t, h in zip(UP_TEETH, hs)]
    if "--lowerBetween" in argv:
        i = argv.index("--lowerBetween"); LOWER_BETWEEN = float(argv[i + 1]); argv = argv[:i] + argv[i + 2:]; assert 0.0 < LOWER_BETWEEN <= 1.0
    if "--lowerGumMid" in argv:
        i = argv.index("--lowerGumMid"); LOWER_GUM_MID = int(argv[i + 1]); argv = argv[:i] + argv[i + 2:]; assert 1 <= LOWER_GUM_MID <= 3
    if "--upperEdgeEven" in argv:
        argv = [x for x in argv if x != "--upperEdgeEven"]; UPPER_EDGE_EVEN = True
    if "--upperBackEdgeDepth" in argv:
        i = argv.index("--upperBackEdgeDepth"); UPPER_BACK_EDGE_DEPTH = float(argv[i + 1]); argv = argv[:i] + argv[i + 2:]
    if "--upperBackEdge" in argv:
        i = argv.index("--upperBackEdge"); UPPER_BACK_EDGE = float(argv[i + 1]); argv = argv[:i] + argv[i + 2:]
    if "--upperCanineBlunt" in argv:
        argv = [x for x in argv if x != "--upperCanineBlunt"]; UPPER_CANINE_BLUNT = True
    if "--upperBackSquare" in argv:
        argv = [x for x in argv if x != "--upperBackSquare"]; UPPER_BACK_SQUARE = True
    if "--upperEdgeY" in argv:
        i = argv.index("--upperEdgeY"); ys = [float(x) for x in argv[i + 1].split(",")]; argv = argv[:i] + argv[i + 2:]
        assert len(ys) == len(UP_TEETH), "--upperEdgeY wants one y a tooth of a side"
        UP_TEETH = [t[:5] + (y,) for t, y in zip(UP_TEETH, ys)]
        if "--upperEdgeLean" in argv:
            argv = [x for x in argv if x != "--upperEdgeLean"]; runs, _ = row_runs(UP_TEETH)
            UPPER_EDGE_LINE = [(-r, y) for r, y in zip(runs, ys)][::-1] + [(r, y) for r, y in zip(runs, ys)]
    if "--lowerEdgeY" in argv:
        i = argv.index("--lowerEdgeY"); ys = [float(x) for x in argv[i + 1].split(",")]; argv = argv[:i] + argv[i + 2:]
        assert len(ys) == len(LO_TEETH), "--lowerEdgeY wants one y a tooth of a side"
        LO_TEETH = [t[:5] + (y,) for t, y in zip(LO_TEETH, ys)]
        runs, _ = row_runs(LO_TEETH)
        LOWER_EDGE_LINE = [(-r, y) for r, y in zip(runs, ys)][::-1] + [(r, y) for r, y in zip(runs, ys)]
    if "--tongueRound" in argv:
        argv = [x for x in argv if x != "--tongueRound"]; TONGUE_RING = TONGUE_ROUND
    if "--tongueGroove" in argv:
        argv = [x for x in argv if x != "--tongueGroove"]; TONGUE_BELL = True
    here = os.path.dirname(os.path.abspath(__file__))
    out = argv[0] if argv else os.path.join(here, "built")
    os.makedirs(out, exist_ok=True)
    record = {"seed": SEED, "frame": "mm; origin the middle of the upper front teeth's biting edge; +x his left, +y up, +z forward", "tongueByShape": TONGUE_BY_SHAPE, "tiers": {}}
    pieces = {}
    for tier in TIERS:
        p = build(tier); pieces[tier] = p
        np.savez(os.path.join(out, f"piece.{tier}.npz"), **p)
        record["tiers"][tier] = counts(p)
    with open(os.path.join(out, "piece.json"), "w") as fh:
        json.dump(record, fh, indent=1)
    print(json.dumps(record["tiers"]))
    try:
        import bpy
        bpy.ops.wm.read_factory_settings(use_empty=True)
        for tier in TIERS:
            p = pieces[tier]
            me = bpy.data.meshes.new(f"mouth_inside_{tier}")
            me.from_pydata((p["v"] * 0.001).tolist(), [], p["f"].tolist()); me.update()
            ca = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
            for i, c in enumerate(p["col"]):
                ca.data[i].color = (float(c[0]), float(c[1]), float(c[2]), 1.0)
            ob = bpy.data.objects.new(f"mouth_inside_{tier}", me); bpy.context.scene.collection.objects.link(ob)
            if tier == "rough":
                ob.location = (0.12, 0, 0)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, "piece.blend"))
        print("blend written")
    except ImportError:
        pass


if __name__ == "__main__":
    main()
