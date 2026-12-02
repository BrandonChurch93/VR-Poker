"""Build one man's head from one starting head, by script, with no window.

  .tools/blender/blender --background --factory-startup --python \
      pipeline/blender/look/build_head.py -- <config/showcase.json> <man> <template id> <out folder> [--stills=presets,speech,stretch] [--export]

Reads: faces.* from the config (shape names, presets' order, budgets), look.json
(the route's own numbers), speech_from_units.json, and the man's file
(pipeline/blender/<man>/<man>.json: his sculpt, his shape corrections, what he
carries, his four presets). Writes into the out folder: record.json (everything
measured), stills (--stills) and the film and rough .glb (--export).
Nothing here knows a template by name except templates.py and look.json.
"""
import hashlib
import json
import math
import os
import platform
import sys
import time

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import sculpt as SC      # noqa: E402
import templates as TP   # noqa: E402

T0 = time.perf_counter()
ARGV = sys.argv[sys.argv.index("--") + 1:]
CONFIG_PATH, MAN, TEMPLATE, OUT = ARGV[:4]
FLAGS = set(ARGV[4:])
CFG = json.load(open(CONFIG_PATH))
LOOK = json.load(open(os.path.join(HERE, "look.json")))
SPEECH = json.load(open(os.path.join(HERE, "speech_from_units.json")))
MAN_PATH = os.path.join(HERE, "..", MAN.lower(), MAN.lower() + ".json")
MANCFG = json.load(open(MAN_PATH))
for _name, _own in MANCFG.get("presetTuning", {}).get(sys.argv[sys.argv.index("--") + 3], {}).items():
    MANCFG["presets"][_name].update(_own)      # this template's own weights for a preset
TOOLS = os.path.join(HERE, "..", "..", "..", ".tools", "templates")
NAMES = TP.shape_names(CFG, MAN)
FACES = CFG["faces"]
os.makedirs(OUT, exist_ok=True)
REC = {"man": MAN, "template": TEMPLATE, "seconds": {}, "notes": []}
SOFT = ("skin", "mouth_interior")
MOUTH = ("teeth_upper", "teeth_lower", "tongue", "gums")
CLAY = {"skin": (0.62, 0.34, 0.27), "hair": (0.12, 0.075, 0.05), "stand": (0.30, 0.24, 0.30), "mouth_interior": (0.05, 0.015, 0.015),
        "gums": (0.55, 0.25, 0.25), "tongue": (0.62, 0.3, 0.3), "teeth_upper": (0.86, 0.82, 0.70),
        "teeth_lower": (0.86, 0.82, 0.70), "eye": (0.92, 0.90, 0.84), "iris": (0.10, 0.06, 0.04),
        "cigar": (0.36, 0.21, 0.11), "band": (0.78, 0.62, 0.22), "ember": (0.55, 0.12, 0.04)}


def lap(name):
    global T0
    REC["seconds"][name] = round(time.perf_counter() - T0, 2)
    T0 = time.perf_counter()


# ---------------------------------------------------------------- Blender bits
def new_object(name, verts, polys, uvs=None, mats=None, mat_of_poly=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(p) for p in polys])
    if uvs is not None:
        layer = me.uv_layers.new(name="UVMap")
        layer.data.foreach_set("uv", np.array([c for u in uvs for c in u], dtype=np.float32).ravel())
    if mats:
        for m in mats:
            me.materials.append(m)
        me.polygons.foreach_set("material_index", np.array(mat_of_poly, dtype=np.int32))
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), dtype=bool))
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def read_mesh(me):
    co = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get("co", co)
    polys = [tuple(p.vertices) for p in me.polygons]
    uvs = None
    if me.uv_layers:
        d = me.uv_layers[0].data
        uvs = [tuple((d[i].uv[0], d[i].uv[1]) for i in p.loop_indices) for p in me.polygons]
    mi = np.empty(len(me.polygons), dtype=np.int32)
    me.polygons.foreach_get("material_index", mi)
    return co.reshape(-1, 3).copy(), polys, uvs, mi


def clay(name, rgb, vertex_colour=False, rough=0.8):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    if vertex_colour:
        a = m.node_tree.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "Col"
        m.node_tree.links.new(a.outputs["Color"], b.inputs["Base Color"])
    return m


def with_modifier(H, parts, kind, **kw):
    """run a Blender modifier over the head's points; returns (evaluate(coords), cleanup)."""
    sel = np.where(np.isin(H["part"], parts))[0]
    remap = -np.ones(len(H["part"]), dtype=np.int64)
    remap[sel] = np.arange(len(sel))
    order = sorted(set(H["part"][sel]))
    pp = [(i, p) for i, p in enumerate(H["polys"]) if remap[p[0]] >= 0]
    mats = [bpy.data.materials.new("tmp_" + o) for o in order]
    ob = new_object("tmp", H["verts"][sel], [tuple(remap[list(p)]) for _, p in pp],
                    [H["uvs"][i] for i, _ in pp] if H["uvs"] else None, mats,
                    [order.index(H["part"][p[0]]) for _, p in pp])
    mod = ob.modifiers.new("m", kind)
    for k, v in kw.items():
        setattr(mod, k, v)

    def ev(co=None, full=False):
        if co is not None:
            ob.data.vertices.foreach_set("co", np.asarray(co[sel], dtype=np.float64).ravel())
            ob.data.update()
        dg = bpy.context.evaluated_depsgraph_get()
        dg.update()
        eo = ob.evaluated_get(dg)
        me = eo.to_mesh()
        if full:
            r = read_mesh(me)
        else:
            a = np.empty(len(me.vertices) * 3)
            me.vertices.foreach_get("co", a)
            r = a.reshape(-1, 3).copy()
        eo.to_mesh_clear()
        return r

    def done():
        bpy.data.objects.remove(ob)
    return ev, done, order, sel


