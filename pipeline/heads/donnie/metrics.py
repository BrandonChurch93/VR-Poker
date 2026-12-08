"""Measure Donnie's head files: points, bytes, shape names, stretch, the mustache on the lip, and whatever passes through tissue.

    .tools/blender/blender --background --python pipeline/heads/donnie/metrics.py -- \
        --head public/assets/men/donnie-head --record out/work/donnie_head/build_record.json --out metrics.json

Everything here is read from the finished .glb files themselves (the film one for the shape tests), except the
stretch of the skin and of the mustache, which build_head.py measures on the same points before export.

`--tier rough` runs the shape tests on the rough file instead (B546 (7)). Its parts are joined into two meshes, so
they are first taken apart again by the point attribute `_PART` (split_parts); stretch is then measured here, on the
file's own triangles, since the build's record holds the film tier's.

What counts as passing through:
  tooth / tongue  a point of the teeth, gums or tongue lying deeper than `tolMm` inside the head's tissue
                  (behind the surface of the skin or the mouth's lining, on the side its faces look away from)
                  that was not already there at rest; rest itself is counted on its own line.
  eyeball         a point of the skin lying inside an eyeball's sphere by more than `tolMm`, at the shape's
                  full value and at half (a lid travelling in a straight line cuts the corner of a sphere).
  lids closed     with both blink shapes at 1, the share of 400 straight lines from the front to each
                  eyeball's front (inside the iris) that reach the eyeball without meeting skin.
"""
import json
import math
import os
import struct
import subprocess
import sys

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
CFG = json.load(open(os.path.join(ROOT, "config/showcase.json")))
D = json.load(open(os.path.join(HERE, "donnie.json")))
TOL = 0.25


def arg(name, default=None):
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    return argv[argv.index(name) + 1] if name in argv else default


def glb_facts(path):
    b = open(path, "rb").read()
    n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n])
    pts, names = {}, {}
    for m in j["meshes"]:
        pts[m["name"]] = sum(j["accessors"][p["attributes"]["POSITION"]]["count"] for p in m["primitives"])
        names[m["name"]] = list(m.get("extras", {}).get("targetNames", []))
    return dict(bytes=len(b), megabytes=round(len(b) / 1e6, 3), points=sum(pts.values()), pointsByPart=pts), names


def load(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=path)
    bpy.context.view_layer.update()
    root = next(o for o in bpy.data.objects if o.name == "donnie_head")
    Ri = root.matrix_world.inverted()
    out = {}
    for o in bpy.data.objects:
        if o.type != "MESH":
            continue
        M = Ri @ o.matrix_world
        A = np.array(M)[:3, :3]; t = np.array(M)[:3, 3]
        me = o.data
        P = np.array([v.co[:] for v in me.vertices]) @ A.T + t
        sh = {}
        if me.shape_keys:
            base = np.array([d.co[:] for d in me.shape_keys.key_blocks[0].data])
            for kb in me.shape_keys.key_blocks[1:]:
                sh[kb.name] = (np.array([d.co[:] for d in kb.data]) - base) @ A.T * 1000.0
        col = None
        if me.color_attributes:
            ca = me.color_attributes[0]
            if ca.domain == "POINT":
                col = np.array([c.color[:3] for c in ca.data])
            else:
                col = np.zeros((len(me.vertices), 3))
                for l in me.loops:
                    col[l.vertex_index] = ca.data[l.index].color[:3]
        tris = []
        for p in me.polygons:
            v = list(p.vertices)
            for k in range(1, len(v) - 1):
                tris.append((v[0], v[k], v[k + 1]))
        out[o.name] = dict(P=P * 1000.0, shapes=sh, tris=np.array(tris), centre=t * 1000.0, col=col, co=np.array([v.co[:] for v in me.vertices]))
    return out          # millimetres, in the head's own frame as Blender reads it: x his left, -y forward, z up


