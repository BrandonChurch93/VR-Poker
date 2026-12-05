"""Vince's head from numbers to files and pictures (Blender).

  blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- <work folder> export <film.glb> <rough.glb>
  blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- <work folder> render <out folder> <body.glb> [samples]

export: reads <work>/head.npz and geometry.json (finish_head.py), writes both files and <work>/export.json
        (points, sizes, shape names found, teeth and tongue through lip or cheek for every shape).
render: Cycles stills of the film head on his body: one soft light, a plain mid-grey ground behind him.
"""
import json, math, os, sys, time
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

ARGS = sys.argv[sys.argv.index("--") + 1:]
WORK, MODE = ARGS[0], ARGS[1]
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
LOOK = json.load(open(os.path.join(ROOT, "pipeline", "blender", "look", "look.json")))
GEO = json.load(open(os.path.join(WORK, "geometry.json")))
NAMES = GEO["names"]
PART_NUMBER = {"skin": 0, "teeth_upper": 1, "teeth_lower": 2, "tongue": 3, "gums": 4, "mouth_interior": 5, "hair": 6, "brow": 7}
SOFT = ("skin", "mouth_interior")
FILM = {"teeth_upper": 1250, "teeth_lower": 1250, "gums": 900, "tongue": 420}     # the film head's hidden parts are thinned; skin, hair and brows keep every point
HAIR_ROUGH = 0.46
BROW_ROUGH = 0.5        # the brow is the hair's clay, worked as smooth: its strands catch the light as F2's do
ROUGH = {"budget": 6600, "browRimSinkMm": 0.8, "normalsFromFilm": False, "normalsKeepOwnUnder": 0.0, "teethNormals": {"parts": ["teeth_upper", "teeth_lower"], "share": 0.65, "archCentreFromBackMm": 15.0}, "parts": {"hair": 1200, "brow": 160, "teeth_upper": 420, "teeth_lower": 420, "gums": 240, "tongue": 120, "mouth_interior": 220}}
# The rough file is drawn in 4 draws and under 14,000 triangles (lead's B383 (5), B496 (4)): the skin with the hair, the
# teeth and the tongue as ONE primitive under the skin's material, each eyeball one primitive, the pick one. So on the
# rough head the hair has the skin's roughness and no comb-line picture: its points lie on the flat margin of the skin's
# pictures (maps.py) and carry their own colour over the picture's value there; the white and the iris of an eyeball are
# one material with the two colours on the faces' corners.
_MARGIN = {}


