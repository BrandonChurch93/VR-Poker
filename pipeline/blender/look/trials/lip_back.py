# The lip seen from its back: a count, no picture. For every mix it sends one line from the camera through
# every pixel of a box round the mouth and reads what the line meets first. A pixel is counted when the first
# thing met is a face of the head (a part named with --parts, the skin by default) met from its BACK.
#   .tools/blender/blender --background --factory-startup --python pipeline/blender/look/trials/lip_back.py -- \
#       <head.glb> <tag>:<shape>=<value>,... [<tag>:...] [--view=player] [--size=1740] [--height=0.40] \
#       [--box=-0.045,0.045,-0.030,0.030] [--parts=0] [--points=<tag>] [--json=<file>]
#       [--push=<shape>:cx,cy,cz,rx,ry,rz,mx,my,mz[;<shape>:...]] [--cigar=1]
# --cigar=1 adds one line a mix (CIGAR): the pixels where the cigar is met first, and of them those where the skin
# stands 0.5 mm (and 1 mm) or less behind the cigar on the same line, with the least such distance.
# --push tries a mend BY NUMBERS ONLY, in memory: it adds one blob (sculpt.py's form: move times
# exp(-sum(((p - c) / r)^2))) to a shape of the loaded file before the count, on the skin and the mouth's inner
# wall (_PART 0 and 5). Its numbers are file mm in Blender's frame of the BUILT head (+X his left, -Y his
# front, +Z up), which is NOT the common frame sal.json's shapeOps are written in; a name ending in * is made
# for Left as written and mirrored for Right. No head is built and no file is written by it.
# The camera is pose_stills.py's own (same centre, same views), so a pixel here is a pixel of its still at the
# same --size and --height: 0.40 m over 1740 px is 0.23 mm a pixel. The box is metres from the picture's middle
# (left, right, down, up as the picture shows them). The cigar rides as in pose_stills.py and hides what is
# behind it; the eyeballs are not in the count (they are far from the box).
# For each mix: pixels counted; how far behind the back face the next face stands (mm: median, most); the
# count's box in pixels; and, with --points=<tag>, the points of the faces met from the back in that mix with
# their place at rest and their move in every shape of the mix (file mm in Blender's frame: +X his left,
# -Y his front, +Z up).
# It says nothing about how a face looks. About 4 s a mix on 4 cores for the default box.
import bpy, sys, json, math, struct
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ARGV = sys.argv[sys.argv.index("--") + 1:]
FLAG = dict(a.split("=", 1) for a in ARGV if a.startswith("--"))
POS = [a for a in ARGV if not a.startswith("--")]
GLB, POSES = POS[0], POS[1:]
SIZE, HEIGHT = int(FLAG.get("--size", 1740)), float(FLAG.get("--height", 0.40))
VIEW = FLAG.get("--view", "player")
CIG = FLAG.get("--cigar", "0") == "1"
BOX = [float(x) for x in FLAG.get("--box", "-0.045,0.045,-0.030,0.030").split(",")]
PARTS = {int(x) for x in FLAG.get("--parts", "0").split(",")}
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
centre = Vector((0.012, place.y + 0.02, place.z - 0.02))
kb = head.data.shape_keys.key_blocks
n = len(head.data.vertices)
part = np.zeros(n)
head.data.attributes["_PART"].data.foreach_get("value", part)
part = part.round().astype(int)
head.data.calc_loop_triangles()
tris = np.zeros(len(head.data.loop_triangles) * 3, dtype=np.int32)
head.data.loop_triangles.foreach_get("vertices", tris)
tris = tris.reshape(-1, 3)
MW = np.array(head.matrix_world)


def key_co(k):
    a = np.zeros(n * 3)
    k.data.foreach_get("co", a)
    return a.reshape(-1, 3)


BASIS = key_co(kb["Basis"])
DELTA = {}


def delta(name):
    if name not in DELTA:
        DELTA[name] = key_co(kb[name]) - BASIS
    return DELTA[name]


def world(P):
    return P @ MW[:3, :3].T + MW[:3, 3]


PUSHED = {}
for spec in [x for x in FLAG.get("--push", "").split(";") if x]:
    nm, _, nums = spec.partition(":")
    v = [float(x) / 1000 for x in nums.split(",")]
    soft = np.isin(part, [0, 5])
    for name, sx in (((nm[:-1] + "Left", 1), (nm[:-1] + "Right", -1)) if nm.endswith("*") else ((nm, 1),)):
        c, r, m = np.array(v[0:3]) * (sx, 1, 1), np.array(v[3:6]), np.array(v[6:9]) * (sx, 1, 1)
        g = np.exp(-(((world(BASIS) - c) / r) ** 2).sum(1)) * soft
        dw = g[:, None] * m[None]
        dw[np.linalg.norm(dw, axis=1) < 1e-4] = 0.0
        DELTA[name] = delta(name) + dw @ MW[:3, :3]              # world to the mesh's own frame (a turn only)
        PUSHED[name] = dict(points_moved=int((dw != 0).any(axis=1).sum()), most_mm=round(float(np.linalg.norm(dw, axis=1).max()) * 1000, 2))
        print("PUSH", name, PUSHED[name], flush=True)