def subdivide(H, levels):
    ev, done, order, sel = with_modifier(H, list(set(H["part"])), "SUBSURF", levels=levels, render_levels=levels)
    V, polys, uvs, mi = ev(full=True)
    part = np.empty(len(V), dtype=object)
    for p, m in zip(polys, mi):
        for i in p:
            part[i] = order[m]
    floor = LOOK["deltaFloorM"]
    shapes = {}
    for k, d in H["shapes"].items():
        dd = ev(H["verts"] + d) - V
        dd[np.linalg.norm(dd, axis=1) < floor] = 0.0
        shapes[k] = dd
    ev(H["verts"])
    done()
    return dict(verts=V, polys=polys, uvs=uvs, part=part, shapes=shapes)


def reduce(H, budget, keep_names):
    """fewer points: each part is decimated on its own, then every shape is carried
    over by where each new point sits on the old surface."""
    counts = {p: int((H["part"] == p).sum()) for p in sorted(set(H["part"]))}
    want = {p: min(counts[p], LOOK["roughParts"].get(p, counts[p])) for p in counts if p != "skin"}
    want["skin"] = budget - sum(want.values())
    Vn, Pn, Un, partn, coln = [], [], [], [], []
    Sn = {k: [] for k in keep_names}
    off = 0
    groups = [[p for p in SOFT if p in counts]] + [[p] for p in counts if p not in SOFT]   # skin and socket are one piece
    for grp in groups:
        have, aim = sum(counts[p] for p in grp), sum(want[p] for p in grp)
        ev, done, order, sel = with_modifier(H, grp, "DECIMATE", ratio=min(1.0, aim / have))
        V, polys, uvs, mi = ev(full=True)
        done()
        old = H["verts"][sel]
        remap = -np.ones(len(H["part"]), dtype=np.int64)
        remap[sel] = np.arange(len(sel))
        tris = []
        for q in H["polys"]:
            if remap[q[0]] >= 0:
                r = remap[list(q)]
                tris += [(r[0], r[i], r[i + 1]) for i in range(1, len(r) - 1)]
        tris = np.array(tris)
        tree = BVHTree.FromPolygons([tuple(v) for v in old], [tuple(t) for t in tris])
        # normals of the new points, to keep a point of one lip from landing on the other
        n_new = np.zeros_like(V)
        for q in polys:
            a = V[list(q)]
            n = np.cross(a[1] - a[0], a[2] - a[0])
            for i in q:
                n_new[i] += n
        n_new /= np.maximum(np.linalg.norm(n_new, axis=1), 1e-12)[:, None]
        tn = np.cross(old[tris[:, 1]] - old[tris[:, 0]], old[tris[:, 2]] - old[tris[:, 0]])
        tn /= np.maximum(np.linalg.norm(tn, axis=1), 1e-12)[:, None]
        idx = np.zeros((len(V), 3), dtype=np.int64)
        wts = np.zeros((len(V), 3))
        for i, v in enumerate(V):
            hits = tree.find_nearest_range(Vector(v), 0.002) or [tree.find_nearest(Vector(v))]
            dmin = min(h[3] for h in hits)
            best = max((h for h in hits if h[3] <= dmin + 0.0004), key=lambda h: float(tn[h[2]] @ n_new[i]))
            t = tris[best[2]]
            a, b, c = old[t]
            q = np.array(best[0])
            v0, v1, v2 = b - a, c - a, q - a
            d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1
            den = d00 * d11 - d01 * d01 or 1e-20
            w1 = (d11 * d20 - d01 * d21) / den
            w2 = (d00 * d21 - d01 * d20) / den
            idx[i] = t
            wts[i] = (1 - w1 - w2, w1, w2)
        for k in keep_names:
            d = H["shapes"][k][sel]
            dd = (d[idx] * wts[:, :, None]).sum(1)
            dd[np.linalg.norm(dd, axis=1) < LOOK["deltaFloorM"]] = 0.0
            Sn[k].append(dd)
        coln.append((H["colour"][sel][idx] * wts[:, :, None]).sum(1))
        Vn.append(V)
        Pn += [tuple(int(i) + off for i in q) for q in polys]
        Un += uvs if uvs else []
        partn += list(H["part"][sel][idx[np.arange(len(V)), wts.argmax(1)]])
        off += len(V)
    return dict(verts=np.vstack(Vn), polys=Pn, uvs=Un if H["uvs"] else None, part=np.array(partn, dtype=object),
                shapes={k: np.vstack(v) for k, v in Sn.items()}, colour=np.vstack(coln),
                eyes=H["eyes"], cigar=H.get("cigar"))


