"""Large stills of the mouth on chosen frames of a performance file, with a count of what shows.

  .tools/blender/blender -b --python pipeline/faces/mouth_stills.py -- <job.json>

Called by `pipeline/faces/mouth_sheet.py`. The job names the head (.glb), the frames and, for each,
the value of every shape by NAME. For each frame it writes two things from one camera (straight at
the mouth from the front, no perspective):

  <file>.png   the lit still (Cycles)
  <file>.npz   for every pixel of that still, WHICH PART of the head is in front there (0 skin,
               1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 the dark inside of the mouth,
               6–10 merged rough head parts, by the head file's own point attribute `_PART`;
               200 the cigar; 255 nothing) and how far back
               it lies, in metres. Found by one ray a pixel against the posed mesh. No picture is
               judged: these are counts.

The cigar: with `"ride": true` the cigar's node is moved by the head file's own `rideM` (one move a
shape, times the shape's value, added up), as the face player does in the browser (`applyFace`).
With `"ride": false` it stays where the file has it at rest, as `sheet_frames.py` draws it.
The mouth is found by the head's own shapes, never by a point number. Nobody watches motion here.
"""
import json
import math
import struct
import sys

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

job = json.load(open(sys.argv[sys.argv.index("--") + 1]))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=job["glb"])
scene = bpy.context.scene
heads = [o for o in scene.objects if o.type == "MESH" and o.data.shape_keys]
head = max(heads, key=lambda o: len(o.data.vertices))
keys = head.data.shape_keys.key_blocks
basis = keys[0].data
cigar = next((o for o in scene.objects if o.name.split(".")[0] == "cigar"), None)


def glb_json_and_bin(path):
    data = open(path, "rb").read()
    n = struct.unpack_from("<I", data, 12)[0]
    doc = json.loads(data[20:20 + n])
    m = struct.unpack_from("<I", data, 20 + n)[0]
    return doc, data[28 + n:28 + n + m]


def accessor(doc, blob, index):
    a = doc["accessors"][index]
    v = doc["bufferViews"][a["bufferView"]]
    kind = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]]
    width = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    start = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    step = v.get("byteStride") or np.dtype(kind).itemsize * width
    raw = np.frombuffer(blob, dtype=np.uint8, count=step * (a["count"] - 1) + np.dtype(kind).itemsize * width, offset=start)
    out = np.zeros((a["count"], width), dtype=np.dtype(kind))
    for i in range(a["count"]):
        out[i] = np.frombuffer(raw[i * step:i * step + np.dtype(kind).itemsize * width].tobytes(), dtype=kind)
    return out


# the part of every point, and the cigar's ride, read from the file by NAME
doc, blob = glb_json_and_bin(job["glb"])
node = next(n for n in doc["nodes"] if n.get("name") == "head")
prim = doc["meshes"][node["mesh"]]["primitives"][0]
file_points = accessor(doc, blob, prim["attributes"]["POSITION"]).astype(np.float64)
file_parts = accessor(doc, blob, prim["attributes"]["_PART"]).astype(np.int32)[:, 0]
# Blender may join points that share a place: give each of its points the part of the file's point at the same place
world = head.matrix_world
mine = np.array([tuple(world @ v.co) for v in head.data.vertices])
mine_gltf = np.stack([mine[:, 0], mine[:, 2], -mine[:, 1]], axis=1)          # Blender (x, y, z) is glTF (x, z, -y)
if len(mine_gltf) == len(file_points) and np.abs(mine_gltf - file_points).max() < 1e-5:
    parts = file_parts
    how_parts = "point for point"
else:
    lookup = {tuple(np.round(p, 6)): int(k) for p, k in zip(file_points, file_parts)}
    parts = np.array([lookup.get(tuple(np.round(p, 6)), -1) for p in mine_gltf], dtype=np.int32)
    how_parts = f"by place ({int((parts < 0).sum())} points of {len(parts)} not found)"
cigar_node = next((n for n in doc["nodes"] if n.get("name") == "cigar"), None)
ride = (cigar_node or {}).get("extras", {}).get("rideM", {}) if job.get("ride") else {}
cigar_rest = cigar.location.copy() if cigar else None