def margin():
    """The middle of the largest square that is flat in both of the skin's pictures (their unpainted margin), as a UV of
    the head, with the square's side in pixels and the colour picture's value there as a linear number: the rough head's
    hair lies on it, so no picture's mark and no neighbour in a smaller copy of the picture reaches it."""
    if _MARGIN:
        return _MARGIN
    flat = None
    for name, colour_data in (("skin_colour.png", True), ("skin_normal.png", False)):
        im = picture(name, colour_data)
        w, h = im.size
        px = np.empty(w * h * 4, dtype=np.float32); im.pixels.foreach_get(px)
        px = px.reshape(h, w, 4)[:, :, :3]                     # row 0 is the picture's bottom row, as v runs
        f = np.abs(px - px[0, 0]).max(axis=2) < 0.25 / 255
        flat = f if flat is None else flat & f
        if colour_data:
            c = float(px[0, 0, 0])
            value = c if im.colorspace_settings.name != "sRGB" or c > 1.0 else (c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    h, w = flat.shape
    I = np.zeros((h + 1, w + 1), dtype=np.int64); I[1:, 1:] = flat.cumsum(0).cumsum(1)
    for side in range(min(h, w) // 2, 7, -8):
        full = (I[side:, side:] - I[:-side, side:] - I[side:, :-side] + I[:-side, :-side]) == side * side
        ys, xs = np.nonzero(full)
        if len(ys):
            _MARGIN.update({"uv": [round((float(xs[0]) + side / 2) / w, 5), round((float(ys[0]) + side / 2) / h, 5)], "squarePx": int(side), "pictureLinear": round(value, 5)})
            return _MARGIN
    raise SystemExit("the skin's pictures have no flat margin for the rough head's hair")
T0 = time.time()

# The rough head's normal picture (lead's B826 (3)): the film head's shaded normal baked into the rough head's own tangent
# space (bake_normal.py). The skin's first unwrapping is a view from the front that lays everything behind the ears on one
# flat margin, so the picture has an unwrapping of its own, one UV a point (no point is split): the direction of each
# point from a centre between the ears, laid out as a disc with the face's forward direction in the middle. linearToDeg
# of it take linearShare of the half picture; what lies further round (the scalp under the hair, the nape) is pressed
# into the rim. Hair, brows, teeth, gums and tongue lie on one flat texel in the picture's corner.
# The picture goes into the file as a PNG: MEASURED on the first bake, the exporter's JPEG at 88 (colour at half size)
# turned the picture's normals by a median 0.64, 1 in 10 over 3.0 and 1 in 100 over 11.5 degrees. So the rough file keeps
# each picture in its source's format, and the skin's colour picture is handed over as the JPEG at 88 it was before.
ROUGH_NORMAL = {"file": "rough_skin_normal.png", "flatFile": "rough_flat_normal.png", "colourFile": "skin_colour_q88.jpg", "uvMap": "UVMap2", "size": 1024,
                "centreM": [0.0, 0.09, 0.0], "linearToDeg": 130.0, "linearShare": 0.44, "rim": 0.47, "flatUv": [0.03, 0.03],
                "reachMm": 4.0, "minAgree": 0.2, "longestEdgeUv": 0.2, "borderPx": 8,
                # the jaw's lower edge in the file's axes, [z front, y up] in metres; see bake_normal.under_the_jaw
                "smoothUnderTheJaw": {"sigmaMm": 6.0, "softMm": 16.0,
                                      "line": [[-0.10, -0.105], [-0.08, -0.115], [-0.04, -0.135], [0.0, -0.150], [0.03, -0.172]]},
                # the hair's grooves: the film hair's tile laid out once, unrolled, along the picture's top rows (the
                # skin's disc ends at row 30, its border at row 22); every hair point sits on the one row, at its own
                # place across the strands, so the page's frame has one arm only, across the strands, as the film's has
                "hairStrip": {"tile": "hair_normal.png", "rows": [0, 18], "row": 8, "x": [8.0, 1016.0], "u": [0.5, 17.5]},
                # the hair's own roughness on the one material: a picture of 4 by 64 on the same second unwrapping, its
                # top two rows (32 rows of the normal picture; the skin begins at its row 245) the film hair's roughness, the rest the skin's.
                # The hair reads those two rows alone.
                "roughness": {"file": "rough_roughness.png", "width": 4, "height": 64, "hairRows": 2}}
ROUGH_NORMAL_NOW = {"file": ROUGH_NORMAL["file"]}


def far_uv(H):
    """The rough head's second unwrapping (see ROUGH_NORMAL), in Blender's UV (v up)."""
    S = ROUGH_NORMAL
    d = H["verts"] - np.array(S["centreM"])                  # the head's frame: +x his left, +y back, +z up
    r = np.maximum(np.linalg.norm(d, axis=1), 1e-9)
    th = np.degrees(np.arccos(np.clip(-d[:, 1] / r, -1, 1)))
    ph = np.arctan2(d[:, 2], d[:, 0])
    rad = np.where(th <= S["linearToDeg"], S["linearShare"] * th / S["linearToDeg"],
                   S["linearShare"] + (S["rim"] - S["linearShare"]) * (th - S["linearToDeg"]) / (180.0 - S["linearToDeg"]))
    uv = np.c_[0.5 + rad * np.cos(ph), 0.5 + rad * np.sin(ph)]
    flat = ~np.isin(H["part"], ("skin", "mouth_interior"))
    uv[flat] = S["flatUv"]
    G = S.get("hairStrip")
    if G:
        hairy = H["part"] == "hair"
        u = H["uv"][hairy, 0]
        if u.min() < G["u"][0] or u.max() > G["u"][1]:
            raise SystemExit("the hair's places across the strands (%.3f to %.3f) leave the strip's %s" % (u.min(), u.max(), G["u"]))
        x = G["x"][0] + (u - G["u"][0]) / (G["u"][1] - G["u"][0]) * (G["x"][1] - G["x"][0])
        uv[hairy] = np.c_[x / S["size"], np.full(len(x), 1.0 - (G["row"] + 0.5) / S["size"])]
    return uv


def hair_strip(pic):
    """Writes the film hair's tile into the strip's rows of the rough head's normal picture (rows from the top, 0..1):
    per texel the mean slope of the tile over the stretch of it the texel covers, so a groove narrower than a texel
    keeps its mean lean. Returns what was counted."""
    S = ROUGH_NORMAL; G = S["hairStrip"]
    im = picture(G["tile"], False)
    w, h = im.size
    px = np.empty(w * h * 4, dtype=np.float32); im.pixels.foreach_get(px)
    row = px.reshape(h, w, 4)[0, :, :3].astype(float) * 2.0 - 1.0
    slope = row[:, 0] / np.maximum(row[:, 2], 1e-3)             # the tile leans across the strands only (its green is flat)
    sub = 16
    cols = (np.arange(S["size"] * sub) + 0.5) / sub             # the picture's x in texels
    u = G["u"][0] + (cols - G["x"][0]) / (G["x"][1] - G["x"][0]) * (G["u"][1] - G["u"][0])
    t = (u % 1.0) * w - 0.5
    i0 = np.floor(t).astype(int); f = t - i0
    s = (slope[i0 % w] * (1 - f) + slope[(i0 + 1) % w] * f).reshape(S["size"], sub).mean(1)
    n = np.c_[s, np.zeros_like(s), np.ones_like(s)]; n /= np.linalg.norm(n, axis=1)[:, None]
    pic[G["rows"][0]:G["rows"][1] + 1, :, :] = (n * 0.5 + 0.5)[None, :, :]
    lean = np.degrees(np.arctan(np.abs(s)))
    return {"tile": G["tile"], "tileTexels": w, "texelsOfTheStripATile": round((G["x"][1] - G["x"][0]) / (G["u"][1] - G["u"][0]), 2),
            "steepestLeanDeg": {"tile": round(float(np.degrees(np.arctan(np.abs(slope).max()))), 1), "strip": round(float(lean.max()), 1)},
            "meanLeanDeg": {"tile": round(float(np.degrees(np.arctan(np.abs(slope))).mean()), 2), "strip": round(float(lean.mean()), 2)}}


CAPPED = {}
BROW_RIM = {}


def lap(s):
    print(f"[{time.time() - T0:6.1f}s] {s}", flush=True)


def load():
    D = np.load(os.path.join(WORK, "head.npz"))
    return dict(verts=D["verts"].astype(float), part=D["part"].astype(object), colour=D["colour"].astype(float), uv=D["uv"].astype(float),
                polys=[tuple(int(i) for i in p if i >= 0) for p in D["polys"]],
                shapes={k[6:]: D[k].astype(float) for k in D.files if k.startswith("shape_")})


def new_object(name, verts, polys, mats=None, mat_of_poly=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(float(x) for x in v) for v in verts], [], [tuple(p) for p in polys])
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    for m in mats or []:
        me.materials.append(m)
    if mat_of_poly is not None:
        me.polygons.foreach_set("material_index", list(mat_of_poly))
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    return ob


def picture(name, colour_data):
    im = bpy.data.images.load(os.path.join(WORK, name), check_existing=True)
    im.colorspace_settings.name = "sRGB" if colour_data else "Non-Color"
    return im


def clay(name, rgb, vertex_colour=False, rough=0.78, normal=None, colour=None, coat=0.0, coat_rough=0.05, normal_uv=None, rough_map=None):
    """normal, colour: file names of maps.py's pictures in the work folder (the head's own UVs)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    # one-sided in the file (glTF doubleSided false). MEASURED Dec 5 in the game's scene from the seat at 3x on the rough
    # file of 6459e728: with the materials two-sided, 1-pixel light dots ran along the jaw's, the neck's and the ear's
    # outlines (a back face at the outline drawn lit); with them one-sided the dots were gone. Nothing of the head is meant
    # to be seen from behind: backs.py casts rays at the file from all round at five faces and counts first hits on a back.
    m.use_backface_culling = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    if coat > 0:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = coat_rough
    if vertex_colour:
        a = nt.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "Col"
        if colour:
            t = nt.nodes.new("ShaderNodeTexImage"); t.image = picture(colour, True)
            mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1.0
            nt.links.new(a.outputs["Color"], mx.inputs[6]); nt.links.new(t.outputs["Color"], mx.inputs[7])
            nt.links.new(mx.outputs[2], b.inputs["Base Color"])
        else:
            nt.links.new(a.outputs["Color"], b.inputs["Base Color"])
    if normal:
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = picture(normal, False)
        nm = nt.nodes.new("ShaderNodeNormalMap"); nm.uv_map = normal_uv or "UVMap"
        if normal_uv:                                       # the picture's own unwrapping: the file's normalTexture.texCoord
            um = nt.nodes.new("ShaderNodeUVMap"); um.uv_map = normal_uv
            nt.links.new(um.outputs["UV"], t.inputs["Vector"])
        nt.links.new(t.outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    if rough_map:                                           # (file, unwrapping): the file's green is the roughness itself
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = picture(rough_map[0], False); t.interpolation = "Linear"
        um = nt.nodes.new("ShaderNodeUVMap"); um.uv_map = rough_map[1]
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(um.outputs["UV"], t.inputs["Vector"]); nt.links.new(t.outputs["Color"], sep.inputs["Color"])
        nt.links.new(sep.outputs["Green"], b.inputs["Roughness"])
    return m


def ball(r, rings, cols=24, out_sign=0.0):
    V, P, M = [], [], []
    ia, pa = math.radians(GEO["eye"]["irisHalfAngleDeg"]), math.radians(GEO["eye"]["pupilHalfAngleDeg"])
    ca, cb = ia + math.radians(GEO["eye"]["corneaPastIrisDeg"]), GEO["eye"]["corneaBulgeM"]
    th_all = [0.0, pa * 0.5, pa, pa + (ia - pa) * 0.5, ia, ca] + [ca + (math.pi - ca) * (i + 1) / rings for i in range(rings)]
    for th in th_all:                              # pole on -Y: the way he looks
        rr = r + (cb * math.cos(0.5 * math.pi * th / ca) ** GEO["eye"].get("corneaPower", 2.0) if th < ca else 0.0)        # the clear dome over the iris (finish_head.py cornea)
        for j in range(cols):
            ph = 2 * math.pi * j / cols
            V.append((rr * math.sin(th) * math.cos(ph), -rr * math.cos(th), rr * math.sin(th) * math.sin(ph)))
    for i in range(len(th_all) - 1):
        for j in range(cols):
            if i == 0:
                P.append((j, cols + j, cols + (j + 1) % cols))
            else:
                P.append((i * cols + j, (i + 1) * cols + j, (i + 1) * cols + (j + 1) % cols, i * cols + (j + 1) % cols))
            # 2 the pupil, 1 the iris's ring round it, 0 the white. MEASURED on F2's rest tile (lead's B557, irisring.py in
            # the jaw step's records): the ring reads 47.9 / 31.2 / 28.4 and the disc inside it 36.5 / 22.0 / 19.3
            M.append(2 if th_all[i + 1] <= pa + 1e-9 else 1 if th_all[i + 1] <= ia + 1e-9 else 0)
    # at rest he looks up a little under his lids (eyes.restUpDeg): the ball is a ball, so turning it moves nothing but
    # the iris. It is built turned, so the node's own turn at rest stays nought and the page's turns (src/faces) add to it.
    up = math.radians(GEO["eye"].get("restUpDeg", 0.0))
    V = [(x, y * math.cos(up) + z * math.sin(up), -y * math.sin(up) + z * math.cos(up)) for x, y, z in V]
    # and turned out a little (eyes.towardNoseM, finish_head.py): the ball's middle stands nearer the nose, the iris where it was
    t = out_sign * math.radians(GEO["eye"].get("restOutDeg", 0.0))
    V = [(x * math.cos(t) - y * math.sin(t), x * math.sin(t) + y * math.cos(t), z) for x, y, z in V]
    return V, P, M


def pick_mesh():
    t = GEO["toothpick"]
    ax = Vector(t["axis"])
    side = ax.cross(Vector((0, 0, 1))).normalized(); up = side.cross(ax).normalized()
    stations = [(-t["insideM"], 0.15), (-t["insideM"] + 0.006, 1.0), (t["lengthM"] - t["insideM"] - 0.012, 1.0), (t["lengthM"] - t["insideM"], 0.12)]
    V, P = [], []
    n = t["sides"]
    for s, k in stations:
        for j in range(n):
            a = 2 * math.pi * j / n
            V.append(tuple(ax * s + (side * math.cos(a) + up * math.sin(a)) * t["radiusM"] * k))
    for i in range(len(stations) - 1):
        for j in range(n):
            P.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    P.append(tuple(range(n))[::-1]); P.append(tuple(range((len(stations) - 1) * n, len(stations) * n)))
    # every face the other way round: as written above they all faced the stick's own middle (MEASURED Dec 5 with backs.py on
    # the rough file: 601 of its rays met the stick's back first at rest), which a one-sided material draws as the far wall
    P = [p[::-1] for p in P]
    return V, P


# The lower lid's lip (lead's B731 (2)). The lid is a sheet with a front and a lining and a narrow lip between them that faces
# up. A smooth normal at the lid's edge is the mean of the front's and the lip's, so the edge is shaded as a little floor:
# under a lamp from above it is the lightest thing on the face, a light rim under the eye (MEASURED Dec 5 in the game's
# scene from the seat at 3x: the rim stays with the eyeball made black, so it is the lid and not the white). F2's lower lid
# has no such floor: its skin rolls to the eye and ends in a soft dark line. So the points of the lip and of the edge are
# given the normal the lid's FRONT has there, which is the way straight out from the eyeball's middle; the points
# themselves do not move, and no shape changes. A point is turned by how far its own normal is from that way.
# The lining (the side that faces the eyeball, never seen from outside) is left as it is, and so is the inner corner, where the
# sheet turns on itself: turned there, the corner's small triangles drew as light jags on the white in the front still.
LIP = {"withinMm": 5.5, "belowMm": [2.0, 22.0], "acrossMm": 31.0, "fromShare": 0.2, "toShare": 0.8, "liningShare": [-0.9, -0.4], "noseSideMm": [15.0, 19.0]}
LIP_TURNED = {}


def lid_lip_normals(head, H):
    me = head.data
    n0 = np.zeros(len(me.vertices) * 3, dtype=np.float32); me.vertices.foreach_get("normal", n0); n0 = n0.reshape(-1, 3).astype(float)
    P = np.asarray(H["verts"], float); n1 = n0.copy(); out = {}
    given = H.get("normals")
    if given is not None:                               # the rough head: the film surface's normals where reduce() carried them over
        has = ~np.isnan(given[:, 0])
        n1[has] = given[has]
    for side, e in GEO["eyes"].items():
        v = P - np.array(e["c"]); d = np.linalg.norm(v, axis=1); rad = v / np.maximum(d, 1e-9)[:, None]
        zone = (H["part"] == "skin") & (d < e["r"] + LIP["withinMm"] * 1e-3) & (v[:, 2] < -LIP["belowMm"][0] * 1e-3) & (v[:, 2] > -LIP["belowMm"][1] * 1e-3) \
            & (v[:, 1] < 0) & (np.abs(v[:, 0]) < LIP["acrossMm"] * 1e-3)
        t = np.clip(((n0 * rad).sum(1) - LIP["fromShare"]) / (LIP["toShare"] - LIP["fromShare"]), 0, 1)
        dot = (n0 * rad).sum(1)
        u = np.clip((dot - LIP["liningShare"][0]) / (LIP["liningShare"][1] - LIP["liningShare"][0]), 0, 1)
        nose = -np.sign(e["c"][0]) * v[:, 0] * 1e3
        q = np.clip((nose - LIP["noseSideMm"][0]) / (LIP["noseSideMm"][1] - LIP["noseSideMm"][0]), 0, 1)
        w = np.where(zone, (1 - t * t * (3 - 2 * t)) * (u * u * (3 - 2 * u)) * (1 - q * q * (3 - 2 * q)), 0.0)
        m = n1 * (1 - w)[:, None] + rad * w[:, None]
        n1 = m / np.maximum(np.linalg.norm(m, axis=1), 1e-9)[:, None]
        k = w > 0.02
        ang = np.degrees(np.arccos(np.clip((n1[k] * n0[k]).sum(1), -1, 1)))
        out[side] = {"pointsTurned": int(k.sum()), "medianDeg": round(float(np.median(ang)), 1) if k.any() else 0.0, "mostDeg": round(float(ang.max()), 1) if k.any() else 0.0,
                     "upShareBefore": round(float(n0[k, 2].mean()), 3) if k.any() else 0.0, "upShareAfter": round(float(n1[k, 2].mean()), 3) if k.any() else 0.0}
    me.normals_split_custom_set_from_vertices([tuple(float(x) for x in n) for n in n1])
    return out


# The neck's lower end is an open ring (74 edges on the film head, 67 on the rough one). With the skin one-sided the
# collar must cover it from every place, and it does not: MEASURED in the game's scene (whole-game e6807c57) with the head
# and the neck's bones turned back 14 + 8 degrees at the laugh, from [-0.3, 1.05, 1.0] the ring's front edge stands clear
# of the collar and 45 pixels (0.375 mm each) are the tube's inside with the room behind (lead's B758 (2)). The mend the
# lead names: a cap inside the ring, one-sided like the rest, on its own points so the neck's normals at the ring stay
# as they are. The cap's points carry the ring's own moves in every shape (all zero there today).
CAP = {"withinM": 0.02}


def cap_neck(H):
    V, polys = H["verts"], H["polys"]
    seen = {}
    for p in polys:
        for a, b in zip(p, p[1:] + p[:1]):
            seen[(a, b)] = seen.get((a, b), 0) + 1
    low = V[:, 2].min() + CAP["withinM"]
    ring = [(a, b) for (a, b) in seen if (b, a) not in seen and V[a, 2] < low and V[b, 2] < low and H["part"][a] == "skin" and H["part"][b] == "skin"]
    pts = sorted({i for e in ring for i in e})
    if len(ring) < 8 or len(pts) != len(ring):
        raise SystemExit(f"the neck's ring is not one closed run of edges: {len(ring)} edges on {len(pts)} points")
    new = {i: len(V) + k for k, i in enumerate(pts)}
    mid = len(V) + len(pts)
    take = np.array(pts)
    out = dict(H)
    out["verts"] = np.vstack([V, V[take], V[take].mean(0)[None]])
    out["polys"] = list(polys) + [(new[b], new[a], mid) for (a, b) in ring]      # against the skin's own way round the edge: the cap faces out of the tube
    out["part"] = np.array(list(H["part"]) + ["skin"] * (len(pts) + 1), dtype=object)
    for k in ("colour", "uv"):
        out[k] = np.vstack([H[k], H[k][take], H[k][take].mean(0)[None]])
    out["shapes"] = {k: np.vstack([d, d[take], d[take].mean(0)[None]]) for k, d in H["shapes"].items()}
    if H.get("normals") is not None:
        out["normals"] = np.vstack([H["normals"], np.full((len(pts) + 1, 3), np.nan)])     # the cap keeps its own
    n = np.zeros(3)
    for (a, b) in ring:
        n += np.cross(V[a] - V[b], out["verts"][mid] - V[b])
    if n[2] > 0:
        raise SystemExit("the neck's cap faces up into the tube")
    return out, {"edges": len(ring), "pointsAdded": len(pts) + 1, "trianglesAdded": len(ring), "facesDownShare": round(float(-n[2] / np.linalg.norm(n)), 3)}


def build_objects(H, names, ball_rings=10, one_draw=False):
    """one_draw: the rough file's way (see ROUGH): the head one primitive, each eyeball one."""
    # the hair is the same clay worked smoother: its own material on the same mesh, so the comb marks catch the light
    hairy = H["part"] == "hair"
    browy = H["part"] == "brow"
    uv, colour = H["uv"].copy(), H["colour"].copy()
    if one_draw:
        mg = margin()
        uv[hairy] = mg["uv"]
        uv[browy] = 0.004                        # the flat, plain place of the skin's pictures: the rough head's brow has no strands
        colour[hairy] /= mg["pictureLinear"]
        head = new_object("head", H["verts"], H["polys"], [clay("clay_head", GEO["colours"]["skin"], vertex_colour=True, normal=ROUGH_NORMAL_NOW["file"], colour=ROUGH_NORMAL["colourFile"], normal_uv=ROUGH_NORMAL["uvMap"],
                                                           rough_map=(roughness_picture(), ROUGH_NORMAL["uvMap"]))])
    else:
        head = new_object("head", H["verts"], H["polys"], [clay("clay_head", GEO["colours"]["skin"], vertex_colour=True, normal="skin_normal.png", colour="skin_colour.png"),
                                                           clay("clay_hair", GEO["colours"]["hair"], vertex_colour=True, rough=HAIR_ROUGH, normal="hair_normal.png"),
                                                           clay("clay_brow", GEO["colours"]["brow"], vertex_colour=True, rough=BROW_ROUGH, normal="brow_normal.png")],
                          [1 if hairy[p[0]] else 2 if browy[p[0]] else 0 for p in H["polys"]])
        # the brow's own material has no colour picture, so its points drop the headroom the skin's colour picture carries
        colour[browy] /= json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sculpt.json")))["maps"]["colour"].get("headroom", 1.0)
    LIP_TURNED.clear(); LIP_TURNED.update(lid_lip_normals(head, H))
    uvl = head.data.uv_layers.new(name="UVMap")
    li = np.zeros(len(head.data.loops), dtype=np.int32); head.data.loops.foreach_get("vertex_index", li)
    uvl.data.foreach_set("uv", uv[li].astype(np.float32).ravel())
    if one_draw:
        uv2 = head.data.uv_layers.new(name=ROUGH_NORMAL["uvMap"])
        uv2.data.foreach_set("uv", far_uv(H)[li].astype(np.float32).ravel())
        head.data.uv_layers.active = uvl; uvl.active_render = True
    head.data.name = "head"
    col = head.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    col.data.foreach_set("color", np.c_[colour, np.ones(len(colour))].astype(np.float32).ravel())
    head.shape_key_add(name="Basis", from_mix=False)
    for k in names:
        kb = head.shape_key_add(name=k, from_mix=False)
        kb.data.foreach_set("co", (H["verts"] + H["shapes"][k]).ravel())
    objs = {"head": head}
    # the eyeball is wet, as Sal's is (pipeline/blender/look/build_head.py on agent/scene-sal-body): a smooth ball under a
    # clear coat. Nothing is painted on it; its highlight is the lamp's own mirror image.
    wet = GEO["eye"]["wet"]
    if one_draw:
        em = [clay("clay_eye", (1.0, 1.0, 1.0), vertex_colour=True, rough=wet["roughness"], coat=wet["coat"], coat_rough=wet["coatRoughness"])]
    else:
        em = [clay("clay_eye", GEO["colours"]["eye"], rough=wet["roughness"], coat=wet["coat"], coat_rough=wet["coatRoughness"]),
              clay("clay_iris", GEO["colours"]["iris"], rough=wet["roughness"], coat=wet["coat"], coat_rough=wet["coatRoughness"]),
              clay("clay_pupil", GEO["colours"]["pupil"], rough=wet["roughness"], coat=wet["coat"], coat_rough=wet["coatRoughness"])]
    for side, e in GEO["eyes"].items():
        V, P, M = ball(e["r"], ball_rings, out_sign=1.0 if side == "L" else -1.0)
        ob = new_object("eyeball_" + side, V, P, em, None if one_draw else M)
        if one_draw:                                        # the three colours on the faces' corners, so the iris and the pupil keep their edges
            ca = ob.data.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
            per = np.array([(*GEO["colours"][("eye", "iris", "pupil")[M[pl.index]]], 1.0) for pl in ob.data.polygons for _ in pl.loop_indices], dtype=np.float32)
            ca.data.foreach_set("color", per.ravel())
        ob.location = e["c"]; ob.parent = head
        ob.data["castShadow"] = False                       # the head alone casts (lead's B460 (2)): read off the glTF mesh's extras
        objs["eyeball_" + side] = ob
    V, P = pick_mesh()
    ob = new_object("toothpick", V, P, [clay("clay_toothpick", GEO["colours"]["toothpick"], rough=0.6)])
    ob.location = GEO["toothpick"]["a0"]; ob.parent = head
    ob.data["castShadow"] = False
    objs["toothpick"] = ob
    return objs


def ride_of(H):
    return H.get("ride") or GEO["toothpick"]["ride"]


def pose(H, objs, weights):
    head = objs["head"]
    for kb in head.data.shape_keys.key_blocks[1:]:
        kb.value = float(weights.get(kb.name, 0.0))
    at = Vector(GEO["toothpick"]["a0"])
    for k, w in weights.items():
        if k in ride_of(H):
            at += Vector(ride_of(H)[k]) * w
    objs["toothpick"].location = at
    # the eyeballs are turned by code on the page (src/faces): here the same turn, from the head's own eyeTurnDegrees
    lim = LOOK["eyeTurnDegrees"]
    for side, word, sx in (("L", "Left", 1.0), ("R", "Right", -1.0)):
        g = lambda n: float(weights.get("eyeLook" + n + word, 0.0))
        pitch = math.radians(g("Down") * lim["down"] - g("Up") * lim["up"])
        yaw = math.radians(sx * (g("Out") * lim["out"] - g("In") * lim["in"]))
        objs["eyeball_" + side].rotation_euler = (pitch, 0.0, yaw)


def yup(v):
    return [round(float(v[0]), 6), round(float(v[2]), 6), round(float(-v[1]), 6)]


def glb_points(path):
    import struct
    with open(path, "rb") as f:
        f.read(12)
        n, _ = struct.unpack("<II", f.read(8))
        g = json.loads(f.read(n))
    out = {}
    for node in g["nodes"]:
        if "mesh" in node:
            out[node["name"]] = sum(g["accessors"][p["attributes"]["POSITION"]]["count"] for p in g["meshes"][node["mesh"]]["primitives"])
    names = g["meshes"][[n for n in g["nodes"] if n.get("name") == "head"][0]["mesh"]].get("extras", {}).get("targetNames", [])
    return out, names


def glb_draws(path):
    """What the written file costs to draw, read back from it: a draw a primitive, its triangles, and which meshes say
    they cast no shadow (the head alone casts, lead's B460 (2))."""
    import struct
    with open(path, "rb") as f:
        f.read(12)
        n, _ = struct.unpack("<II", f.read(8))
        g = json.loads(f.read(n))
    out = {"draws": 0, "triangles": 0, "casting": [], "sayCastShadowFalse": [], "byNode": {}}
    for node in g["nodes"]:
        if "mesh" not in node:
            continue
        m = g["meshes"][node["mesh"]]
        tris = [g["accessors"][p["indices"]]["count"] // 3 for p in m["primitives"]]
        out["draws"] += len(tris); out["triangles"] += sum(tris); out["byNode"][node["name"]] = tris
        out["sayCastShadowFalse" if m.get("extras", {}).get("castShadow") is False else "casting"].append(node["name"])
    return out


def export(H, names, path, ball_rings, one_draw=False):
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes):
        if m.users == 0:
            bpy.data.meshes.remove(m)
    for m in list(bpy.data.materials):
        bpy.data.materials.remove(m)
    H, CAPPED[one_draw] = cap_neck(H)
    objs = build_objects(H, names, ball_rings, one_draw)
    pose(H, objs, {})
    head = objs["head"]
    # the root carries the head's own step from the body's mount (see sculpt.json "mount")
    root = bpy.data.objects.new("vince_head", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = tuple(GEO["record"]["mountStepM"])
    root["mountStepM"] = [float(x) for x in GEO["record"]["mountStepM"]]
    head.parent = root
    head["eyeTurnDegrees"] = {k: float(v) for k, v in LOOK["eyeTurnDegrees"].items()}
    head["blinkShutAt"] = {("left" if s == "L" else "right"): (v["shut_at"] if v["shut_at"] is not None else -1.0) for s, v in GEO["lids"].items()}
    head["partNumbers"] = dict(PART_NUMBER)
    pa = head.data.attributes.new("_PART", "FLOAT", "POINT")
    pa.data.foreach_set("value", np.array([PART_NUMBER.get(p, 0) for p in H["part"]], dtype=np.float32))
    ride = ride_of(H)
    objs["toothpick"]["rideM"] = {k: yup(v) for k, v in ride.items() if k in names}
    objs["toothpick"]["ridesOn"] = "head"
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=False, export_apply=False, export_yup=True,
                              export_texcoords=True, export_normals=True, export_tangents=False, export_materials="EXPORT",
                              export_morph=True, export_morph_normal=False, export_morph_tangent=False,
                              export_try_sparse_sk=True, export_try_omit_sparse_sk=False, export_animations=False, export_vertex_color="ACTIVE",
                              export_image_format="AUTO" if one_draw else "JPEG", export_image_quality=88, export_jpeg_quality=88, export_skins=False, export_cameras=False, export_lights=False, export_extras=True, export_attributes=True)
    pts, found = glb_points(path)
    return dict(file=os.path.basename(path), bytes=os.path.getsize(path), mb=round(os.path.getsize(path) / 1e6, 3), points=pts,
                points_all=int(sum(pts.values())), shapes_in_file=len(found), shapes_wanted=len(names), missing=[n for n in names if n not in found])


# ---------------------------------------------------------------- fewer points
CARRIED = {}
TEETH_N = {}


def reduce(H, keep_names, plan=None):
    """plan None: the rough head (every part to its ROUGH count, the skin to what is left of the budget).
    plan given ({part: points}): only those parts are thinned, every other part is kept point for point."""
    part = H["part"]
    counts = {p: int((part == p).sum()) for p in sorted(set(part))}
    if plan is None:
        want = {p: min(counts[p], ROUGH["parts"].get(p, counts[p])) for p in counts if p != "skin"}
        want["skin"] = ROUGH["budget"] - sum(want.values())
        groups = [[q for q in g if q in counts] for g in (("skin", "mouth_interior"), ("gums", "tongue"))] + \
                 [[q] for q in counts if q not in ("skin", "mouth_interior", "gums", "tongue")]
    else:
        want = {p: min(counts[p], plan.get(p, counts[p])) for p in counts}
        groups = [[q for q in g if q in counts] for g in (("skin", "mouth_interior"), ("gums", "tongue"))] + \
                 [[q] for q in counts if q not in ("skin", "mouth_interior", "gums", "tongue")]
    Vn, Pn, partn, coln, uvn, Nn = [], [], [], [], [], []
    Sn = {k: [] for k in keep_names}
    off = 0
    for grp in groups:
        p = "+".join(grp)
        counts[p], want[p] = sum(counts[q] for q in grp), sum(want[q] for q in grp)
        sel = np.where(np.isin(part, grp))[0]
        remap = -np.ones(len(part), dtype=np.int64); remap[sel] = np.arange(len(sel))
        pp = [tuple(int(remap[i]) for i in q) for q in H["polys"] if remap[q[0]] >= 0]
        assert min(min(q) for q in pp) >= 0, p
        if counts[p] <= want[p]:                               # kept point for point
            for k in keep_names:
                Sn[k].append(H["shapes"][k][sel])
            coln.append(H["colour"][sel]); Vn.append(H["verts"][sel]); uvn.append(H["uv"][sel]); Nn.append(np.full((len(sel), 3), np.nan))
            Pn += [tuple(int(i) + off for i in q) for q in pp]
            partn += list(part[sel])
            off += len(sel)
            continue
        ob = new_object("tmp", H["verts"][sel], pp)
        md = ob.modifiers.new("d", "DECIMATE"); md.ratio = min(1.0, want[p] / counts[p])
        dg = bpy.context.evaluated_depsgraph_get()
        dg.update()
        eo = ob.evaluated_get(dg)
        me = eo.to_mesh()
        V = np.array([v.co[:] for v in me.vertices]); polys = [tuple(int(i) for i in q.vertices) for q in me.polygons]
        eo.to_mesh_clear()
        bpy.data.objects.remove(ob)
        lap(f"reduced {p}: {counts[p]} -> {len(V)}")
        old = H["verts"][sel]
        if grp == ["brow"]:
            # The brow's roll is open only along its foot, which lies under the skin all round (film: 0 of each brow's 114
            # rim points over the skin). Thinning it lifted rim points off the skin: MEASURED on the rough file of ac3fbe9e,
            # one at each brow's nose end 3.2 and 3.3 mm over the skin, so from his side the roll's inside was the first
            # thing hit over the nose's root and the room showed through it (12 to 20 pixels of 0.375 mm in the game's
            # scene from the seat and two corners of the head's box, lead's B758 (2)). Each rim point of the thinned
            # roll goes back onto the nearest rim point of the roll it was thinned from.
            def rim_of(ps):
                seen = {}
                for q in ps:
                    for u, w in zip(q, q[1:] + q[:1]):
                        seen[(min(u, w), max(u, w))] = seen.get((min(u, w), max(u, w)), 0) + 1
                return np.array(sorted({i for e, c in seen.items() if c == 1 for i in e}), dtype=np.int64)
            r_old, r_new = rim_of(pp), rim_of(polys)
            near = np.linalg.norm(V[r_new][:, None, :] - old[r_old][None], axis=2).argmin(1)
            moved = np.linalg.norm(V[r_new] - old[r_old][near], axis=1)
            V[r_new] = old[r_old][near]
            # the thinned skin does not lie where the film's does (MEASURED after the step above: 2 rim points of his right
            # brow still 0.0 to 0.37 mm over the rough skin), so the rim goes sinkMm further in, level, toward the head's
            # upright middle line
            sk = H["verts"][part == "skin"]
            away = V[r_new] - np.array([0.0, float(np.median(sk[:, 1])), 0.0]); away[:, 2] = 0.0
            V[r_new] -= ROUGH["browRimSinkMm"] * 1e-3 * away / np.maximum(np.linalg.norm(away, axis=1), 1e-9)[:, None]
            BROW_RIM.update({"rimPoints": int(len(r_new)), "movedMostMm": round(float(moved.max()) * 1e3, 2), "movedOver1Mm": int((moved > 1e-3).sum()), "sunkFurtherMm": ROUGH["browRimSinkMm"]})
            lap("the thinned brows' rim back on the roll's own rim: " + json.dumps(BROW_RIM))
        tris = np.array([(q[0], q[i], q[i + 1]) for q in pp for i in range(1, len(q) - 1)])
        tree = BVHTree.FromPolygons([tuple(v) for v in old], [tuple(int(i) for i in t) for t in tris])
        n_new = np.zeros_like(V)
        for q in polys:
            a = V[list(q)]
            n = np.cross(a[1] - a[0], a[2] - a[0])
            for i in q:
                n_new[i] += n
        n_new /= np.maximum(np.linalg.norm(n_new, axis=1), 1e-12)[:, None]
        tn = np.cross(old[tris[:, 1]] - old[tris[:, 0]], old[tris[:, 2]] - old[tris[:, 0]])
        tn /= np.maximum(np.linalg.norm(tn, axis=1), 1e-12)[:, None]
        idx = np.zeros((len(V), 3), dtype=np.int64); wts = np.zeros((len(V), 3))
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
            idx[i] = t; wts[i] = (1 - w1 - w2, w1, w2)
        for k in keep_names:
            d = H["shapes"][k][sel]
            dd = (d[idx] * wts[:, :, None]).sum(1)
            dd[np.linalg.norm(dd, axis=1) < LOOK["deltaFloorM"]] = 0.0
            Sn[k].append(dd)
        coln.append((H["colour"][sel][idx] * wts[:, :, None]).sum(1))
        uvn.append((H["uv"][sel][idx] * wts[:, :, None]).sum(1))
        # The rough head's normals (lead's B816 (4)). A thinned point's own normal is the mean of a few large triangles',
        # so across a ridge two neighbours' normals stand far apart and the light's edge falls as one hard line along the
        # triangles' edges (MEASURED on the rough cheek of 8800f7be: neighbours within 6 mm 17 degrees apart at the
        # median, 73 at the most). Each thinned point takes the normal the film head's surface has at the place it lies
        # nearest to, the same place its colour and its shapes are read from. No point moves, no triangle changes. Where
        # the film's normal there looks away from the point's own (a fold the thinning closed), the own one is kept.
        # TESTED AND LAID ASIDE (ROUGH.normalsFromFilm false): MEASURED in the game's scene from the seat at 3x (proofs of
        # d019636a), the line across the cheek falls 26 % over 1.4 mm with the rough head's own normals, 27 % with the
        # film's, and 27 % on the film head itself: the line is the lamp's edge over the form, on both tiers. With the
        # film's normals a dark smear stood on the neck under the jaw, so the rough head keeps its own.
        if plan is None and ROUGH.get("normalsFromFilm", True):
            n_old = np.zeros_like(old)
            fn = np.cross(old[tris[:, 1]] - old[tris[:, 0]], old[tris[:, 2]] - old[tris[:, 0]])
            for c in range(3):
                np.add.at(n_old, tris[:, c], fn)
            n_old /= np.maximum(np.linalg.norm(n_old, axis=1), 1e-12)[:, None]
            nn = (n_old[idx] * wts[:, :, None]).sum(1)
            ln = np.linalg.norm(nn, axis=1)
            nn = nn / np.maximum(ln, 1e-12)[:, None]
            own = (ln < 0.3) | ((nn * n_new).sum(1) < ROUGH.get("normalsKeepOwnUnder", 0.0))
            nn[own] = np.nan
            ang = np.degrees(np.arccos(np.clip((nn[~own] * n_new[~own]).sum(1), -1, 1)))
            CARRIED[p] = {"points": int(len(V)), "taken": int((~own).sum()), "ownKept": int(own.sum()), "turnedMedianDeg": round(float(np.median(ang)), 1),
                          "turned90thDeg": round(float(np.percentile(ang, 90)), 1), "turnedMostDeg": round(float(ang.max()), 1)}
            lap("normals from the film's surface, " + p + ": " + json.dumps(CARRIED[p]))
            Nn.append(nn)
        elif plan is None and p in ROUGH["teethNormals"]["parts"]:
            # The rough teeth (lead's B924 (1)(a), "grey, crooked, faceted lumps"). A thinned tooth is a lump of about 27
            # points; its own normals turn by the lump's corners from one point to the next, so each of its few large
            # triangles is shaded as a slope from light to dark and its under side as a dark patch. Each point's normal is
            # turned by `share` toward the way straight out of the row at its own tooth (level, from a middle
            # archCentreFromBackMm in front of the row's back end; a tooth behind that middle looks straight sideways).
            # No point moves and no triangle changes: the teeth's outline and the grooves between them stay as built.
            TN = ROUGH["teethNormals"]
            par = list(range(len(V)))

            def find(a):
                while par[a] != a:
                    par[a] = par[par[a]]; a = par[a]
                return a
            for q in polys:
                for i in q[1:]:
                    par[find(i)] = find(q[0])
            root = np.array([find(i) for i in range(len(V))])
            mid = np.array([0.0, float(V[:, 1].max()) - TN["archCentreFromBackMm"] * 1e-3])
            out = np.zeros_like(V)
            for r in set(root.tolist()):
                t = root == r
                c = V[t][:, :2].mean(0) - mid
                c[1] = min(c[1], 0.0)
                out[t, :2] = c / max(float(np.linalg.norm(c)), 1e-9)
            nn = TN["share"] * out + (1 - TN["share"]) * n_new
            nn /= np.maximum(np.linalg.norm(nn, axis=1), 1e-9)[:, None]
            ang = np.degrees(np.arccos(np.clip((nn * n_new).sum(1), -1, 1)))
            TEETH_N[p] = {"points": int(len(V)), "teeth": int(len(set(root.tolist()))), "share": TN["share"], "turnedMedianDeg": round(float(np.median(ang)), 1), "turnedMostDeg": round(float(ang.max()), 1)}
            lap("the rough teeth's normals toward the row's outside, " + p + ": " + json.dumps(TEETH_N[p]))
            Nn.append(nn)
        else:
            Nn.append(np.full((len(V), 3), np.nan))
        Vn.append(V)
        Pn += [tuple(int(i) + off for i in q) for q in polys]
        partn += list(part[sel][idx[np.arange(len(V)), wts.argmax(1)]])
        off += len(V)
    return dict(verts=np.vstack(Vn), polys=Pn, part=np.array(partn, dtype=object), shapes={k: np.vstack(v) for k, v in Sn.items()}, colour=np.vstack(coln), uv=np.vstack(uvn),
                normals=np.vstack(Nn))


# ---------------------------------------------------------------- teeth and tongue through the flesh
HARD = ("teeth_upper", "teeth_lower", "tongue")
TUCK = {"rounds": 12, "stepM": 0.0005, "fullM": 0.003, "reachM": 0.010}


def odd_points(P, polys, hard):
    """a point of the teeth or the tongue is THROUGH when a ray from it to the front crosses the soft surface (skin and
    the inside of the mouth) an odd number of times. A ray that runs along the lip line or out between the lining's rim
    and the lip can miscount (MEASURED Dec 5: molar tops 13 to 20 mm from any flesh counted as through in three mixes),
    so a point the straight ray calls through is asked twice more, with rays tilted 4 degrees up-and-out and
    down-and-in, and counts only if at least two of the three say so. Per part: (flags, how far from the nearest soft
    surface)."""
    tree = BVHTree.FromPolygons([tuple(float(x) for x in v) for v in P], polys)

    def odd(o, way):
        hits = 0
        while hits < 12:
            hit = tree.ray_cast(o, way, 0.3)
            if hit[0] is None:
                break
            hits += 1
            o = hit[0] + way * 1e-5
        return hits % 2

    front = Vector((0, -1, 0))
    res = {}
    for n, ii in hard.items():
        flags, depth = np.zeros(len(ii), bool), np.zeros(len(ii))
        for a, i in enumerate(ii):
            o = Vector(tuple(float(x) for x in P[i]))
            if not odd(o, front):
                continue
            side = 0.05 if o.x >= 0 else -0.05
            if odd(o, Vector((side, -1, 0.07)).normalized()) + odd(o, Vector((-side, -1, -0.07)).normalized()) >= 1:
                near = tree.find_nearest(o)
                flags[a], depth[a] = True, (near[3] if near[0] is not None else 0.0)
        res[n] = (flags, depth)
    return res


def soft_and_hard(H):
    """the soft surface AS THE FILE DRAWS IT, in triangles, and the hard points by part. A four-cornered face is drawn as
    two triangles, and which corners the cut joins moves the surface between them (MEASURED Dec 5 on the rough head, whose
    faces are large: counted on four-cornered faces 0 points through in every face; counted on the shipped file's own
    triangles by tests/faces.head.vince.test.ts, 9 in the smile, the deepest 0.99 mm). Blender cuts each face by the
    rest points alone, the same for the file, so the cut is asked of Blender here."""
    soft = np.isin(H["part"], SOFT)
    polys = [p for p in H["polys"] if soft[p[0]]]
    me = bpy.data.meshes.new("soft_as_drawn")
    me.from_pydata([tuple(float(x) for x in v) for v in H["verts"]], [], [tuple(p) for p in polys])
    me.update(); me.calc_loop_triangles()
    tris = [tuple(int(i) for i in t.vertices) for t in me.loop_triangles]
    bpy.data.meshes.remove(me)
    return tris, {n: np.where(H["part"] == n)[0] for n in HARD if (H["part"] == n).any()}


def tuck(H, names, rounds=5):
    """a tooth or tongue point that a shape leaves through the flesh is drawn, in that shape only, onto the nearest point of
    its own part that is not through (it is hidden in the flesh there either way). The rest is untouched: it must already be 0."""
    V = H["verts"]
    polys, hard = soft_and_hard(H)
    rest = odd_points(V, polys, hard)
    out = {"restThrough": {n: int(f.sum()) for n, (f, _) in rest.items()}, "fleshMovedOff": {}, "shapes": {}, "left": {}}
    soft_i = np.where(np.isin(H["part"], SOFT))[0]
    tu = V[hard["teeth_upper"]]
    arch_mid = (0.0, 0.5 * (tu[:, 1].min() + tu[:, 1].max()))
    for k in names:
        d = H["shapes"][k]
        if not np.abs(d).any():
            continue
        drawn = 0
        # first the flesh gives way: teeth are hard. Drawing a tooth point back dents the tooth at every weight between
        # 0 and 1 (MEASURED Dec 5: two dark slits on the upper front teeth with the jaw at 0.3, none of them through there).
        # The soft points within reachM of a point that is through are moved outward off the arch, a step a round.
        pushed = 0
        for _ in range(TUCK["rounds"]):
            P = V + d
            now = odd_points(P, polys, hard)
            bad = np.concatenate([ii[now[n][0] & ~rest[n][0]] for n, ii in hard.items()])
            if not len(bad):
                break
            pushed = max(pushed, len(bad))
            Q = P[bad]
            dist = np.full(len(soft_i), 9.0)
            near = np.zeros(len(soft_i), int)
            for a0 in range(0, len(Q), 64):
                dd = np.linalg.norm(P[soft_i][:, None, :] - Q[None, a0:a0 + 64, :], axis=2)
                j = dd.argmin(1)
                m = dd[np.arange(len(soft_i)), j]
                near = np.where(m < dist, j + a0, near)
                dist = np.minimum(dist, m)
            t = np.clip((dist - TUCK["fullM"]) / (TUCK["reachM"] - TUCK["fullM"]), 0, 1)
            w = 1.0 - t * t * (3 - 2 * t)
            out_dir = np.zeros((len(soft_i), 3))
            out_dir[:, 0] = Q[near, 0] - arch_mid[0]
            out_dir[:, 1] = Q[near, 1] - arch_mid[1]
            out_dir /= np.maximum(np.linalg.norm(out_dir, axis=1), 1e-9)[:, None]
            d[soft_i] += out_dir * (w * TUCK["stepM"])[:, None]
        if pushed:
            out["fleshMovedOff"][k] = pushed
        for _ in range(rounds):
            P = V + d
            now = odd_points(P, polys, hard)
            n_bad = 0
            for n, ii in hard.items():
                f = now[n][0] & ~rest[n][0]
                if not f.any() or f.all():
                    n_bad += int(f.sum()) if f.all() else 0
                    continue
                safe = P[ii[~f]]
                bad = P[ii[f]]
                near = np.array([np.argmin(((safe - q) ** 2).sum(1)) for q in bad])
                d[ii[f]] = safe[near] - V[ii[f]]
                n_bad += int(f.sum())
            if n_bad == 0:
                break
            drawn += n_bad
        if drawn:
            out["shapes"][k] = drawn
        last = odd_points(V + d, polys, hard)
        left = sum(int((f & ~rest[n][0]).sum()) for n, (f, _) in last.items())
        if left:
            out["left"][k] = left
    return out


def through_table(H, names):
    """for the rest and for every shape at 1: how many points of the teeth and the tongue are through (odd_points).
    Points that count so at rest are taken off each shape's row."""
    V = H["verts"]
    polys, hard = soft_and_hard(H)
    rest = odd_points(V, polys, hard)
    rows = [dict(shape="(rest)", **{n: dict(points=int(f.sum()), of=int(len(f)), deepest_mm=round(float(d.max()) * 1000, 2)) for n, (f, d) in rest.items()})]
    for k in names:
        d = H["shapes"][k]
        if not np.abs(d).any():
            continue
        now = odd_points(V + d, polys, hard)
        row = dict(shape=k, points=0, deepest_mm=0.0)
        for n, (f, dep) in now.items():
            new = f & ~rest[n][0]
            row[n] = dict(points=int(new.sum()), deepest_mm=round(float(dep[new].max()) * 1000, 2) if new.any() else 0.0)
            row["points"] += row[n]["points"]
            row["deepest_mm"] = max(row["deepest_mm"], row[n]["deepest_mm"])
        rows.append(row)
    return rows


def face_mixes():
    pre = json.load(open(os.path.join(HERE, "presets.json")))
    return list(pre["faces"].items()) + list(pre.get("more", {}).items())


def tuck_faces(H, passes=3):
    """the faces of presets.json are mixes, and a mix can put a tooth in the flesh where none of its shapes alone does
    (MEASURED Dec 5 before this: laugh 6 points, scowl 62, smile 51, sideEye 8, the rest preset 1; nearly all the under
    side of the lower teeth in the floor of the mouth, and the tops of the upper front teeth in the lip's lining).
    Mix by mix the flesh gives way first: the soft points within reachM of a point that is through move away from that
    tooth's own body, a step a round. What is still through is then drawn onto the nearest point of its own part that
    is not. Either move m is shared among the mix's shapes k as m * w_k / sum(w^2), so the mix as a whole moves by
    exactly m and each shape by less. The shapes alone are counted again afterwards by through_table."""
    V = H["verts"]
    polys, hard = soft_and_hard(H)
    rest = odd_points(V, polys, hard)
    soft_i = np.where(np.isin(H["part"], SOFT))[0]
    out = {}
    for _ in range(passes):
        dirty = False
        for nm, mix in face_mixes():
            ws = {k: w for k, w in mix.items() if k in H["shapes"] and w}
            s2 = sum(w * w for w in ws.values())
            row = out.setdefault(nm, {"fleshMovedOffPoints": 0, "toothPointsDrawn": 0})

            def bad_now():
                P = V + sum(w * H["shapes"][k] for k, w in ws.items())
                now = odd_points(P, polys, hard)
                Q, D, I = [], [], []
                for n, ii in hard.items():
                    f = now[n][0] & ~rest[n][0]
                    if not f.any():
                        continue
                    safe = P[ii[~f]]
                    for i in ii[f]:
                        dd = np.linalg.norm(safe - P[i], axis=1)
                        body = safe[dd < 0.008].mean(0) if (dd < 0.008).any() else safe[dd.argmin()]
                        way = P[i] - body
                        Q.append(P[i]); D.append(way / max(np.linalg.norm(way), 1e-9)); I.append((i, safe[dd.argmin()] - P[i]))
                return P, np.array(Q), np.array(D), I

            for _r in range(TUCK["rounds"]):
                P, Q, D, I = bad_now()
                if not len(Q):
                    break
                dirty = True
                row["fleshMovedOffPoints"] = max(row["fleshMovedOffPoints"], len(Q))
                dd = np.linalg.norm(P[soft_i][:, None, :] - Q[None, :, :], axis=2)
                near = dd.argmin(1)
                dist = dd[np.arange(len(soft_i)), near]
                t = np.clip((dist - TUCK["fullM"]) / (TUCK["reachM"] - TUCK["fullM"]), 0, 1)
                move = D[near] * ((1.0 - t * t * (3 - 2 * t)) * TUCK["stepM"])[:, None]
                for k, w in ws.items():
                    H["shapes"][k][soft_i] += move * (w / s2)
            for _r in range(4):
                P, Q, D, I = bad_now()
                if not len(Q):
                    break
                row["toothPointsDrawn"] += len(I)
                for i, m in I:
                    for k, w in ws.items():
                        H["shapes"][k][i] += m * (w / s2)
        if not dirty:
            break
    return out


def through_faces(H):
    """the same count for every face of presets.json as a whole mix (the shapes are counted one at a time above)."""
    V = H["verts"]
    polys, hard = soft_and_hard(H)
    rest = odd_points(V, polys, hard)
    rows = []
    for nm, mix in face_mixes():
        d = np.zeros_like(V)
        for k, w in mix.items():
            d = d + w * H["shapes"][k]
        now = odd_points(V + d, polys, hard)
        row = dict(face=nm, points=0, deepest_mm=0.0)
        for n, (f, dep) in now.items():
            new = f & ~rest[n][0]
            row[n] = int(new.sum())
            row["points"] += row[n]
            row["deepest_mm"] = max(row["deepest_mm"], round(float(dep[new].max()) * 1000, 2) if new.any() else 0.0)
        rows.append(row)
    return rows


# ---------------------------------------------------------------- pictures
GROUND = json.load(open(os.path.join(HERE, "vince.json")))["proofs"]["groundRgb"]
PROOFS = json.load(open(os.path.join(HERE, "vince.json")))["proofs"]
LAMP = PROOFS["lamp"]
# for a pair against P2 only (B415): the lamp's share of its watts in a view from the side, set by measure_light_side.py
LAMP_SIDE = json.load(open(os.path.join(HERE, "vince.json")))["proofs"].get("lampSide", {"wattsShare": 1.0})


def lin8(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def studio(samples):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.render.threads_mode = "FIXED"; sc.render.threads = 2
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes["Background"]
    bg.inputs[0].default_value = (0.8, 0.8, 0.8, 1); bg.inputs[1].default_value = LAMP["skyStrength"]
    seen = nt.nodes.new("ShaderNodeBackground")
    seen.inputs[0].default_value = tuple(lin8(c) for c in GROUND) + (1,)       # the sheets' own light grey ground (vince.json proofs.groundRgb)
    mix, lp = nt.nodes.new("ShaderNodeMixShader"), nt.nodes.new("ShaderNodeLightPath")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
    nt.links.new(bg.outputs[0], mix.inputs[1]); nt.links.new(seen.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], nt.nodes["World Output"].inputs["Surface"])
    sc.world = w
    L = bpy.data.lights.new("key", "AREA")
    L.energy, L.size = LAMP["watts"], LAMP["sizeM"]; L["fullWatts"] = LAMP["watts"]
    lo = bpy.data.objects.new("key", L)
    lo.location = tuple(LAMP["atM"])
    sc.collection.objects.link(lo)
    lo.rotation_euler = (Vector((0, 0, -0.03)) - lo.location).to_track_quat("-Z", "Y").to_euler()
    # A wet ball mirrors the wide lamp as a grey patch as wide as the iris. The game's lamp is small in the eye, so for the
    # eyeballs alone the wide lamp is split in two: one as wide, where it stands, that lights them and is not mirrored, and
    # a small one (mirrorSizeM across, at mirrorAtM, its surface mirrorGain times as bright) that is only mirrored. Nothing
    # else is lit by either.
    balls = [o for o in bpy.data.objects if o.name.startswith("eyeball_")]
    if balls:
        def only(name, state):
            c = bpy.data.collections.new(name)
            for o in balls:
                c.objects.link(o)
            for co_ in c.collection_objects:
                co_.light_linking.link_state = state
            return c
        lo.light_linking.receiver_collection = only("all_but_the_eyeballs", "EXCLUDE")
        eyes_only = only("the_eyeballs", "INCLUDE")
        for name, size, watts, at, diffuse, glossy in (("key_eyes_lit", LAMP["sizeM"], LAMP["watts"], LAMP["atM"], True, False),
                                                       ("key_eyes_mirrored", LAMP["mirrorSizeM"], LAMP["watts"] * LAMP["mirrorGain"] * (LAMP["mirrorSizeM"] / LAMP["sizeM"]) ** 2, LAMP["mirrorAtM"], False, True)):
            L2 = bpy.data.lights.new(name, "AREA")
            L2.energy, L2.size, L2.shape = watts, size, "DISK"; L2["fullWatts"] = watts
            o2 = bpy.data.objects.new(name, L2)
            o2.location = tuple(at)
            o2.rotation_euler = (Vector((0, 0, -0.03)) - o2.location).to_track_quat("-Z", "Y").to_euler()
            o2.visible_diffuse, o2.visible_glossy = diffuse, glossy
            sc.collection.objects.link(o2)
            o2.light_linking.receiver_collection = eyes_only
        # The even sky is mirrored in a wet ball too: a grey veil over the iris from the front, and from the side the iris
        # seen edge-on turns as pale as the sky. The game's room is dark round its lamps. So the sky itself is taken out of
        # all mirror images and a shell that shines as the sky does, seen only in mirror images, gives them back to
        # everything but the eyeballs.
        w.cycles_visibility.glossy = False
        me = bpy.data.meshes.new("sky_mirrored")
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=40.0); bm.to_mesh(me); bm.free()
        m = bpy.data.materials.new("sky_mirrored"); m.use_nodes = True
        m.node_tree.nodes.clear()
        em_, out_ = m.node_tree.nodes.new("ShaderNodeEmission"), m.node_tree.nodes.new("ShaderNodeOutputMaterial")
        em_.inputs[0].default_value = tuple(bg.inputs[0].default_value); em_.inputs[1].default_value = LAMP["skyStrength"]
        m.node_tree.links.new(em_.outputs[0], out_.inputs["Surface"])
        me.materials.append(m)
        shell = bpy.data.objects.new("sky_mirrored", me)
        sc.collection.objects.link(shell)
        shell.visible_camera = shell.visible_diffuse = shell.visible_transmission = shell.visible_shadow = shell.visible_volume_scatter = False
        shell.visible_glossy = True
        shell.light_linking.receiver_collection = only("all_but_the_eyeballs_sky", "EXCLUDE")
    cam = bpy.data.cameras.new("cam")
    cam.sensor_fit, cam.sensor_height, cam.lens = "VERTICAL", 24, 110
    co = bpy.data.objects.new("cam", cam)
    sc.collection.objects.link(co)
    sc.camera = co
    return co