def vertex_normals(V, polys):
    N = np.zeros_like(V)
    for p in polys:
        a = V[list(p)]
        n = np.cross(a[1] - a[0], a[-1] - a[0])
        for i in p:
            N[i] += n
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]


# ---------------------------------------------------------------- the head
def make(levels):
    """template -> the man's head at one density. Returns H with verts, polys, uvs,
    part, shapes (every name), colour, eyes and what he carries."""
    T = TP.load(TEMPLATE, TOOLS, NAMES, LOOK)
    REC["template_notes"] = T["notes"]
    REC["template_missing"] = T["missing"]
    eyes = {}
    for side in ("L", "R"):
        c, r, share = SC.fit_sphere(T["verts"][T["part"] == "eye_" + side])
        eyes[side] = dict(c0=c, r0=r, fitShare=round(share, 3))
    keep = np.where(~np.isin(T["part"], ("eye_L", "eye_R")))[0]
    remap = -np.ones(len(T["verts"]), dtype=np.int64)
    remap[keep] = np.arange(len(keep))
    kp = [i for i, p in enumerate(T["polys"]) if remap[p[0]] >= 0]
    H = dict(verts=T["verts"][keep], polys=[tuple(remap[list(T["polys"][i])]) for i in kp],
             uvs=[T["uvs"][i] for i in kp] if T["uvs"] else None, part=T["part"][keep],
             shapes={k: d[keep] for k, d in T["shapes"].items()})
    bag = LOOK["templates"][TEMPLATE].get("mouthBag")
    if bag and not (H["part"] == "mouth_interior").any():
        add_bag(H, bag)
    if levels:
        H = subdivide(H, levels)
    P0 = H["verts"]
    part = H["part"]
    S = SC.Sculpt(MANCFG["sculpt"])
    dm = MANCFG["sculpt"].get("dome")
    if dm:                      # templates differ in how high the skull is; both are brought to the man's own
        top0 = float(P0[part == "skin"][:, 2].max())
        S.dome = (dm["fromM"], (dm["topM"] - dm["fromM"]) / (top0 - dm["fromM"]))
        REC["dome"] = dict(template_top_m=round(top0, 4), factor=round(S.dome[1], 3))
    er = MANCFG["sculpt"]["eyeRigid"]
    for e in eyes.values():
        S.eyes.append((e["c0"], e["r0"] * er["innerRadii"], e["r0"] * er["outerRadii"], MANCFG["sculpt"]["eyeScale"]))
        e["c"] = S.raw(e["c0"][None])[0]
        e["r"] = e["r0"] * MANCFG["sculpt"]["eyeScale"]
    soft = np.isin(part, SOFT)
    cm = P0[part == "teeth_upper"].mean(0)
    J = S.jacobian_diag(cm)
    Wc = S.raw(cm[None])[0]
    W = np.empty_like(P0)
    W[soft] = S.warp(P0[soft])
    W[~soft] = Wc + (P0[~soft] - cm) * J
    for pname, mv in LOOK["templates"][TEMPLATE].get("mouthPartsShiftM", {}).items():
        if pname != "note":
            W[part == pname] += np.array(mv)
    shapes = {}
    for k, d in H["shapes"].items():
        nd = np.zeros_like(d)
        rows = np.where((d != 0).any(1))[0]
        rs, rm = rows[soft[rows]], rows[~soft[rows]]
        nd[rs] = S.warp(P0[rs] + d[rs]) - W[rs]
        nd[rm] = d[rm] * J
        shapes[k] = nd
    REC["mouth_parts_scale"] = [round(float(x), 3) for x in J]
    # the clay surface: raised strips (brows, fringe) and thumb marks, along the normal
    N = vertex_normals(W, H["polys"])
    skin = part == "skin"
    lift = np.zeros(len(W))
    hair = np.zeros(len(W))
    for r in MANCFG["sculpt"]["reliefs"]:
        m = SC.relief_mask(P0, r) * skin
        lift += m * r["heightM"]
        hair = np.maximum(hair, m)
    lift += SC.thumb_marks(P0, MANCFG["sculpt"]["thumbMarks"]) * skin
    W = W + N * lift[:, None]
    colour = np.array([CLAY.get(p, CLAY["skin"]) for p in part])
    colour = colour * (1 - hair[:, None]) + np.array(CLAY["hair"]) * hair[:, None]
    H.update(verts=W, shapes=shapes, colour=colour, eyes=eyes, rest0=P0)
    builder_shapes(H)
    for k, g in MANCFG.get("shapeGain", {}).items():
        H["shapes"][k] = H["shapes"][k] * g
    for k, g in MANCFG.get("shapeGainByTemplate", {}).get(TEMPLATE, {}).items():
        H["shapes"][k] = H["shapes"][k] * g
    clear_eyes(H)
    for k in NAMES:
        if not (H["shapes"][k] != 0).any():
            raise SystemExit(f"FAIL: shape {k} moves nothing")
    return H


