"""Stills of a built head file for a job written by pipeline/faces/strip.ts: one still for each mix and view.

  .tools/blender/blender --background --factory-startup --python pipeline/faces/strip_stills.py -- <job.json>

The head is read from the .glb as the game gets it. The cigar is moved by the file's own rideM (weight times
the move, summed), as the game moves it; a still with "cigar": "out" does not draw it. The eyes do not turn.
The light and the backdrop are the head builder's (pipeline/blender/look/look.json, render: read, not written),
the camera's places are those of its pose_stills.py:
  player  from the front, 1.2 m away and 8 degrees above (the builder's stand-in for the player's eye, STATED)
  front   straight from the front
The picture is centred a little above the place where the cigar crosses the lips, so brows and chin are in it.
For every still it also measures the cigar against the whole skin (see cigar_and_skin) and writes <folder>/cigar.json,
and the eyes behind the lids (see eyes_and_lids) and writes <folder>/eyes.json. A job with "measureOnly": true draws nothing.
Beside the old count it reads the cigar's SIDE by lines cast from the camera (see cigar_side_by_lines and
pipeline/faces/cigar_lines.py) for each view of the job and writes <folder>/cigar_lines.json.
It writes <folder>/<letter>_<view>.png and those files and nothing else, and reads no file under references/approved/.
"""
import json, math, os, struct, sys
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cigar_lines

JOB = json.load(open(sys.argv[sys.argv.index("--") + 1]))
ROOT = os.getcwd()
R = json.load(open(os.path.join(ROOT, "pipeline/blender/look/look.json")))["render"]
GLB = JOB["head"]
W, H = JOB["size"]
ACROSS = JOB["acrossM"]
VIEWS = {"front": ((0, -1, 0), None), "player": ((0, -math.cos(math.radians(8)), math.sin(math.radians(8))), 1.2)}

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=GLB)
b = open(GLB, "rb").read()
J = json.loads(b[20:20 + struct.unpack("<I", b[12:16])[0]])
ride = next(n for n in J["nodes"] if n.get("name") == "cigar")["extras"]["rideM"]
head, cigar = bpy.data.objects["head"], bpy.data.objects["cigar"]
home = cigar.location.copy()
place = cigar.matrix_world.translation.copy()
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = int(JOB.get("samples", 24))
sc.cycles.use_denoising = True
sc.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("w")
w.use_nodes = True
nt = w.node_tree
bg = nt.nodes["Background"]
bg.inputs[0].default_value = (0.82, 0.82, 0.82, 1)
bg.inputs[1].default_value = R["world"]
seen = nt.nodes.new("ShaderNodeBackground")
seen.inputs[0].default_value = (R["backdrop"],) * 3 + (1,)
mix, lp = nt.nodes.new("ShaderNodeMixShader"), nt.nodes.new("ShaderNodeLightPath")
nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
nt.links.new(bg.outputs[0], mix.inputs[1])
nt.links.new(seen.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], nt.nodes["World Output"].inputs["Surface"])
sc.world = w
L = bpy.data.lights.new("key", "AREA")
L.energy, L.size = R["keyWatts"], 1.6
lo = bpy.data.objects.new("key", L)
lo.location = (-0.9, -1.7, 0.8)
sc.collection.objects.link(lo)
lo.rotation_euler = (Vector((0, 0, -0.03)) - lo.location).to_track_quat("-Z", "Y").to_euler()
cam = bpy.data.cameras.new("cam")
cam.sensor_fit, cam.sensor_width = "HORIZONTAL", 24
co = bpy.data.objects.new("cam", cam)
sc.collection.objects.link(co)
sc.camera = co
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = "PNG"
centre = Vector((0.0, place.y + 0.02, place.z + 0.022))
os.makedirs(JOB["folder"], exist_ok=True)
kb = head.data.shape_keys.key_blocks
measures, eyes, lines = {}, {}, {}