def split_parts(G, path):
    """The rough file joins its parts into two meshes (`head`, `mouth`); the point attribute `_PART` says which part
    each point is, by the numbers in the node's `extras.partNumbers`. This takes them apart again, by that attribute as
    it stands in the file, so that the measures made on the film file's separate parts are made here on the same parts:
    `head` = skin and the mouth's lining, `mustache`, `teeth_upper`, `teeth_lower`, `gums` (gums and tongue). Hair and
    brows are left out, as they are separate there. Returns what was found."""
    raw = open(path, "rb").read()
    n = struct.unpack("<I", raw[12:16])[0]
    j = json.loads(raw[20:20 + n]); bin_ = raw[20 + n + 8:]

    def acc(i, width):
        a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]
        off = v.get("byteOffset", 0) + a.get("byteOffset", 0); stride = v.get("byteStride", 4 * width)
        rows = np.frombuffer(bin_, np.uint8, stride * (a["count"] - 1) + 4 * width, off)
        if stride == 4 * width:
            return rows.view("<f4").reshape(a["count"], width).astype(float)
        return np.array([rows[k * stride:k * stride + 4 * width].view("<f4") for k in range(a["count"])], float)
    found = {}
    parts = {}
    for nd in j["nodes"]:
        if nd.get("name") not in ("head", "mouth") or "mesh" not in nd:
            continue
        pr = j["meshes"][nd["mesh"]]["primitives"]
        assert len(pr) == 1 and "_PART" in pr[0]["attributes"], nd["name"] + ": one primitive with _PART is expected"
        part = np.rint(acc(pr[0]["attributes"]["_PART"], 1)[:, 0]).astype(int)
        pos = acc(pr[0]["attributes"]["POSITION"], 3)
        src = G[nd["name"]]
        # the points must be in Blender in the order they have in the file, or the attribute would name the wrong ones
        assert len(part) == len(src["P"]), f"{nd['name']}: {len(part)} points in the file, {len(src['P'])} read"
        gap = float(np.abs(src["co"] - np.stack([pos[:, 0], -pos[:, 2], pos[:, 1]], 1)).max())
        assert gap < 1e-5, f"{nd['name']}: points not in the file's order ({gap} m apart)"
        parts[nd["name"]] = (part, nd["extras"]["partNumbers"])
        found[nd["name"]] = dict(points=len(part), partNumbers=nd["extras"]["partNumbers"], pointsByPart={k: int((part == v).sum()) for k, v in nd["extras"]["partNumbers"].items()})

    def sub(src, part, numbers):
        sel = np.isin(part, numbers); idx = np.where(sel)[0]
        re = -np.ones(len(sel), int); re[idx] = np.arange(len(idx))
        t = src["tris"]; keep = sel[t].all(1)
        return dict(P=src["P"][idx], shapes={n_: d[idx] for n_, d in src["shapes"].items()}, tris=re[t[keep]], centre=src["centre"],
                    col=None if src["col"] is None else src["col"][idx], part=part[idx]), int((sel[t].any(1) & ~keep).sum())
    straddle = {}
    part, num = parts["head"]
    whole = G["head"]
    G["mustache"], straddle["mustache"] = sub(whole, part, [num["mustache"]])
    G["head"], straddle["head"] = sub(whole, part, [num["skin"], num["mouth_interior"]])
    G["head"]["lining"] = G["head"]["part"] == num["mouth_interior"]
    part, num = parts["mouth"]
    whole = G.pop("mouth")
    G["teeth_upper"], straddle["teeth_upper"] = sub(whole, part, [num["teeth_upper"]])
    G["teeth_lower"], straddle["teeth_lower"] = sub(whole, part, [num["teeth_lower"]])
    G["gums"], straddle["gums"] = sub(whole, part, [num["gums"], num["tongue"]])
    found["trianglesWithPointsOfTwoParts"] = straddle
    found["pointsTakenApart"] = {k: len(G[k]["P"]) for k in ("head", "mustache", "teeth_upper", "teeth_lower", "gums")}
    return found


def bvh_of(P, tris):
    return BVHTree.FromPolygons([Vector(p) for p in P], [tuple(int(i) for i in t) for t in tris])


def depth_inside(bvh, Q):
    """how deep each point lies behind the surface (plus = inside the tissue), mm, and which face it is behind."""
    out = np.zeros(len(Q)); face = np.zeros(len(Q), int)
    for i, q in enumerate(Q):
        hit, n, fi, dist = bvh.find_nearest(Vector(q))
        out[i] = -float((Vector(q) - hit).dot(n)); face[i] = fi
    return out, face