def add_bag(H, bag):
    c, r = np.array(bag["at"]), np.array(bag["radius"])
    rows, cols = 9, 16
    V, P = [], []
    for i in range(rows + 1):
        th = math.pi * i / rows
        for j in range(cols):
            ph = 2 * math.pi * j / cols
            V.append(c + r * np.array([math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)]))
    for i in range(rows):
        for j in range(cols):
            q = (i * cols + j, i * cols + (j + 1) % cols, (i + 1) * cols + (j + 1) % cols, (i + 1) * cols + j)
            if all(V[k][1] > bag["frontCutY"] for k in q):
                P.append(q[::-1])          # faces look inward
    V = np.array(V)
    used = sorted({k for q in P for k in q})
    rm = {k: n for n, k in enumerate(used)}
    n0 = len(H["verts"])
    lower = np.where(H["part"] == "teeth_lower")[0]
    w = SC.smooth(c[2] + 0.004, c[2] - 0.02, V[used][:, 2])
    for k, d in H["shapes"].items():
        mv = d[lower].mean(0)
        H["shapes"][k] = np.vstack([d, w[:, None] * mv[None]])
    H["verts"] = np.vstack([H["verts"], V[used]])
    H["polys"] += [tuple(n0 + rm[k] for k in q) for q in P]
    if H["uvs"] is not None:
        H["uvs"] += [tuple((0.0, 0.0) for _ in q) for q in P]
    H["part"] = np.concatenate([H["part"], np.array(["mouth_interior"] * len(used), dtype=object)])
    REC["notes"].append(f"mouth bag added by the builder: {len(used)} points (the template has no inside of the mouth)")


def builder_shapes(H):
    """names the template does not bring: tongue moves, the speech shapes as mixes, what the man carries."""
    P0, part, sh = H["rest0"], H["part"], H["shapes"]
    made = {}
    tg = SPEECH["tongue"]
    if (part == "tongue").any():
        tmask = (part == "tongue").astype(float)
    else:
        b = tg["box"]
        jo = np.linalg.norm(sh["jawOpen"], axis=1) > 0
        tmask = ((part == "gums") & jo) * (1 - SC.smooth(b["xHalf"] * 0.7, b["xHalf"], np.abs(P0[:, 0]))) \
            * SC.smooth(b["yFront"], b["yFront"] + 0.006, P0[:, 1]) * (1 - SC.smooth(b["yBack"] - 0.01, b["yBack"], P0[:, 1])) \
            * SC.smooth(b["zLow"], b["zTop"], P0[:, 2])
        REC["notes"].append(f"tongue found by place in the gums piece: {int((tmask > 0.5).sum())} points")
    ty = P0[tmask > 0.5][:, 1] if (tmask > 0.5).any() else np.array([0.0, 0.01])
    front = 1 - SC.smooth(ty.min(), ty.min() + 0.6 * (ty.max() - ty.min()), P0[:, 1])
    J = np.array(REC["mouth_parts_scale"])
    helpers = {"tongueTip": (tmask * front)[:, None] * np.array(tg["tipLiftM"]) * J,
               "tongueBack": (tmask * (1 - front))[:, None] * np.array(tg["backLiftM"]) * J}
    if "tongueOut" not in sh:
        sh["tongueOut"] = (tmask * (0.35 + 0.65 * front))[:, None] * np.array(tg["outM"]) * J
        made["tongueOut"] = "builder: the tongue slid forward"
    for name in FACES["shapes"]["visemes"]:
        if name in sh:
            continue
        d = np.zeros_like(H["verts"])
        for k, w in SPEECH["mixes"][name].items():
            d += w * (helpers[k] if k in helpers else sh[k])
        made[name] = "builder: mix " + json.dumps(SPEECH["mixes"][name])
        sh[name] = d
    for name in FACES["shapes"]["visemes"]:
        if not (sh[name] != 0).any():      # silence: glTF needs a target that moves something
            lip = np.argmax(np.linalg.norm(sh["mouthClose"], axis=1))
            sh[name][lip] = (0, 0, LOOK["deltaFloorM"] * 5)
            made[name] = made.get(name, "template: moves nothing") + "; one point moved a hair so the file keeps the name"
    cg = MANCFG.get("cigar")
    if cg:
        side = 1 if cg["side"] == "Left" else -1
        V = H["verts"]
        skin = part == "skin"
        dsm = np.linalg.norm(sh[cg["cornerFrom"] + cg["side"]], axis=1) * skin
        corner = V[np.argmax(dsm)]
        a0 = corner + np.array([-side * cg["inFromCornerM"], 0, 0])
        near = skin & (np.hypot(V[:, 0] - a0[0], V[:, 2] - a0[2]) < 0.006)
        a0[1] = V[near][:, 1].min() + cg["behindLipM"]
        ax = np.array(cg["direction"], dtype=float) * (side, 1, 1)
        ax /= np.linalg.norm(ax)
        r = cg["radiusM"]
        rel = V - a0
        t = rel @ ax
        radial = rel - t[:, None] * ax
        dist = np.linalg.norm(radial, axis=1)
        win = SC.smooth(-cg["insideM"] - 0.008, -cg["insideM"] + 0.002, t) * (1 - SC.smooth(0.004, 0.012, t))
        fade = 1 - SC.smooth(1.2 * r, cg["reachRadii"] * r, dist)
        push = (np.sqrt(dist ** 2 + (r * win) ** 2) - dist) * fade * np.isin(part, SOFT)
        u = radial / np.maximum(dist, 1e-9)[:, None]
        d = u * push[:, None]
        d[np.linalg.norm(d, axis=1) < LOOK["deltaFloorM"]] = 0.0
        sh[cg["shape"]] = d
        made[cg["shape"]] = "builder: lips pushed round the thing he holds"
        newd = np.linalg.norm((V + d - a0) - ((V + d - a0) @ ax)[:, None] * ax, axis=1)
        ring = np.where(skin & (newd < 1.35 * r) & (t > -0.008) & (t < 0.006))[0]
        H["cigar"] = dict(a0=a0, axis=ax, ring=ring, corner=corner)
    for k in NAMES:
        if k not in sh:
            raise SystemExit(f"FAIL: no shape and no recipe for {k}")
    H["shapes"] = {k: sh[k] for k in NAMES}
    REC["shapes_from_template"] = [k for k in NAMES if k not in made]
    REC["shapes_made_by_builder"] = made