def shoot(cam, path, centre, height, size, direction):
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.resolution_percentage = 100
    d = Vector(direction).normalized()
    cam.location = Vector(centre) + d * (height * cam.data.lens / cam.data.sensor_height)
    cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = path
    sc.render.image_settings.file_format = "PNG"
    bpy.ops.render.render(write_still=True)


def flat_picture(name, size, rows=None):
    """Writes a normal picture into the work folder: rows from the top (size, size, 3) in 0..1, or flat."""
    px = np.ones((size, size, 4), dtype=np.float32)
    px[:, :, :3] = (0.5, 0.5, 1.0) if rows is None else rows[::-1]
    for im in [i for i in bpy.data.images if i.name == name]:
        bpy.data.images.remove(im)
    im = bpy.data.images.new(name, size, size, alpha=False)
    im.colorspace_settings.name = "Non-Color"
    im.pixels.foreach_set(px.ravel())
    im.filepath_raw = os.path.join(WORK, name); im.file_format = "PNG"; im.save(quality=100)
    bpy.data.images.remove(im)


def roughness_picture():
    """The rough head's roughness picture (see ROUGH_NORMAL): green is the roughness, blue (metal) nothing."""
    Q = ROUGH_NORMAL["roughness"]; name = Q["file"]
    w, h = Q["width"], Q["height"]
    px = np.zeros((h, w, 4), dtype=np.float32); px[:, :, 3] = 1.0
    px[:, :, 1] = round(0.78 * 255) / 255                      # clay()'s own roughness, the skin's
    px[h - Q["hairRows"]:, :, 1] = round(HAIR_ROUGH * 255) / 255   # the picture's top rows are the array's last
    for im in [i for i in bpy.data.images if i.name == name]:
        bpy.data.images.remove(im)
    im = bpy.data.images.new(name, w, h, alpha=False)
    im.colorspace_settings.name = "Non-Color"
    im.pixels.foreach_set(px.ravel())
    im.filepath_raw = os.path.join(WORK, name); im.file_format = "PNG"; im.save(quality=100)
    bpy.data.images.remove(im)
    return name