# the middle of the mouth: the points the two lip rolls move most
moved = []
for name in ("mouthRollUpper", "mouthRollLower"):
    block = keys[name].data
    far = [(block[i].co - basis[i].co).length for i in range(len(basis))]
    top = max(far)
    moved += [world @ basis[i].co for i, d in enumerate(far) if d >= 0.3 * top]
centre = sum(moved, Vector()) / len(moved)

px_per_m = job["pxPerMm"] * 1000.0
W, H = job["width"], job["height"]
drop = job.get("dropM", 0.012)                    # the picture's middle lies this far under the mouth's middle
cam_data = bpy.data.cameras.new("mouth")
cam_data.type = "ORTHO"
cam_data.ortho_scale = max(W, H) / px_per_m
cam = bpy.data.objects.new("mouth", cam_data)
scene.collection.objects.link(cam)
cx, cz = centre.x, centre.z - drop
cam.location = (cx, centre.y - 1.0, cz)
cam.rotation_euler = (math.pi / 2, 0, 0)
scene.camera = cam

sun_data = bpy.data.lights.new("sun", "SUN")
sun_data.energy = 3.0
sun = bpy.data.objects.new("sun", sun_data)
scene.collection.objects.link(sun)
sun.rotation_euler = (math.radians(60), 0, math.radians(20))
w = bpy.data.worlds.new("w")
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.5, 0.5, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 0.8
scene.world = w

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = job.get("samples", 16)
scene.cycles.use_denoising = False
scene.render.resolution_x, scene.render.resolution_y = W, H
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"

# one ray a pixel, from the camera's side straight back
xs = cx + (np.arange(W) + 0.5 - W / 2) / px_per_m
zs = cz - (np.arange(H) + 0.5 - H / 2) / px_per_m
back = Vector((0, 1, 0))
missing = set()
report = {"glb": job["glb"], "parts": how_parts, "ride": bool(job.get("ride")), "rideShapes": len(ride), "centreM": [centre.x, centre.z, -centre.y], "pxPerMm": job["pxPerMm"], "stills": []}
for still in job["stills"]:
    for block in keys[1:]:
        block.value = 0.0
    move = Vector((0, 0, 0))
    for name, value in still["shapes"].items():
        if name in keys:
            keys[name].value = value
        else:
            missing.add(name)
        if name in ride:
            m = ride[name]
            move += Vector((m[0], -m[2], m[1])) * value          # glTF (x, y, z) is Blender (x, -z, y)
    if cigar:
        cigar.location = cigar_rest + move
    bpy.context.view_layer.update()
    scene.render.filepath = still["file"] + ".png"
    bpy.ops.render.render(write_still=True)

    deps = bpy.context.evaluated_depsgraph_get()
    tree_head = BVHTree.FromObject(head, deps)
    posed = head.evaluated_get(deps).data
    polys = posed.polygons
    tree_cigar = BVHTree.FromObject(cigar, deps) if cigar else None
    to_head = head.matrix_world.inverted()
    to_cigar = cigar.matrix_world.inverted() if cigar else None
    part = np.full((H, W), 255, dtype=np.uint8)
    depth = np.full((H, W), np.nan, dtype=np.float32)
    y0 = centre.y - 0.5
    for r in range(H):
        z = float(zs[r])
        for c in range(W):
            start = Vector((float(xs[c]), y0, z))
            hit = tree_head.ray_cast(to_head @ start, to_head.to_3x3() @ back)
            best = None
            if hit[0] is not None:
                best = hit[3]
                votes = [int(parts[v]) for v in polys[hit[2]].vertices]
                part[r, c] = max(set(votes), key=votes.count)
            if tree_cigar:
                hit2 = tree_cigar.ray_cast(to_cigar @ start, to_cigar.to_3x3() @ back)
                if hit2[0] is not None and (best is None or hit2[3] < best):
                    best = hit2[3]
                    part[r, c] = 200
            if best is not None:
                depth[r, c] = best - 0.5                         # metres behind the mouth's middle (less: nearer the camera)
    np.savez_compressed(still["file"] + ".npz", part=part, depth=depth)
    report["stills"].append({"file": still["file"], "frame": still.get("frame"), "cigarMovedM": [move.x, move.z, -move.y]})
report["shapesNotOnTheHead"] = sorted(missing)
json.dump(report, open(job["report"], "w"), indent=1)