def clear_eyes(H, gap=0.0003):
    """skin never sits inside an eyeball, at rest or at any shape's full value."""
    V, skin = H["verts"], np.isin(H["part"], SOFT)
    moved = 0
    for e in H["eyes"].values():
        def push(P):
            v = P - e["c"]
            d = np.linalg.norm(v, axis=1)
            inside = d < e["r"] + gap
            out = P.copy()
            out[inside] = e["c"] + v[inside] / np.maximum(d[inside], 1e-9)[:, None] * (e["r"] + gap)
            return out, inside
        near = np.where(skin & (np.linalg.norm(V - e["c"], axis=1) < 3 * e["r"]))[0]
        newrest, ins = push(V[near])
        moved += int(ins.sum())
        for k, d in H["shapes"].items():
            rows = near[(d[near] != 0).any(1) | ins]
            tgt, _ = push(V[rows] + d[rows])
            d[rows] = tgt - push(V[rows])[0]
        V[near] = newrest
    REC["eye_clearance_points_moved_at_rest"] = moved


def build_objects(H, names, one_material=False):
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes):            # so that the head's mesh keeps the plain name the game looks for
        if m.users == 0:
            bpy.data.meshes.remove(m)
    order = [p for p in ("skin", "mouth_interior", "gums", "tongue", "teeth_upper", "teeth_lower") if (H["part"] == p).any()]
    if one_material:      # for export: one material makes the head one mesh in three.js, found by its name; parts keep their colour per point
        order = ["head"]
        mats = [clay("clay_head", CLAY["skin"], vertex_colour=True)]
    else:
        mats = [clay("clay_" + p, CLAY[p], vertex_colour=(p == "skin")) for p in order]
    head = new_object("head", H["verts"], H["polys"], H["uvs"], mats, [0 if one_material else order.index(H["part"][p[0]]) for p in H["polys"]])
    col = head.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    col.data.foreach_set("color", np.c_[H["colour"], np.ones(len(H["colour"]))].astype(np.float32).ravel())
    head.shape_key_add(name="Basis", from_mix=False)
    for k in names:
        kb = head.shape_key_add(name=k, from_mix=False)
        kb.data.foreach_set("co", (H["verts"] + H["shapes"][k]).ravel())
    objs = {"head": head}
    em = [clay("clay_eye", CLAY["eye"], rough=0.35), clay("clay_iris", CLAY["iris"], rough=0.3)]
    for side, e in H["eyes"].items():
        V, P, M = [], [], []
        rows, cols = 14, 20
        iris_rows = max(1, round(MANCFG.get("irisHalfAngleDeg", 26) / (180 / rows)))
        for i in range(rows + 1):
            th = math.pi * i / rows            # pole on -Y: the way he looks
            for j in range(cols):
                ph = 2 * math.pi * j / cols
                V.append((e["r"] * math.sin(th) * math.cos(ph), -e["r"] * math.cos(th), e["r"] * math.sin(th) * math.sin(ph)))
        for i in range(rows):
            for j in range(cols):
                P.append((i * cols + j, i * cols + (j + 1) % cols, (i + 1) * cols + (j + 1) % cols, (i + 1) * cols + j))
                M.append(1 if i < iris_rows else 0)
        ob = new_object("eyeball_" + side, V, P, None, em, M)
        ob.location = e["c"]
        ob.parent = head
        objs["eyeball_" + side] = ob
    cg = H.get("cigar")
    if cg:
        c = MANCFG["cigar"]
        cm = [clay("clay_cigar", CLAY["cigar"]), clay("clay_band", CLAY["band"]), clay("clay_ember", CLAY["ember"])]
        V, P, M = [], [], []
        seg, r, L = 20, c["radiusM"] * 0.96, c["lengthM"]
        stations = [(-c["insideM"], 0.6), (-c["insideM"] + 0.004, 1.0), (L * 0.42, 1.0), (L * 0.42, 1.05), (L * 0.52, 1.05), (L * 0.52, 1.0), (L - 0.012, 1.0), (L - 0.012, 0.98), (L - 0.002, 0.9), (L, 0.5)]
        z = cg["axis"]
        x = np.cross(z, (0, 0, 1.0)); x /= np.linalg.norm(x)
        y = np.cross(z, x)
        for t, k in stations:
            for j in range(seg):
                a = 2 * math.pi * j / seg
                V.append(z * t + (x * math.cos(a) + y * math.sin(a)) * r * k)
        for i in range(len(stations) - 1):
            for j in range(seg):
                P.append((i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j))
                M.append(1 if i == 3 else 2 if i >= 7 else 0)
        P.append(tuple(range(seg))[::-1]); M.append(0)
        P.append(tuple(range((len(stations) - 1) * seg, len(stations) * seg))); M.append(2)
        ob = new_object("cigar", V, P, None, cm, M)
        ob.location = cg["a0"]
        ob.parent = head
        objs["cigar"] = ob
    return objs