def colour_as_jpeg():
    """The skin's colour picture as the JPEG at 88 the exporter used to make of it, for the rough file (see ROUGH_NORMAL)."""
    name = ROUGH_NORMAL["colourFile"]
    for im in [i for i in bpy.data.images if i.name == name]:
        bpy.data.images.remove(im)
    src = picture("skin_colour.png", True)
    w, h = src.size
    px = np.empty(w * h * 4, dtype=np.float32); src.pixels.foreach_get(px)
    im = bpy.data.images.new(name, w, h, alpha=False)
    im.colorspace_settings.name = "sRGB"
    im.pixels.foreach_set(px)
    im.filepath_raw = os.path.join(WORK, name); im.file_format = "JPEG"; im.save(quality=88)
    bpy.data.images.remove(im)


def rough_normal_picture(R, film):
    """The rough file once with a flat picture, the bake on that file's own points, normals and second unwrapping, and
    the picture into the work folder for the second export."""
    import bake_normal
    S = ROUGH_NORMAL
    flat_picture(S["flatFile"], 8)
    colour_as_jpeg()
    ROUGH_NORMAL_NOW["file"] = S["flatFile"]
    first = os.path.join(WORK, "rough_flat.glb")
    export(R, NAMES, first, 5, one_draw=True)
    ROUGH_NORMAL_NOW["file"] = S["file"]
    im = picture("skin_normal.png", False)
    w, h = im.size
    px = np.empty(w * h * 4, dtype=np.float32); im.pixels.foreach_get(px)
    detail = px.reshape(h, w, 4)[::-1, :, :3].astype(float)
    pic, info = bake_normal.bake(film, first, detail, dict(S, centreFileM=yup(S["centreM"])))
    if S.get("hairStrip"):
        info["hairStrip"] = hair_strip(pic)
    flat_picture(S["file"], S["size"], pic)
    info["settings"] = dict(S)
    lap("rough normal picture baked: " + json.dumps(info))
    return info