class SecondReading:
    """A second reading beside depth_inside's, which is kept as it is (B897 4). depth_inside takes the nearest place
    on the surface and says how far the point lies behind THAT ONE FACE's plane. Where the nearest place is on an edge
    or a corner, the faces that meet there look different ways (a lip's rim, a triangle folded over), and a point that
    stands millimetres clear of the surface can read as millimetres behind one of them. Here each point gets: how far it
    is from the nearest place of the surface, and on which side it lies by the normal of that place itself (inside a
    face the face's; on an edge the sum of the two faces' that share it; on a corner the sum of all the faces' round
    it, each weighed by its angle there). Points that lie at one place count as one point (the file doubles a point
    where the picture's layout is cut)."""
    EDGE = "the measure's reading at an edge"

    def __init__(self, P, tris):
        key = {}
        self.weld = np.array([key.setdefault(tuple(np.round(p, 4)), len(key)) for p in P])
        self.tris = tris
        self.at = {}
        for fi, t in enumerate(self.weld[tris]):
            for v in t:
                self.at.setdefault(int(v), []).append(fi)

    def of(self, bvh, Q, pts):
        """per point: (distance to the nearest place, True if inside by that place's own normal)."""
        out = []
        T, W = self.tris, self.weld
        for q in pts:
            hit, n, fi, dist = bvh.find_nearest(Vector(q))
            a, b, c = (Q[i] for i in T[fi])
            v0, v1, v2 = b - a, c - a, np.array(hit) - a
            d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1
            den = max(d00 * d11 - d01 * d01, 1e-18)
            v = (d11 * d20 - d01 * d21) / den; w = (d00 * d21 - d01 * d20) / den
            bary = np.array([1 - v - w, v, w])
            on = [int(W[T[fi][k]]) for k in range(3) if bary[k] > 1e-4]          # the corners the place lies between
            if len(on) == 3:
                nn = np.array(n)
            else:
                faces = set(self.at[on[0]])
                for o in on[1:]:
                    faces &= set(self.at[o])
                nn = np.zeros(3)
                for g in faces:
                    ga, gb, gc = (Q[i] for i in T[g])
                    gn = np.cross(gb - ga, gc - ga); ln = np.linalg.norm(gn)
                    if ln < 1e-12:
                        continue
                    wt = 1.0
                    if len(on) == 1:                                             # a corner: each face by its angle there
                        k = [int(x) for x in W[T[g]]].index(on[0])
                        pts_ = [ga, gb, gc]
                        e1 = pts_[(k + 1) % 3] - pts_[k]; e2 = pts_[(k + 2) % 3] - pts_[k]
                        wt = float(np.arccos(np.clip(e1 @ e2 / max(np.linalg.norm(e1) * np.linalg.norm(e2), 1e-12), -1, 1)))
                    nn += wt * gn / ln
            out.append((float(dist), bool((np.array(q) - np.array(hit)) @ nn < 0)))
        return out

    def said(self, bvh, Q, pts):
        """what goes beside a case: the count inside by the second reading, the distances, and the words when every
        point lies outside and more than 3 mm from the nearest surface. The case still counts."""
        r = self.of(bvh, Q, pts)
        if not r:
            return {}
        inside = [d for d, i in r if i]
        d = dict(pointsInsideByTheNearestPlacesOwnNormal=len(inside), nearestSurfaceMm=round(min(x[0] for x in r), 2), furthestFromTheSurfaceMm=round(max(x[0] for x in r), 2),
                 deepestInsideByDistanceMm=round(max(inside), 2) if inside else 0.0)
        if not inside and min(x[0] for x in r) > 3.0:
            d["reading"] = self.EDGE
        return d


def along_skin(Q, tris, faces, dif):
    """the part of each point's parting `dif` that lies in the plane of the skin's triangle `faces[i]`, as `Q` has it."""
    a, b, c = Q[tris[faces, 0]], Q[tris[faces, 1]], Q[tris[faces, 2]]
    n = np.cross(b - a, c - a); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12
    return np.linalg.norm(dif - (dif * n).sum(1)[:, None] * n, axis=1)


def stretch_of(P, tris, shapes, over, under):
    """worst and share of triangles stretched or squeezed, per shape at value 1."""
    a, b, c = P[tris[:, 0]], P[tris[:, 1]], P[tris[:, 2]]

    def frames(a, b, c):
        e1, e2 = b - a, c - a
        l1 = np.linalg.norm(e1, axis=1)
        x2 = (e1 * e2).sum(1) / np.maximum(l1, 1e-9)
        y2 = np.sqrt(np.maximum((e2 * e2).sum(1) - x2 * x2, 1e-12))
        return l1, x2, y2
    l1, x2, y2 = frames(a, b, c)
    ok = (l1 * y2 > 0.02)          # slivers under a hundredth of a square millimetre say nothing
    out = {}
    for name, d in shapes.items():
        if np.abs(d).max() == 0:
            out[name] = dict(worstStretch=1.0, worstSqueeze=1.0, stretch99=1.0, squeeze01=1.0, stretchedShare=0.0, squeezedShare=0.0)
            continue
        m1, mx2, my2 = frames(a + d[tris[:, 0]], b + d[tris[:, 1]], c + d[tris[:, 2]])
        # deformation gradient of each triangle in its own plane
        f11 = m1 / np.maximum(l1, 1e-9)
        f12 = (mx2 - f11 * x2) / np.maximum(y2, 1e-9)
        f22 = my2 / np.maximum(y2, 1e-9)
        tr = f11 * f11 + f12 * f12 + f22 * f22
        det = f11 * f22
        disc = np.sqrt(np.maximum(tr * tr / 4 - det * det, 0))
        s1 = np.sqrt(tr / 2 + disc); s2 = np.sqrt(np.maximum(tr / 2 - disc, 0))
        s1, s2 = s1[ok], s2[ok]
        out[name] = dict(worstStretch=round(float(s1.max()), 3), worstSqueeze=round(float(s2.min()), 3),
                         stretch99=round(float(np.percentile(s1, 99)), 3), squeeze01=round(float(np.percentile(s2, 1)), 3),
                         stretchedShare=round(float((s1 > over).mean()), 4), squeezedShare=round(float((s2 < under).mean()), 4))
    return out