def pose(H, objs, weights, carried=True):
    kb = objs["head"].data.shape_keys.key_blocks
    for k in kb:
        if k.name != "Basis":
            k.value = float(weights.get(k.name, 0.0))
    deg = LOOK["eyeTurnDegrees"]
    w = lambda n: float(weights.get(n, 0.0))
    for side, name, sx in (("L", "Left", 1), ("R", "Right", -1)):
        yaw = sx * (deg["out"] * w("eyeLookOut" + name) - deg["in"] * w("eyeLookIn" + name))
        pitch = deg["down"] * w("eyeLookDown" + name) - deg["up"] * w("eyeLookUp" + name)
        objs["eyeball_" + side].rotation_euler = (math.radians(pitch), 0, math.radians(yaw))
    if "cigar" in objs:
        cg = H["cigar"]
        objs["cigar"].hide_render = not carried
        own = MANCFG["cigar"]["shape"]
        off = sum((w(k) * H["shapes"][k][cg["ring"]].mean(0) for k in weights if k != own and k in H["shapes"]), np.zeros(3))
        objs["cigar"].location = cg["a0"] + off


# ---------------------------------------------------------------- the stretch of the surface
def stretch_table(H, names):
    V, skin = H["verts"], H["part"] == "skin"
    tris = np.array([(p[0], p[i], p[i + 1]) for p in H["polys"] if skin[p[0]] for i in range(1, len(p) - 1)])
    lim = LOOK["stretch"]

    def metric(P):
        a, b = P[tris[:, 1]] - P[tris[:, 0]], P[tris[:, 2]] - P[tris[:, 0]]
        return (a * a).sum(1), (a * b).sum(1), (b * b).sum(1)
    e0, f0, g0 = metric(V)
    area = 0.5 * np.sqrt(np.maximum(e0 * g0 - f0 * f0, 1e-30))
    ok = area > 1e-12
    rows = []
    for k in names:
        d = H["shapes"][k]
        mv = (d[tris] != 0).any(2).any(1) & ok
        if not mv.any():
            rows.append(dict(shape=k, triangles_moved=0)); continue
        e1, f1, g1 = metric(V + d)
        A = e0 * g0 - f0 * f0
        B = -(e0 * g1 + g0 * e1 - 2 * f0 * f1)
        C = e1 * g1 - f1 * f1
        disc = np.sqrt(np.maximum(B * B - 4 * A * C, 0))
        smax = np.sqrt(np.maximum((-B + disc) / (2 * A), 0))[mv]
        smin = np.sqrt(np.maximum((-B - disc) / (2 * A), 0))[mv]
        ar = area[mv]
        worst = np.where(mv)[0][np.argmax(np.where(ar > np.percentile(ar, 20), smax, 0))]
        rows.append(dict(shape=k, farthest_mm=round(float(np.linalg.norm(d[skin], axis=1).max()) * 1000, 1),
                         triangles_moved=int(mv.sum()), moved_area_cm2=round(float(ar.sum()) * 1e4, 2),
                         stretch_max=round(float(smax.max()), 3), stretch_p99=round(float(np.percentile(smax, 99)), 3),
                         squeeze_min=round(float(smin.min()), 3), squeeze_p01=round(float(np.percentile(smin, 1)), 3),
                         area_stretched_cm2=round(float(ar[smax > lim["stretchedOver"]].sum()) * 1e4, 2),
                         area_squeezed_cm2=round(float(ar[smin < lim["squeezedUnder"]].sum()) * 1e4, 2),
                         worst_at=[round(float(x), 4) for x in (V + d)[tris[worst]].mean(0)],
                         worst_normal=[round(float(x), 3) for x in np.cross(V[tris[worst, 1]] - V[tris[worst, 0]], V[tris[worst, 2]] - V[tris[worst, 0]])
                                       / (2 * area[worst])]))
    return rows