def same_geometry(a, b):
    import bake_normal
    A, B = bake_normal.read(a), bake_normal.read(b)
    return bool(all(np.array_equal(A[k], B[k]) for k in ("P", "N", "UV0", "UV1", "T", "part")))


def main():
    H = reduce(load(), NAMES, FILM)
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    tucked = tuck(H, NAMES)
    tucked_faces = tuck_faces(H)
    lap("and face by face as mixes: " + json.dumps(tucked_faces))
    lap("teeth and tongue drawn out of the flesh, shape by shape: " + json.dumps(tucked)[:600])
    if MODE == "export":
        film, rough = ARGS[2], ARGS[3]
        rec = {"film": export(H, NAMES, film, 10)}
        lap("film written: " + json.dumps(rec["film"]))
        rec["tuckedFilm"] = tucked
        rec["tuckedFacesFilm"] = tucked_faces
        rec["throughFilm"] = through_table(H, NAMES)
        rec["throughFacesFilm"] = through_faces(H)
        lap("through table")
        for o in list(bpy.data.objects):
            bpy.data.objects.remove(o)
        R = reduce(H, NAMES)
        rec["tuckedRough"] = tuck(R, NAMES)
        rec["tuckedFacesRough"] = tuck_faces(R)
        rec["throughRough"] = through_table(R, NAMES)
        rec["throughFacesRough"] = through_faces(R)
        lap("rough: drawn out and counted")
        # the toothpick rides the same lip place on the rough head
        rec["lowerLidLipNormals"] = {"film": dict(LIP_TURNED), "settings": LIP}
        rec["roughNormalPicture"] = rough_normal_picture(R, film)
        for o in list(bpy.data.objects):
            bpy.data.objects.remove(o)
        rec["rough"] = export(R, NAMES, rough, 5, one_draw=True)
        same = same_geometry(os.path.join(WORK, "rough_flat.glb"), rough)
        rec["roughNormalPicture"]["bakedOnTheFilesOwnPointsNormalsAndUnwrapping"] = same
        if not same:
            raise SystemExit("the rough file's points, normals or unwrapping differ from the ones its normal picture was baked on")
        rec["lowerLidLipNormals"]["rough"] = dict(LIP_TURNED)
        rec["roughHairOnTheSkinsMargin"] = dict(margin())
        rec["draws"] = {"film": glb_draws(film), "rough": glb_draws(rough)}
        rec["neckCap"] = {"film": CAPPED.get(False), "rough": CAPPED.get(True)}
        rec["roughBrowRim"] = dict(BROW_RIM)
        rec["roughNormalsFromFilm"] = dict(CARRIED) if CARRIED else "off (ROUGH.normalsFromFilm false)"
        rec["roughTeethNormals"] = dict(TEETH_N)
        d = rec["draws"]["rough"]
        if d["draws"] > 4 or d["triangles"] >= 14000 or d["casting"] != ["head"] or rec["draws"]["film"]["casting"] != ["head"]:
            raise SystemExit("the rough head is over its share (4 draws, under 14,000 triangles, the head alone casting): " + json.dumps(rec["draws"]))
        lap("rough written: " + json.dumps(rec["rough"]))
        json.dump(rec, open(os.path.join(WORK, "export.json"), "w"), indent=1)
        return
    out, body = ARGS[2], ARGS[3]
    samples = int(ARGS[4]) if len(ARGS) > 4 else 64
    os.makedirs(out, exist_ok=True)
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    if os.environ.get("VINCE_STILL_OF") == "rough":      # stills of the rough head as the rough file is built
        H = reduce(H, NAMES); tuck(H, NAMES); tuck_faces(H)
        for o in list(bpy.data.objects):
            bpy.data.objects.remove(o)
        objs = build_objects(cap_neck(H)[0], NAMES, 5, one_draw=True)
    else:
        objs = build_objects(cap_neck(H)[0], NAMES)
    # The wet dome over the iris mirrors the lit skin beside it as a brown patch on the iris (MEASURED by eye at 05876416).
    # The page's coat mirrors lamps and the room's map only, never the head. So in the stills the head is left out of
    # every mirror image (vince.json proofs.headMirrored false); it is lit and seen as before.
    if not PROOFS.get("headMirrored", True):
        objs["head"].visible_glossy = False
    before_body = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=body)
    # the body too may be left out of the stills' mirror images (lead's B580 (2); vince.json proofs.bodyMirrored false):
    # it is lit and seen as before. A setting of the proof's light, nothing in the eye.
    if not PROOFS.get("bodyMirrored", True):
        for o in bpy.data.objects:
            if o not in before_body and o.type == "MESH":
                o.visible_glossy = False
    mount = bpy.data.objects["vince_head_mount"]
    arm = bpy.data.objects["Armature"]
    bpy.context.view_layer.update()
    # the body is brought to the head (the head stays level at the origin, so every view is the sheet's own)
    # the head keeps the origin so every view is the sheet's own; the body stands where the page puts it under the head:
    # its mount at the head's root, which sits the file's own step from the head (so the body is set back by that step)
    step = GEO["record"]["mountStepM"]
    off = Matrix.Translation((-step[0], -step[1], -step[2]))
    mw = mount.matrix_world.copy()
    rot = mw.to_quaternion().to_matrix().to_4x4(); loc = Matrix.Translation(mw.translation)
    arm.matrix_world = off @ (loc @ rot).inverted() @ arm.matrix_world
    for o in bpy.data.objects:                              # the stand-in head and any block at a mount stay out of the picture
        if o.name == "vince_standin_head" or (o.type == "MESH" and "mount" in o.name.lower()):
            o.hide_render = True
    cam = studio(samples)
    S = (920, 920)
    views = {"front": ((0, -0.045, -0.045), 0.56, (0, -1, 0)), "side": ((0, 0.06, -0.045), 0.56, (1, 0, 0)), "threequarter": ((0, 0.02, -0.045), 0.56, (0.62, -0.78, 0.06))}
    shots = [("front", "front", {}), ("side", "side", {}), ("threequarter", "threequarter", {}), ("jawOpen", "front", {"jawOpen": 1.0}),
             ("blink", "front", {"eyeBlinkLeft": 1.0, "eyeBlinkRight": 1.0}), ("jawOpen_tq", "threequarter", {"jawOpen": 1.0}), ("blink_side", "side", {"eyeBlinkLeft": 1.0, "eyeBlinkRight": 1.0})]
    PRE = json.load(open(os.path.join(HERE, "presets.json")))
    for nm, mix in list(PRE["faces"].items()) + list(PRE.get("more", {}).items()):
        shots.append(("preset_" + nm, "front", mix))
    only = [a for a in ARGS[5:] if not a.startswith("mix:")]
    for a in ARGS[5:]:                                      # any mix of shapes as a shot: mix:<name>:<view>:<shape>=<weight>,...
        if a.startswith("mix:"):
            _, nm, view, ws = a.split(":", 3)
            shots.append((nm, view, {k: float(x) for k, x in (kv.split("=") for kv in ws.split(",") if kv)}))
            only.append(nm)
    framed = {}
    for a in ARGS[5:]:                                      # a shot framed to a sheet's tile: frame:<name>:<view>:<wide>x<high>:<cx>,<cy>,<cz>:<height m>:<shape>=<weight>,...
        if a.startswith("frame:"):
            _, nm, view, wh, cen, hm, ws = a.split(":", 6)
            shots.append((nm, view, {k: float(x) for k, x in (kv.split("=") for kv in ws.split(",") if kv)}))
            framed[nm] = (tuple(int(x) for x in wh.split("x")), tuple(float(x) for x in cen.split(",")), float(hm))
            only.append(nm)
    only = [a for a in only if not a.startswith("frame:")]
    rec = {"metresPerPixel": 0.56 / S[1], "eyeRow": {}, "views": {}}
    for name, view, weights in shots:
        if only and name not in only:
            continue
        pose(H, objs, weights)
        share = LAMP_SIDE["wattsShare"] if view == "side" else 1.0
        for L_ in bpy.data.lights:
            if L_.name.startswith("key"):
                L_.energy = L_.get("fullWatts", L_.energy) * share if "fullWatts" in L_ else L_.energy
        c, h, d = views[view]
        S = (920, 920)
        if name in framed:
            S, c, h = framed[name]
        shoot(cam, os.path.join(out, name + ".png"), c, h, S, d)
        rec["views"][name] = {"view": view, "centreM": list(c), "heightM": h, "direction": list(d), "weights": weights, "size": list(S),
                              "eyeLineRow": S[1] / 2 + c[2] / (h / S[1]), "samples": samples, "lampWattsShare": share}
        lap("shot " + name)
    json.dump(rec, open(os.path.join(out, "shots.json"), "w"), indent=1)


main()