cigar.data.calc_loop_triangles()
ctris = np.zeros(len(cigar.data.loop_triangles) * 3, dtype=np.int32)
cigar.data.loop_triangles.foreach_get("vertices", ctris)
ctris = ctris.reshape(-1, 3)
cco = np.zeros(len(cigar.data.vertices) * 3)
cigar.data.vertices.foreach_get("co", cco)
cco = cco.reshape(-1, 3)

d, dist = VIEWS[VIEW]
d = Vector(d).normalized()
lens = 90 if dist is None else dist * 24 / HEIGHT
far = HEIGHT * lens / 24
eye = centre + d * far
rot = (-d).to_track_quat("-Z", "Y")
right, up, fwd = rot @ Vector((1, 0, 0)), rot @ Vector((0, 1, 0)), -d
px = HEIGHT / SIZE
x0, x1 = int(SIZE / 2 + BOX[0] / px), int(SIZE / 2 + BOX[1] / px)
y0, y1 = int(SIZE / 2 - BOX[3] / px), int(SIZE / 2 - BOX[2] / px)
OUT = []
for p in POSES:
    tag, _, rest = p.partition(":")
    wts = {k: float(v) for k, v in (x.split("=") for x in rest.split(",") if x)}
    missing = [k for k in wts if k not in kb]
    if missing:
        raise SystemExit(f"FAIL: the file has no shape {missing}")
    P = BASIS.copy()
    mv = Vector((0, 0, 0))
    for k, x in wts.items():
        P += x * delta(k)
        m = ride.get(k)
        if m:
            mv += x * Vector((m[0], -m[2], m[1]))
    cigar.location = home + mv
    bpy.context.view_layer.update()
    CW = np.array(cigar.matrix_world)
    Wd = world(P)
    Cw = cco @ CW[:3, :3].T + CW[:3, 3]
    allv = np.concatenate([Wd, Cw])
    allt = np.concatenate([tris, ctris + n])
    tree = BVHTree.FromPolygons([Vector(v) for v in allv], [tuple(int(i) for i in t) for t in allt])
    nt = len(tris)
    count, gaps, cols, rows, faces = 0, [], [], [], set()
    cig_px, cig_gaps = 0, []
    by_part = {}
    for y in range(y0, y1):
        for x in range(x0, x1):
            dr = (fwd * far + right * ((x + 0.5 - SIZE / 2) * px) + up * ((SIZE / 2 - y - 0.5) * px)).normalized()
            loc, nor, idx, _dd = tree.ray_cast(eye, dr)
            if loc is not None and idx >= nt and CIG:
                # the cigar is met first: how far behind it the skin stands on the same line (the cigar's side of the lip)
                cig_px += 1
                loc2, _n2, i2, d2 = tree.ray_cast(loc + dr * 1e-6, dr)
                if loc2 is not None and i2 < nt and int(part[tris[i2][0]]) == 0:
                    cig_gaps.append(d2 * 1000)
            if loc is None or idx >= nt:
                continue
            if nor.dot(dr) <= 0:
                continue
            pt = int(part[tris[idx][0]])
            by_part[pt] = by_part.get(pt, 0) + 1
            if pt not in PARTS:
                continue
            count += 1
            cols.append(x)
            rows.append(y)
            faces.add(int(idx))
            loc2, _n2, _i2, d2 = tree.ray_cast(loc + dr * 1e-6, dr)
            if loc2 is not None:
                gaps.append(d2 * 1000)
    rec = dict(tag=tag, mix=wts, counted_px=count, back_first_px_by_part={str(k): v for k, v in sorted(by_part.items())},
               gap_mm_median=round(float(np.median(gaps)), 2) if gaps else None, gap_mm_most=round(float(max(gaps)), 2) if gaps else None,
               box_px=[min(cols), min(rows), max(cols), max(rows)] if cols else None,
               width_mm=round((max(cols) - min(cols) + 1) * px * 1000, 1) if cols else 0, faces=len(faces))
    if CIG:
        g = np.array(cig_gaps)
        rec["cigar"] = dict(first_px=cig_px, skin_within_0p5mm_px=int((g <= 0.5).sum()), skin_within_1mm_px=int((g <= 1.0).sum()),
                            least_mm=round(float(g.min()), 2) if len(g) else None)
        print("CIGAR", tag, "the cigar met first px", cig_px, "| skin 0.5 mm or less behind it px", rec["cigar"]["skin_within_0p5mm_px"],
              "| 1 mm or less px", rec["cigar"]["skin_within_1mm_px"], "| least mm", rec["cigar"]["least_mm"], flush=True)
    if FLAG.get("--points") == tag and faces:
        vs = sorted({int(i) for f in faces for i in tris[f]})
        rec["points"] = [dict(i=i, part=int(part[i]), rest_mm=[round(float(v) * 1000, 2) for v in world(BASIS[i:i + 1])[0]],
                              here_mm=[round(float(v) * 1000, 2) for v in Wd[i]],
                              moves_mm={k: [round(float(v) * 1000, 2) for v in delta(k)[i] @ MW[:3, :3].T] for k in wts if np.abs(delta(k)[i]).max() > 1e-6})
                         for i in vs]
    OUT.append(rec)
    print("LIPBACK", tag, "px", count, "by part", rec["back_first_px_by_part"], "gap mm median/most", rec["gap_mm_median"], rec["gap_mm_most"],
          "box", rec["box_px"], "width mm", rec["width_mm"], "faces", len(faces), flush=True)
if "--json" in FLAG:
    json.dump(OUT, open(FLAG["--json"], "w"), indent=1)
