"""tripo_tier.py: one tier's head file from a reduced surface and the source it was reduced from (lead's B970).

    blender --background --python tripo_tier.py -- --surface film.npz --source source.glb --out donnie-head.film.glb
            --size 1536 [--material donnie_clay_face] [--step-mm 72] [--report x.json]

The surface (points and triangles, metres, the game head's frame) with its own new unwrapping (tripo_cut.py, xatlas) is written
as a GLB shaped like the game head's file (a root `donnie_head` carrying the step, one mesh `head`, one material), and
the source's colour and shaded normals are drawn onto it by rays (bake_normal.py). No shapes, no eyes, no mouth.
"""
import json, math, os, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import bake_normal

a = sys.argv[sys.argv.index("--") + 1:]
opt = {a[i][2:]: a[i + 1] for i in range(0, len(a), 2)}
material = opt.get("material", "donnie_clay_face"); size = int(opt.get("size", 1024)); step = float(opt.get("step-mm", 72)) * 0.001
d = np.load(opt["surface"])
Pq = d["V"].astype(np.float64); Nq = d["N"].astype(np.float64); Uq = d["UV"].astype(np.float64); Tq = d["F"].astype(np.int64)
blank_n = bake_normal.png_bytes(np.tile(np.array([128, 128, 255], np.uint8), (4, 4, 1)))
blank_c = bake_normal.png_bytes(np.tile(np.array([200, 130, 125], np.uint8), (4, 4, 1)))
chunks = []; views = []
def view(raw, target=None):
    off = sum(len(x) for x in chunks); pad = (-len(raw)) % 4
    chunks.append(raw + b"\x00" * pad); v = {"buffer": 0, "byteOffset": off, "byteLength": len(raw)}
    if target:
        v["target"] = target
    views.append(v); return len(views) - 1
Pf = Pq.astype("<f4"); Nf = Nq.astype("<f4"); Uf = Uq.astype("<f4")
small = len(Pf) < 65536
If = Tq.astype("<u2" if small else "<u4")
acs = [dict(bufferView=view(Pf.tobytes(), 34962), componentType=5126, count=len(Pf), type="VEC3", min=Pf.min(0).tolist(), max=Pf.max(0).tolist()),
       dict(bufferView=view(Nf.tobytes(), 34962), componentType=5126, count=len(Nf), type="VEC3"),
       dict(bufferView=view(Uf.tobytes(), 34962), componentType=5126, count=len(Uf), type="VEC2"),
       dict(bufferView=view(If.tobytes(), 34963), componentType=5123 if small else 5125, count=int(If.size), type="SCALAR")]
imgs = [dict(bufferView=view(blank_c), mimeType="image/png", name="colour"), dict(bufferView=view(blank_n), mimeType="image/png", name="normal")]
Jo = dict(asset=dict(version="2.0", generator="tripo_tier.py"), scene=0, scenes=[dict(name="Scene", nodes=[1])],
          nodes=[dict(name="head", mesh=0), dict(name="donnie_head", children=[0], translation=[0, 0, step])],
          meshes=[dict(name="head", primitives=[dict(attributes=dict(POSITION=0, NORMAL=1, TEXCOORD_0=2), indices=3, material=0)])],
          materials=[dict(name=material, pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=float(opt.get("roughness", 0.72))), normalTexture=dict(index=1))],
          textures=[dict(source=0, sampler=0), dict(source=1, sampler=0)], samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)], images=imgs,
          accessors=acs, bufferViews=views, buffers=[dict(byteLength=sum(len(x) for x in chunks))])
js = json.dumps(Jo, separators=(",", ":")).encode(); js += b" " * ((-len(js)) % 4)
body = b"".join(chunks)
with open(opt["out"], "wb") as o:
    o.write(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(body)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(body), 0x004E4942) + body)
S = dict(bake_normal.DEFAULT)
S.update(material=material, skinPart=None, size=size, colour=True, reachMm=float(opt.get("reach-mm", 6.0)))
info = bake_normal.bake(opt["source"], opt["out"], opt["out"], S)
info["surface"] = dict(points=int(len(Pf)), triangles=int(len(Tq)), )
if "report" in opt:
    json.dump(info, open(opt["report"], "w"), indent=1)
print("TIER " + json.dumps(info))