def main():
    base = arg("--head", os.path.join(ROOT, "public/assets/men/donnie-head"))
    rec_path = arg("--record", os.path.join(ROOT, "out/work/donnie_head/build_record.json"))
    out_path = arg("--out", os.path.join(ROOT, "out/work/donnie_head/metrics.json"))
    want = list(CFG["faces"]["shapes"]["arkit"]) + list(CFG["faces"]["shapes"]["visemes"])
    M = dict(note="MEASURED by pipeline/heads/donnie/metrics.py on the files named here. Lengths in millimetres.")
    head_sha = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    dirty = [l for l in subprocess.run(["git", "status", "--porcelain", "--untracked-files=no"], cwd=ROOT, capture_output=True, text=True).stdout.splitlines() if l.strip()]
    M["commit"] = head_sha + ("" if not dirty else f"+{len(dirty)}changes")
    M["files"] = {}
    for tier, cap in (("film", CFG["faces"].get("maxPointsFilm", 30000)), ("rough", CFG["faces"].get("maxPointsRough", 8000))):
        path = f"{base}.{tier}.glb"
        facts, names = glb_facts(path)
        found = [n for n in want if n in names.get("head", [])]
        extra = [n for n in names.get("head", []) if n not in want]
        facts.update(file=os.path.relpath(path, ROOT), pointsAllowed=cap, pointsWithin=facts["points"] <= cap, under10MB=facts["bytes"] < 10e6,
                     shapeNamesFound=len(found), shapeNamesWanted=len(want), shapeNamesMissing=[n for n in want if n not in found], shapeNamesExtra=extra,
                     shapesByPart={k: len(v) for k, v in names.items() if v})
        M["files"][tier] = facts

    tier = arg("--tier", "film")
    G = load(f"{base}.{tier}.glb")
    M["measuredOn"] = dict(tier=tier, file=os.path.relpath(f"{base}.{tier}.glb", ROOT))
    if "mustache" not in G:
        M["measuredOn"]["partsTakenApartByPART"] = split_parts(G, f"{base}.{tier}.glb")
    head = G["head"]
    HP, HT = head["P"], head["tris"]
    eyes = {k: G[k]["centre"] for k in ("eyeball_L", "eyeball_R")}
    R = D["eye"].get("radiusMm", D["eyeballRadiusMm"])
    inner = [k for k in ("teeth_upper", "teeth_lower", "gums") if k in G]
    rest_bvh = bvh_of(HP, HT)
    second = SecondReading(HP, HT)
    rest_depth = {k: depth_inside(rest_bvh, G[k]["P"])[0] for k in inner}
    # which faces of the head are the mouth's dark lining (never seen from outside) and which are skin
    dark = np.array(D["colours"]["mouth"]) / 255.0
    lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    hc = head["col"]
    is_lining_v = (np.abs(hc - lin(dark)).max(1) < 0.02) | (np.abs(hc - dark).max(1) < 0.02)
    if "lining" in head:            # the rough file says which points are the lining
        is_lining_v = head["lining"]
    lining_f = is_lining_v[HT].all(1)
    M["liningShareOfHeadFaces"] = round(float(lining_f.mean()), 3)
    M["atRest"] = dict(
        toothOrTonguePointsInsideTissue={k: int((rest_depth[k] > TOL).sum()) for k in inner},
        deepestMm={k: round(float(rest_depth[k].max()), 2) for k in inner},
        skinPointsInsideEyeball=int(sum((np.linalg.norm(HP - c, axis=1) < R - TOL).sum() for c in eyes.values())))
    near_eye = np.where(np.minimum(np.linalg.norm(HP - eyes["eyeball_L"], axis=1), np.linalg.norm(HP - eyes["eyeball_R"], axis=1)) < R * 2.2)[0]
    # mustache: the skin beneath each of its points at rest
    mu = G["mustache"]
    under = []
    for q in mu["P"]:
        hit, n, fi, dist = rest_bvh.find_nearest(Vector(q))
        a, b, c = (HP[i] for i in HT[fi])
        v0, v1, v2 = b - a, c - a, np.array(hit) - a
        d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1
        den = d00 * d11 - d01 * d01
        v = (d11 * d20 - d01 * d21) / den; w = (d00 * d21 - d01 * d20) / den
        under.append((fi, (1 - v - w, v, w), dist))
    ufi = np.array([u[0] for u in under]); uw = np.array([u[1] for u in under])
    # seen from the front, the skin straight behind each point of the mustache; the part lying on the upper lip is
    # what is over skin above the line of the mouth and between its corners; the rest hangs past the lip
    span = D["pieces"]["mustache"]["rideLine"]["halfSpanMm"]
    on_lip = np.zeros(len(mu["P"]), bool)
    for i, q in enumerate(mu["P"]):
        h, n, fi, dist = rest_bvh.ray_cast(Vector((q[0], q[1] - 300.0, q[2])), Vector((0, 1, 0)))
        if h is None:
            continue
        a, b, c = (HP[k] for k in HT[fi])
        v0, v1, v2 = b - a, c - a, np.array(h) - a
        d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1
        den = d00 * d11 - d01 * d01
        v = (d11 * d20 - d01 * d21) / den; w = (d00 * d21 - d01 * d20) / den
        ufi[i] = fi; uw[i] = (1 - v - w, v, w)
        on_lip[i] = abs(q[0]) <= span and h.z > D["mouthLineMm"] + 2.0
    M["mustache"] = dict(points=len(mu["P"]), pointsOverUpperLip=int(on_lip.sum()), pointsHangingPastTheLip=int((~on_lip).sum()))
    mu_rest = depth_inside(rest_bvh, mu["P"])[0]          # plus = under the skin (its edge is tucked in), minus = standing off it
    mu_out = mu_rest < -TOL; mu_edge = mu_rest > 0
    worst_under = (None, 0, 0.0); worst_lift = (None, 0.0)

    per = {}
    through = []
    through_lining = []
    worst_slide = (None, 0.0); worst_hang = (None, 0.0); worst_along = (None, 0.0)
    # shapes never played alone (donnie.json pieces.mustache.follow.builtWith): the piece is built for them as they are
    # played, so alone they say nothing of its ride; they are judged under playedTogether below, and what they do alone
    # is set down apart
    not_alone = sorted(D["pieces"]["mustache"].get("follow", {}).get("builtWith", {}))
    for name in want:
        d = head["shapes"].get(name)
        if d is None:
            continue
        row = {}
        Q = HP + d
        bvh = bvh_of(Q, HT)
        for k in inner:
            dk = G[k]["shapes"].get(name)
            Pk = G[k]["P"] + (dk if dk is not None else 0)
            dep, fc = depth_inside(bvh, Pk)
            new = (dep > TOL) & (dep > rest_depth[k] + TOL)
            for label, sel in (("skin (lip or cheek)", new & ~lining_f[fc]), ("the mouth's lining", new & lining_f[fc])):
                if sel.any():
                    case = dict(shape=name, part=k, into=label, points=int(sel.sum()), deepestMm=round(float(dep[sel].max()), 2))
                    if label.startswith("skin"):
                        case["secondReading"] = second.said(bvh, Q, Pk[sel])
                        case["whereThePointsLieInTheFilesOwnAxes"] = dict(low=[round(float(v), 4) for v in Pk[sel].min(0)], high=[round(float(v), 4) for v in Pk[sel].max(0)])
                    row[k + (" in skin" if label.startswith("skin") else " in lining")] = dict(points=case["points"], deepestMm=case["deepestMm"])
                    (through if label.startswith("skin") else through_lining).append(case)
        for frac in (1.0, 0.5):
            Qe = HP[near_eye] + frac * d[near_eye]
            for side, c in eyes.items():
                r = np.linalg.norm(Qe - c, axis=1)
                ins = r < R - TOL
                if ins.any():
                    row[f"{side}@{frac}"] = dict(points=int(ins.sum()), deepestMm=round(float((R - r[ins]).max()), 2))
                    through.append(dict(shape=name, at=frac, part=side, into="lid or skin by the eye", points=int(ins.sum()), deepestMm=round(float((R - r[ins]).max()), 2)))
        dm = mu["shapes"].get(name)
        dm = dm if dm is not None else np.zeros_like(mu["P"])
        ds = (d[HT[ufi]] * uw[:, :, None]).sum(1)
        sl = np.linalg.norm(dm - ds, axis=1)
        s_on = float(sl[on_lip].max()) if on_lip.any() else 0.0
        s_off = float(sl[~on_lip].max()) if (~on_lip).any() else 0.0
        row["mustacheSlideOnLipMm"] = round(s_on, 2)
        # the part of that which lies along the skin (the rest is the piece standing further off the skin or nearer it)
        al = along_skin(Q, HT, ufi, dm - ds)
        a_on = float(al[on_lip].max()) if on_lip.any() else 0.0
        row["mustacheSlideAlongTheSkinOnLipMm"] = round(a_on, 2)
        if a_on > worst_along[1]:
            worst_along = (name, a_on)
        # does the skin come out through the mustache (a point of it that stood off the skin now lies under it), and
        # does its tucked edge over the lip lift clear of the skin
        mdep = depth_inside(bvh, mu["P"] + dm)[0]
        und = mu_out & (mdep > TOL)
        if und.any():
            row["mustachePointsUnderSkin"] = dict(points=int(und.sum()), deepestMm=round(float(mdep[und].max()), 2), secondReading=second.said(bvh, Q, (mu["P"] + dm)[und]))
            if mdep[und].max() > worst_under[2] and name not in not_alone:
                worst_under = (name, int(und.sum()), float(mdep[und].max()))
        lift = mu_edge & on_lip
        if lift.any():
            gap = float((-mdep[lift]).max())
            row["mustacheEdgeLiftMm"] = round(max(gap, 0.0), 2)
            if gap > worst_lift[1]:
                worst_lift = (name, gap)
        if s_on > worst_slide[1]:
            worst_slide = (name, s_on)
        if s_off > worst_hang[1]:
            worst_hang = (name, s_off)
        per[name] = row
    alone = [(r["mustacheSlideOnLipMm"], r["mustacheSlideAlongTheSkinOnLipMm"], n) for n, r in per.items() if n not in not_alone]
    M["mustache"].update(shapesNeverPlayedAlone=not_alone,
                         ofTheShapesPlayedAlone=dict(worstSlideOnTheLipMm=max(alone)[0], worstSlideShape=max(alone)[2],
                                                     worstSlideAlongTheSkinOnTheLipMm=max(a[1:] for a in alone)[0], worstSlideAlongTheSkinShape=max(a[1:] for a in alone)[1],
                                                     shapesOver1MmAlongTheSkin={n: a for s_, a, n in alone if a > 1.0}),
                         worstSlideAlongTheSkinOnTheLipMm=round(worst_along[1], 2), worstSlideAlongTheSkinShape=worst_along[0],
                         slideNote="worstSlideOnTheLipMm is how far a point of the piece over the lip parts from the skin straight behind it, in any direction; AlongTheSkin is the part of that lying in the skin's own plane there, as the shape leaves it",
                         worstSlideOnTheLipMm=round(worst_slide[1], 2), worstSlideShape=worst_slide[0],
                         skinComesThrough=dict(worstShape=worst_under[0], points=worst_under[1], deepestMm=round(worst_under[2], 2),
                                               shapes=sorted(n for n, r in per.items() if "mustachePointsUnderSkin" in r and n not in not_alone),
                                               ofTheShapesNeverPlayedAloneWhenPlayedAlone={n: per[n].get("mustachePointsUnderSkin", dict(points=0, deepestMm=0.0)) for n in not_alone if n in per}),
                         edgeOverTheLipLiftsClearMm=round(worst_lift[1], 2), edgeLiftShape=worst_lift[0],
                         hangingEndsWorstPartingFromSkinBeneathMm=round(worst_hang[1], 2), hangingEndsWorstShape=worst_hang[0],
                         hangingNote="the ends hang past the corners of the mouth; they are stuck to the upper lip and cheek, not to the skin under them, which drops with the jaw")
    # shapes that are meant to be played together: the same measures on the sum (ARKit's mouthClose shuts the lips over an open jaw)
    together = {}
    for mix in D.get("playedTogether", [["jawOpen", "mouthClose"]]):
        if any(n not in head["shapes"] for n in mix):
            continue
        d = sum(head["shapes"][n] for n in mix)
        dm = sum((mu["shapes"][n] for n in mix if n in mu["shapes"]), np.zeros_like(mu["P"]))
        bvh = bvh_of(HP + d, HT)
        ds = (d[HT[ufi]] * uw[:, :, None]).sum(1)
        sl = np.linalg.norm(dm - ds, axis=1)
        mdep = depth_inside(bvh, mu["P"] + dm)[0]
        und = mu_out & (mdep > TOL)
        lift = mu_edge & on_lip
        st_ = D["stretch"]
        row = dict(mustacheSlideOnLipMm=round(float(sl[on_lip].max()), 2), mustacheSlideOnLipMeanMm=round(float(sl[on_lip].mean()), 2),
                   mustacheSlideAlongTheSkinOnLipMm=round(float(along_skin(HP + d, HT, ufi, dm - ds)[on_lip].max()), 2),
                   mustacheEndsPartingMm=round(float(sl[~on_lip].max()), 2),
                   mustachePointsUnderSkin=int(und.sum()), mustacheEdgeLiftMm=round(max(float((-mdep[lift]).max()), 0.0), 2),
                   skinStretch=stretch_of(HP, HT, {"+": d}, st_["stretchedOver"], st_["squeezedUnder"])["+"],
                   mustacheStretch=stretch_of(mu["P"], mu["tris"], {"+": dm}, st_["stretchedOver"], st_["squeezedUnder"])["+"],
                   eachAlone={n: dict(mustacheSlideOnLipMm=per[n].get("mustacheSlideOnLipMm"),
                                      skinStretch=stretch_of(HP, HT, {"+": head["shapes"][n]}, st_["stretchedOver"], st_["squeezedUnder"])["+"],
                                      mustacheStretch=stretch_of(mu["P"], mu["tris"], {"+": mu["shapes"].get(n, np.zeros_like(mu["P"]))}, st_["stretchedOver"], st_["squeezedUnder"])["+"]) for n in mix})
        inn = {}
        for k in inner:
            Pk = G[k]["P"] + sum((G[k]["shapes"][n] for n in mix if n in G[k]["shapes"]), np.zeros_like(G[k]["P"]))
            dep, fc = depth_inside(bvh, Pk)
            new = (dep > TOL) & (dep > rest_depth[k] + TOL) & ~lining_f[fc]
            inn[k] = dict(points=int(new.sum()), deepestMm=round(float(dep[new].max()), 2) if new.any() else 0.0, **(dict(secondReading=second.said(bvh, HP + d, Pk[new])) if new.any() else {}))
        row["toothGumOrTongueInSkin"] = inn
        together[" + ".join(mix)] = row
    M["playedTogether"] = dict(note="each mix at value 1 of every shape in it, measured as one shape; skinStretch here is on every triangle of the file's head mesh (the mouth's lining with it), where the per-shape table is on the build's skin", mixes=together)
    # lids closed fully?
    Q = HP + head["shapes"]["eyeBlinkLeft"] + head["shapes"]["eyeBlinkRight"]
    bvh = bvh_of(Q, HT)
    seen = {}
    for label, b in (("rest", rest_bvh), ("blink", bvh)):
        for side, c in eyes.items():
            hitn = tot = 0
            for i in range(20):
                for j in range(20):
                    x = (i - 9.5) / 9.5 * 0.42 * R; z = (j - 9.5) / 9.5 * 0.42 * R
                    y = -math.sqrt(R * R - x * x - z * z)
                    tot += 1
                    h, n, fi, dist = b.ray_cast(Vector((c[0] + x, c[1] - 300.0, c[2] + z)), Vector((0, 1, 0)))
                    if h is None or h.y > c[1] + y:
                        hitn += 1
            seen[f"{side}_{label}"] = round(hitn / tot, 3)
    # the whole eye, not only the iris: lines from the front, 0.3 mm apart, over 1.05 R across and 0.8 R up and down
    whole = {}
    step = 0.3
    for side, c in eyes.items():
        tot = ball = rear = 0
        for dz in np.arange(-0.8 * R, 0.8 * R, step):
            for dx in np.arange(-1.05 * R, 1.05 * R, step):
                tot += 1
                h, n, fi, dist = bvh.ray_cast(Vector((c[0] + dx, c[1] - 300.0, c[2] + dz)), Vector((0, 1, 0)))
                r2 = R * R - dx * dx - dz * dz
                if h is None or (r2 > 0 and h.y > c[1] - math.sqrt(r2)):
                    ball += 1
                elif n.y > 0.2:
                    rear += 1
        whole[side] = dict(lines=tot, reachTheEyeball=ball, landOnSkinTurnedAwayFromTheCamera=rear, squareMmOfEyeballSeen=round(ball * step * step, 2),
                           squareMmOfSkinTurnedAway=round(rear * step * step, 2))
    M["lids"] = dict(shareOfIrisSeenFromTheFront=seen, closeFully=all(v == 0 for k, v in seen.items() if k.endswith("blink")) and all(w["reachTheEyeball"] == 0 for w in whole.values()),
                     wholeEyeWithBothBlinksAt1=whole,
                     note="skin turned away from the camera is the inner lining of a lid showing at the seam: in the first build a strip of the upper lid's lining hung under the lower lid's edge, and the pocket between the two was the dark dot")
    # the four faces: the same pass-through tests on each mix
    pres = {}
    for pname, mix in D.get("presets", {}).items():
        if pname == "note":
            continue
        Q = HP.copy()
        for k_, w_ in mix.items():
            Q = Q + w_ * head["shapes"][k_]
        b = bvh_of(Q, HT)
        row = dict(shapes=mix, most=max(mix.values()) if mix else 0.0)
        tooth_skin = tooth_lining = 0
        deepest = 0.0
        for k in inner:
            Pk = G[k]["P"].copy()
            for k_, w_ in mix.items():
                dk = G[k]["shapes"].get(k_)
                if dk is not None:
                    Pk = Pk + w_ * dk
            dep, fc = depth_inside(b, Pk)
            new = (dep > TOL) & (dep > rest_depth[k] + TOL)
            tooth_skin += int((new & ~lining_f[fc]).sum()); tooth_lining += int((new & lining_f[fc]).sum())
            if (new & ~lining_f[fc]).any():
                deepest = max(deepest, float(dep[new & ~lining_f[fc]].max()))
                row.setdefault("secondReading", {})[k] = second.said(b, Q, Pk[new & ~lining_f[fc]])
                w_ = Pk[new & ~lining_f[fc]]
                row["secondReading"][k]["whereThePointsLieInTheFilesOwnAxes"] = dict(low=[round(float(v), 4) for v in w_.min(0)], high=[round(float(v), 4) for v in w_.max(0)])
        row["toothGumOrTonguePointsInSkin"] = tooth_skin; row["deepestMm"] = round(deepest, 2); row["pointsInTheMouthLining"] = tooth_lining
        row["skinPointsInsideAnEyeball"] = int(sum((np.linalg.norm(Q[near_eye] - c, axis=1) < R - TOL).sum() for c in eyes.values()))
        # and inside the eye as it is in this face: the ball with its dome over the iris, turned by the eyeLook shares
        # as the page turns it (render_proofs.py has the same rule)
        co = D["eye"].get("cornea") or {}
        turn = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "template.json")))["eyeTurnDegrees"]
        n_dome = 0; deepest_dome = 0.0
        for side, nm in (("Left", "eyeball_L"), ("Right", "eyeball_R")):
            out_ = mix.get("eyeLookOut" + side, 0) * turn["out"] - mix.get("eyeLookIn" + side, 0) * turn["in"]
            yaw = math.radians(out_ if side == "Left" else -out_)
            pitch = math.radians(mix.get("eyeLookDown" + side, 0) * turn["down"] - mix.get("eyeLookUp" + side, 0) * turn["up"])
            axis = np.array([math.sin(yaw) * math.cos(pitch), -math.cos(yaw) * math.cos(pitch), -math.sin(pitch)])    # where the iris looks
            v = Q[near_eye] - eyes[nm]
            r = np.linalg.norm(v, axis=1)
            deg = np.degrees(np.arccos(np.clip(v @ axis / np.maximum(r, 1e-9), -1, 1)))
            dome = co.get("domeMm", 0.0) * np.cos(0.5 * np.pi * np.clip(deg / co.get("overDeg", 1.0), 0, 1)) ** 2
            deep = (R + dome) - r
            n_dome += int((deep > TOL).sum()); deepest_dome = max(deepest_dome, float(deep.max()))
        row["skinPointsInsideAnEyeWithItsDomeAsTurned"] = n_dome
        row["deepestInTheEyeMm"] = round(max(deepest_dome, 0.0), 2)
        pres[pname] = row
    M["presets"] = pres
    rec = json.load(open(rec_path))
    st = rec["stretch"]
    if tier != "film":              # the build's record holds the film tier's; here the file's own triangles are measured
        skin_t = HT[~lining_f]
        st = stretch_of(HP, skin_t, {n_: head["shapes"][n_] for n_ in want if n_ in head["shapes"]}, D["stretch"]["stretchedOver"], D["stretch"]["squeezedUnder"])
        rec = dict(rec, mustacheStretch=stretch_of(mu["P"], mu["tris"], {n_: mu["shapes"][n_] for n_ in want if n_ in mu["shapes"]}, D["stretch"]["stretchedOver"], D["stretch"]["squeezedUnder"]))
    M["stretch"] = dict(note="per shape at value 1, on the skin's triangles: the largest and smallest stretch of any triangle (1 = unchanged), the 99th and 1st hundredths, and the share of triangles stretched past %.2f or squeezed under %.2f" % (D["stretch"]["stretchedOver"], D["stretch"]["squeezedUnder"]),
                        perShape=st, worst=max(((n, v["worstStretch"]) for n, v in st.items()), key=lambda e: e[1]),
                        worst99=max(((n, v["stretch99"]) for n, v in st.items()), key=lambda e: e[1]))
    ms = rec["mustacheStretch"]
    M["mustache"].update(worstStretch=max(((n, v["worstStretch"]) for n, v in ms.items()), key=lambda e: e[1]),
                         worstSqueeze=min(((n, v["worstSqueeze"]) for n, v in ms.items()), key=lambda e: e[1]), stretchPerShape=ms)
    M["fit"] = rec["fitted"].get("fit")
    M["passingThrough"] = dict(note="cases where a tooth, the gums or tongue, or an eyeball is inside skin (lip, cheek, lid) that it was not inside at rest",
                               cases=len(through), list=through,
                               secondReadingNote="beside each case of a tooth, the gums or the tongue (B897 4): how many of its points lie inside by the normal of the nearest place itself (see SecondReading), and how far they are from the nearest surface. A case whose points all lie outside by it and more than 3 mm from the nearest surface carries the words '" + SecondReading.EDGE + "'. Every case still counts in `cases`.",
                               casesWithTheWordsAtAnEdge=sum(1 for c in through if c.get("secondReading", {}).get("reading")),
                               casesWithNoPointInsideByTheSecondReading=sum(1 for c in through if "secondReading" in c and c["secondReading"].get("pointsInsideByTheNearestPlacesOwnNormal") == 0))
    M["insideTheMouthLining"] = dict(note="the same test against the dark lining of the mouth, which is behind the teeth and never seen from outside", cases=len(through_lining), list=through_lining)
    M["perShape"] = per
    json.dump(M, open(out_path, "w"), indent=1)
    print("METRICS", json.dumps(dict(files={k: (v["points"], v["bytes"], v["shapeNamesFound"]) for k, v in M["files"].items()}, rest=M["atRest"], lids=M["lids"], presets=M["presets"],
                                     mustache={k: v for k, v in M["mustache"].items() if k != "stretchPerShape"}, cases=len(through), worstStretch=M["stretch"]["worst"], worst99=M["stretch"]["worst99"])))


if __name__ == "__main__":
    main()