# ---------------------------------------------------------------- stills
def studio():
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = LOOK["render"]["samples"]
    sc.cycles.use_denoising = True
    sc.render.threads_mode = "AUTO"
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes["Background"]
    bg.inputs[0].default_value = (0.82, 0.82, 0.82, 1)
    bg.inputs[1].default_value = LOOK["render"]["world"]
    seen = nt.nodes.new("ShaderNodeBackground")          # what the camera sees behind him: a plain light backdrop
    k = LOOK["render"]["backdrop"]
    seen.inputs[0].default_value = (k, k, k, 1)
    mix, lp = nt.nodes.new("ShaderNodeMixShader"), nt.nodes.new("ShaderNodeLightPath")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
    nt.links.new(bg.outputs[0], mix.inputs[1])
    nt.links.new(seen.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], nt.nodes["World Output"].inputs["Surface"])
    sc.world = w
    L = bpy.data.lights.new("key", "AREA")
    L.energy, L.size = LOOK["render"]["keyWatts"], 1.6
    lo = bpy.data.objects.new("key", L)
    lo.location = (-0.9, -1.7, 0.8)
    sc.collection.objects.link(lo)
    lo.rotation_euler = (Vector((0, 0, -0.03)) - lo.location).to_track_quat("-Z", "Y").to_euler()
    cam = bpy.data.cameras.new("cam")
    cam.sensor_fit, cam.sensor_height, cam.lens = "VERTICAL", 24, 90
    co = bpy.data.objects.new("cam", cam)
    sc.collection.objects.link(co)
    sc.camera = co
    return co


def shoot(cam, path, centre, height, size, direction=(0, -1, 0)):
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.resolution_percentage = 100
    d = Vector(direction).normalized()
    dist = height * cam.data.lens / cam.data.sensor_height
    cam.location = Vector(centre) + d * dist
    cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = path
    sc.render.image_settings.file_format = "PNG"
    bpy.ops.render.render(write_still=True)


def stills(H, objs, table, which, prefix=""):
    cam = studio()
    V, skin = H["verts"], H["part"] == "skin"
    fr = MANCFG["frame"]
    if prefix:                      # the rough head is framed exactly as the film head was
        top, chin = REC["frame"]["top_z"], REC["frame"]["chin_z"]
    else:
        P0 = H["rest0"]
        top = V[skin][:, 2].max()
        mid = skin & (np.abs(P0[:, 0]) < 0.006) & (P0[:, 1] < 0.0) & (P0[:, 2] > -0.135)
        chin = V[mid][:, 2].min()
    hf = (top - chin) / (fr["chinShare"] - fr["topShare"])
    cz = top + fr["topShare"] * hf - hf / 2
    if not prefix:
        REC["frame"] = dict(top_z=round(float(top), 4), chin_z=round(float(chin), 4), frame_height_m=round(float(hf), 4))
    R = LOOK["render"]
    os.makedirs(os.path.join(OUT, "stills"), exist_ok=True)
    st = MANCFG.get("stand")
    if st:
        sm = clay("clay_stand", CLAY["stand"])
        for nm, loc, sca in (("stand_neck", (0, st["neckBackM"], chin - st["neckHalfHeightM"] + st["neckTopAboveChinM"]), (st["neckRadiusM"][0], st["neckRadiusM"][1], st["neckHalfHeightM"])),
                             ("stand_shoulders", (0, st["neckBackM"], chin - st["dropM"]), tuple(st["shouldersM"]))):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1, location=loc)
            o = bpy.context.object
            o.name, o.scale = nm, sca
            o.data.materials.append(sm)
            o.data.polygons.foreach_set("use_smooth", np.ones(len(o.data.polygons), dtype=bool))
    if "profile" in which:
        pose(H, objs, MANCFG["presets"][FACES["expressions"]["order"][0]])
        shoot(cam, os.path.join(OUT, "stills", "profile.png"), (0, 0.06, cz), hf, R["panel"], (1, -0.05, 0))
    for i, name in enumerate(FACES["expressions"]["order"] if "presets" in which else []):
        pose(H, objs, MANCFG["presets"][name])
        shoot(cam, os.path.join(OUT, "stills", f"{prefix}preset_{i + 1}.png"), (0, 0, cz), hf, R["panel"])
    lap(prefix + "stills_presets")
    if prefix:
        return
    for tag, wts in (LOOK["render"]["eyePoses"].items() if "eyes" in which else []):
        pose(H, objs, wts, carried=False)
        shoot(cam, os.path.join(OUT, "stills", f"eyes_{tag}.png"), (0, 0, 0.004), LOOK["render"]["eyeHeightM"], LOOK["render"]["eyes"])
    lap("stills_eyes")
    for name in FACES["shapes"]["visemes"] if "speech" in which else []:
        pose(H, objs, {name: 1.0}, carried=False)
        shoot(cam, os.path.join(OUT, "stills", f"speech_{name}.png"), (0, 0, chin + fr["mouthShare"] * (top - chin)), fr["mouthHeightM"], R["mouth"])
    lap("stills_speech")
    rank = sorted([r for r in table if r.get("triangles_moved")], key=lambda r: -r["stretch_p99"])[: LOOK["stretch"]["worstCrops"] if "stretch" in which else 0]
    for o in bpy.data.objects:
        if o.name.startswith("stand_") and rank:
            o.hide_render = True          # the crops show the head only
    for n, r in enumerate(rank):
        nrm = np.array(r["worst_normal"])
        d = nrm * 0.5 + np.array([0, -1, 0]) * 0.5
        d[2] = max(min(d[2], 0.3), -0.3)
        for tag, wts in (("rest", {}), ("full", {r["shape"]: 1.0})):
            pose(H, objs, wts, carried=False)
            shoot(cam, os.path.join(OUT, "stills", f"stretch_{n + 1}_{tag}.png"), r["worst_at"], 0.085, R["crop"], d)
    REC["stretch_crops"] = [dict(rank=n + 1, shape=r["shape"], stretch_p99=r["stretch_p99"], stretch_max=r["stretch_max"]) for n, r in enumerate(rank)]
    lap("stills_stretch")