def eyes_and_lids():
    """The eyes behind the lids in this mix, as numbers (no picture is read). For each eyeball (the file's own
    `eyeball_L`, `eyeball_R`: the man's left and right) and each view of the job: of the faces of the pupil and of
    the iris, how many the skin of the head hides from that view (a straight line from the face's middle to the
    camera's side meets the head), and the lids' gap: the height in mm, by the world's up, between the highest and
    the lowest face of the eyeball that the view sees. The eyes do not turn here, so a change between two stills
    is the lids' and the cheeks' alone."""
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    he = head.evaluated_get(dg)
    me = he.to_mesh()
    mw = he.matrix_world
    bvh = BVHTree.FromPolygons([mw @ v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
    he.to_mesh_clear()
    out = {}
    for name in ("eyeball_L", "eyeball_R"):
        o = bpy.data.objects.get(name)
        if o is None:
            continue
        oe = o.evaluated_get(dg)
        m = oe.to_mesh()
        mats = [(sl.material.name if sl.material else "") for sl in oe.material_slots]
        faces = [(oe.matrix_world @ p.center, mats[p.material_index] if p.material_index < len(mats) else "") for p in m.polygons]
        oe.to_mesh_clear()
        eye = {}
        for v in JOB["views"]:
            d = Vector(VIEWS[v][0]).normalized()
            n = {"pupil": 0, "iris": 0}
            hidden = {"pupil": 0, "iris": 0}
            zs, pz = [], []
            for c, mat in faces:
                part = "pupil" if "pupil" in mat else "iris" if "iris" in mat else "white"
                front = (c - oe.matrix_world.translation).dot(d) > 0
                if not front:
                    continue
                hit = bvh.ray_cast(c + d * 1e-5, d, 0.5)[0] is not None
                if part != "white":
                    n[part] += 1
                    hidden[part] += 1 if hit else 0
                if not hit:
                    zs.append(c.z)
                    if part == "pupil":
                        pz.append(c.z)
            eye[v] = {"pupilFaces": n["pupil"], "pupilHidden": hidden["pupil"], "irisFaces": n["iris"], "irisHidden": hidden["iris"],
                      "lidsGapMm": round((max(zs) - min(zs)) * 1000, 2) if zs else 0.0,
                      "pupilSeenHeightMm": round((max(pz) - min(pz)) * 1000, 2) if pz else 0.0}
        out[name] = eye
    return out



def cigar_and_skin():
    """The cigar against the WHOLE skin of the head as it stands in this mix (every face of the mesh `head`, not the
    ring of lip points the ride was made from): how many of the cigar's points are under the skin, how deep the
    deepest is, and how far the points that are outside stand from it at the nearest.
    TWO FAULTS OF THIS COUNT (MEASURED Dec 2, 2026; it stays, with its name and its numbers, for the sheets that carry
    them). 1. It is blind between 2 and 47 mm from the cigar's mouth end: the cigar's points stand in rings at 0, 2,
    47, 57, 93, 103 and 105 mm, and the lip holds the cigar between the second and the third. 2. It can call a point
    in the open air "under the skin": on T1's head (43088b4b) with main's file of D1.14 at 0.2 s it called 12 points
    of the rings at 47 and 57 mm under the skin, 38 to 50 mm deep, because the nearest face of the skin was seen from
    its back. For the cigar's side at the lip read cigar_side_by_lines, which has neither fault."""
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    he = head.evaluated_get(dg)
    me = he.to_mesh()
    mw = he.matrix_world
    bvh = BVHTree.FromPolygons([mw @ v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
    he.to_mesh_clear()
    n = under = 0
    deepest, nearest_out = 0.0, None
    # The TOP of the cigar: its points in the upper half, by the world's up, of the slice they stand in. The cigar's
    # long way is the longest side of its box; a point is "top" when it stands above the middle line through the box
    # along that way. Counted apart, for a fault seen at the cigar's top.
    pts = []
    for o in [cigar] + list(cigar.children_recursive):
        if o.type != "MESH":
            continue
        oe = o.evaluated_get(dg)
        for v in oe.data.vertices:
            pts.append(oe.matrix_world @ v.co)
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    inv = cigar.matrix_world.inverted()
    loc_pts = [inv @ p for p in pts]
    ext = [max(q[i] for q in loc_pts) - min(q[i] for q in loc_pts) for i in range(3)]
    long_axis = ext.index(max(ext))
    axis_w = (cigar.matrix_world.to_3x3() @ Vector([1 if i == long_axis else 0 for i in range(3)])).normalized()
    centre = sum(pts, Vector((0, 0, 0))) / len(pts)
    up = (Vector((0, 0, 1)) - axis_w * axis_w.z).normalized()
    top_n = top_under = 0
    top_deepest = 0.0
    for p in pts:
        loc, nor, _i, d = bvh.find_nearest(p)
        n += 1
        is_top = (p - centre).dot(up) > 0
        top_n += 1 if is_top else 0
        if (p - loc).dot(nor) < 0:
            under += 1
            deepest = max(deepest, d)
            if is_top:
                top_under += 1
                top_deepest = max(top_deepest, d)
        elif nearest_out is None or d < nearest_out:
            nearest_out = d
    return {"cigarPoints": n, "underTheSkin": under, "deepestUnderMm": round(deepest * 1000, 2), "nearestOutsideMm": None if nearest_out is None else round(nearest_out * 1000, 2),
            "topHalfPoints": top_n, "topHalfUnderTheSkin": top_under, "topHalfDeepestUnderMm": round(top_deepest * 1000, 2)}


_PARTS = None


def head_parts():
    """The part of the face ("skin", "mouth_interior", ...) of every face of the mesh `head`, by the file's own
    partNumbers and its `_PART` attribute; None when the file carries neither (then every face reads as skin)."""
    global _PARTS
    if _PARTS is None:
        names = {v: k for k, v in (next(n for n in J["nodes"] if n.get("name") == "head").get("extras", {}).get("partNumbers") or {}).items()}
        pa = head.data.attributes.get("_PART")
        if not names or pa is None:
            _PARTS = False
        else:
            per_point = [round(d.value) for d in pa.data]
            _PARTS = []
            for poly in head.data.polygons:
                ps = [per_point[v] for v in poly.vertices]
                _PARTS.append(names.get(max(set(ps), key=ps.count), "?"))
    return _PARTS or None


def cigar_side_by_lines():
    """The cigar's SIDE against the lip in this mix, for each view of the job, by lines cast from the camera: one
    line through the middle of every pixel of the still where the cigar can stand (the box of its points in that
    view). The rule that reads a line and the still's tally are pipeline/faces/cigar_lines.py's, where they are
    written out: `skinInsidePx` is the pixels where the cigar is seen and the outer side of the skin stands inside
    it, by how far behind the cigar's surface (`byGap`); `thinPatchPx` is the pixels of the nearest band that have
    that band on all four sides. Also where along the cigar those pixels are, in mm from its mouth end. The camera
    is the still's own, so a pixel here is a pixel of the still. It draws nothing and calls nothing good."""
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    family = {cigar.name} | {c.name for c in cigar.children_recursive}
    parts = head_parts()
    pts = []
    for o in [cigar] + list(cigar.children_recursive):
        if o.type == "MESH":
            oe = o.evaluated_get(dg)
            pts += [oe.matrix_world @ v.co for v in oe.data.vertices]
    # The cigar's long way is the line its points lie along (their first principal axis, in the world's frame; the
    # mesh's own box is not square to it). The mouth end is the end further back (Blender's -Y is the front).
    import numpy as np
    wp = np.array([list(p) for p in pts])
    mid = wp.mean(axis=0)
    axis = np.linalg.svd(wp - mid, full_matrices=False)[2][0]
    t = (wp - mid) @ axis
    mouth = t.min() if (mid + axis * t.min())[1] > (mid + axis * t.max())[1] else t.max()
    along = lambda p: abs(float((np.array(list(p)) - mid) @ axis) - mouth) * 1000
    out = {}
    for v in JOB["views"]:
        d, dist = VIEWS[v]
        d = Vector(d).normalized()
        far = dist if dist is not None else 1.2
        eye = centre + d * far
        fwd = -d
        right = fwd.cross(Vector((0, 0, 1))).normalized()
        up = right.cross(fwd).normalized()
        xs, ys = [], []
        for p in pts:
            q = p - eye
            z = q.dot(fwd)
            xs.append(W / 2 + q.dot(right) / z * far / ACROSS * W)
            ys.append(H / 2 - q.dot(up) / z * far / ACROSS * W)
        x0, x1 = max(0, int(min(xs)) - 2), min(W, int(max(xs)) + 3)
        y0, y1 = max(0, int(min(ys)) - 2), min(H, int(max(ys)) + 3)
        read, where, at_mm = {}, [], {}
        for py in range(y0, y1):
            for px in range(x0, x1):
                tgt = centre + right * ((px + 0.5 - W / 2) / W * ACROSS) + up * ((H / 2 - py - 0.5) / W * ACROSS)
                dr = (tgt - eye).normalized()
                hits, o, first = [], eye.copy(), None
                for _ in range(8):
                    ok, at, nor, idx, obj, _m = sc.ray_cast(dg, o, dr)
                    if not ok:
                        break
                    thing = "cigar" if obj.name in family else obj.name
                    if not hits and thing != "cigar":
                        break
                    part = (parts[idx] if parts and idx < len(parts) else "skin") if thing == "head" else ""
                    hits.append([thing, part, (at - eye).length * 1000, nor.dot(-dr)])
                    first = first or at.copy()
                    o = at + dr * 2e-5
                    if thing == "head":
                        break
                got = cigar_lines.read_line(hits)
                if got is not None:
                    read[(px, py)] = got
                    if got[0] == "skin":
                        where.append((along(first), px, py))
                        at_mm[(px, py)] = round(along(first), 1)
        t = cigar_lines.tally(read)
        t["alongFromMouthEndMm"] = [round(min(a for a, _x, _y in where), 1), round(max(a for a, _x, _y in where), 1)] if where else None
        t["pixelBox"] = [min(x for _a, x, _y in where), min(y for _a, _x, y in where), max(x for _a, x, _y in where), max(y for _a, _x, y in where)] if where else None
        t["mmPerPixel"] = round(ACROSS / W * 1000, 4)
        if JOB.get("linesMap"):  # a job key (strip.ts does not write it): every pixel read, for a map
            # [x, y, what the line read, the gap in mm, mm along the cigar from its mouth end (for "skin")]
            t["pixels"] = [[x, y, g[0], g[1], at_mm.get((x, y))] for (x, y), g in read.items() if g[0] != "clear"]
        out[v] = t
    return out


for s in JOB["stills"]:
    wts = s["shapes"]
    missing = [k for k in wts if k not in kb]
    if missing:
        raise SystemExit(f"FAIL: the file has no shape {missing}")
    for k in kb:
        if k.name != "Basis":
            k.value = wts.get(k.name, 0.0)
    mv = Vector((0, 0, 0))
    for k, x in wts.items():
        m = ride.get(k)
        if m:
            mv += x * Vector((m[0], -m[2], m[1]))  # the file's frame (Y up, +Z front) to Blender's (Z up, -Y front)
    cigar.location = home + mv
    measures[s["letter"]] = cigar_and_skin()
    print("CIGAR", s["letter"], json.dumps(measures[s["letter"]]))
    eyes[s["letter"]] = eyes_and_lids()
    print("EYES", s["letter"], json.dumps(eyes[s["letter"]]))
    if s.get("cigar") != "out":
        bpy.context.view_layer.update()
        lines[s["letter"]] = cigar_side_by_lines()
        print("LINES", s["letter"], json.dumps({v: {k: x for k, x in t.items() if k != "pixels"} for v, t in lines[s["letter"]].items()}))
    cigar.hide_render = s.get("cigar") == "out"
    for ch in cigar.children_recursive:
        ch.hide_render = cigar.hide_render
    if JOB.get("measureOnly"):  # numbers only, no picture drawn (a job key; strip.ts does not write it)
        continue
    for v in JOB["views"]:
        d, dist = VIEWS[v]
        d = Vector(d).normalized()
        far = dist if dist is not None else 1.2
        cam.lens = far * cam.sensor_width / ACROSS
        co.location = centre + d * far
        co.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
        sc.render.filepath = os.path.join(ROOT, JOB["folder"], f"{s['letter']}_{v}.png")
        bpy.ops.render.render(write_still=True)
        print("STILL", sc.render.filepath, "ride mm", [round(x * 1000, 1) for x in mv])
json.dump(measures, open(os.path.join(ROOT, JOB["folder"], "cigar.json"), "w"), indent=1)
json.dump(eyes, open(os.path.join(ROOT, JOB["folder"], "eyes.json"), "w"), indent=1)
json.dump(lines, open(os.path.join(ROOT, JOB["folder"], "cigar_lines.json"), "w"), indent=1)