# ---------------------------------------------------------------- export
def glb_points(path):
    import struct
    with open(path, "rb") as f:
        f.read(12)
        n, _ = struct.unpack("<II", f.read(8))
        g = json.loads(f.read(n))
    out = {}
    for m in g["meshes"]:
        out[m["name"]] = sum(g["accessors"][p["attributes"]["POSITION"]]["count"] for p in m["primitives"])
    return out


def export(H, names, path):
    objs = build_objects(H, names, one_material=True)
    pose(H, objs, {})
    t = time.perf_counter()
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=False, export_apply=False, export_yup=True,
                              export_texcoords=True, export_normals=True, export_tangents=False, export_materials="EXPORT",
                              export_morph=True, export_morph_normal=False, export_morph_tangent=False,
                              export_try_sparse_sk=True, export_try_omit_sparse_sk=False, export_animations=False, export_vertex_color="ACTIVE",
                              export_skins=False, export_cameras=False, export_lights=False, export_extras=False)
    pts = glb_points(path)
    return dict(file=os.path.basename(path), bytes=os.path.getsize(path), mb=round(os.path.getsize(path) / 1e6, 2),
                points=pts, head_points=pts.get("head"), shapes=len(names), export_seconds=round(time.perf_counter() - t, 2))


def main():
    budgets = FACES["budgets"]
    film_b, rough_b = budgets["film"]["headPoints"], budgets["rough"]["headPoints"]
    H0 = make(0)
    lap("build_native")
    n0 = len(H0["verts"])
    # film: the densest form of the layout that fits the budget (one subdivision is about 4 times the points)
    levels = 1 if n0 * 4.3 <= film_b else 0
    H = make(levels) if levels else H0
    lap("build_film")
    REC["film_layout"] = "template layout subdivided once" if levels else "template layout as it comes"
    REC["points"] = dict(native=n0, film=len(H["verts"]), parts={p: int((H["part"] == p).sum()) for p in sorted(set(H["part"]))})
    table = stretch_table(H, NAMES)
    REC["stretch"] = table
    lap("stretch")
    objs = build_objects(H, NAMES)
    lap("objects")
    WHICH = [f.split("=")[1].split(",") for f in FLAGS if f.startswith("--stills=")]
    if WHICH:
        stills(H, objs, table, WHICH[0])
    if "--export" in FLAGS:
        base = os.path.join(OUT, f"{MAN.lower()}-head")
        REC["exports"] = []
        e = export(H, NAMES, base + ".film.glb")
        e["budget"] = film_b
        REC["exports"].append(e)
        lap("export_film")
        used = set(FACES["shapes"]["visemes"])
        for p in MANCFG["presets"].values():
            used |= set(p)
        rn = [k for k in NAMES if k in used]
        HR = H0
        how = "template layout as it comes"
        target = rough_b
        for attempt in range(5):
            if attempt or n0 * 1.06 > rough_b:
                HR = reduce(H0, int(target), rn)
                how = "template layout decimated (collapse), shapes carried over by nearest place on the old surface"
            e = export(HR, rn, base + ".rough.glb")
            if e["head_points"] <= rough_b:
                break
            target = target * rough_b / e["head_points"] * 0.985
        e["budget"] = rough_b
        e["how"] = how
        e["shape_rule"] = budgets["rough"].get("shapes")
        REC["exports"].append(e)
        REC["rough_shape_names"] = rn
        lap("export_rough")
        if WHICH and "rough" in WHICH[0]:      # the four presets again on the rough head, to see what the reduction costs
            stills(HR, build_objects(HR, rn), table, ["presets"], prefix="rough_")
    REC["blender"] = bpy.app.version_string
    REC["machine"] = dict(cores=os.cpu_count(), platform=platform.platform())
    REC["scripts_sha256"] = {os.path.relpath(p, os.path.join(HERE, "..", "..", "..")): hashlib.sha256(open(p, "rb").read()).hexdigest()
                             for p in [os.path.abspath(__file__), os.path.join(HERE, "sculpt.py"), os.path.join(HERE, "templates.py"),
                                       os.path.join(HERE, "look.json"), os.path.join(HERE, "speech_from_units.json"), os.path.abspath(MAN_PATH)]}
    REC["seconds"]["total"] = round(sum(REC["seconds"].values()), 2)
    json.dump(REC, open(os.path.join(OUT, "record.json"), "w"), indent=1, default=lambda o: o.tolist() if hasattr(o, "tolist") else str(o))
    print("RECORD", os.path.join(OUT, "record.json"), REC["seconds"])


main()
