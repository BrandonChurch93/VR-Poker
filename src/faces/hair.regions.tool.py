# MAKES src/faces/hair.regions.json: the points of each head that are hair BY THE PAINT ALONE (no `_PART` of
# their own), which src/faces/hair.ts cannot read from the file without its picture: Sal's hair at the sides
# of his head and the scalp his new hair grows from, and the half of Donnie's mustache the clippers take.
# Read from the six head files as they are on the disk (never written). Run from the repo's root:
#   python3 -B src/faces/hair.regions.tool.py            writes the json
#   python3 -B src/faces/hair.regions.tool.py --check    says whether the json on the disk is what it would write
# Each mask is one bit a point of the mesh `head`, in the file's own order, base64 (bit i of byte i>>3, 1<<(i&7)).
# The paint is read at each point's own place in the head's picture; "dark" is by the mean of its three channels.
import base64, hashlib, io, json, struct, sys
import numpy as np
from PIL import Image

MEN = ["sal", "donnie", "vince"]
TIERS = ["film", "rough"]
OUT = "src/faces/hair.regions.json"
# STATED numbers of this tool (metres, the head's own space: +x his left, +y up, +z forward).
SAL_DARK = 0.42            # the paint's mean under this is his hair, inside the band below
SAL_BAND = dict(ymin=-0.06, ymax=0.07, zmax=-0.01)
SAL_HAIRLINE = dict(y=0.075, z=0.03, slope=0.5)   # scalp: y above y + slope * (z' - z)
SAL_EAR = dict(x=0.085, ymax=0.05)                # skin out past x and under ymax is ear, not scalp
DONNIE_DARK = 0.55
DONNIE_BOX = dict(x=0.06, ymin=-0.105, ymax=-0.05, zmin=0.0)
DONNIE_CUT_FROM_X = 0.0    # his left half goes
TINT_STEP = 16             # a point's own tint is kept as a byte, 1/16 a step, 15.9 the most
VINCE_BROW = dict(x=0.04, ymin=0.04, zmin=0.05)   # the skin of his forehead, whose light his cut strip is told from

def load(path):
    b = open(path, "rb").read()
    jl = struct.unpack_from("<I", b, 12)[0]
    g = json.loads(b[20:20 + jl]); bin0 = 20 + jl + 8
    def acc(i):
        a = g["accessors"][i]; bv = g["bufferViews"][a["bufferView"]]
        off = bin0 + bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        dt = {5126: "<f4", 5123: "<u2", 5125: "<u4", 5121: "u1"}[a["componentType"]]
        n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]; sz = np.dtype(dt).itemsize * n
        st = bv.get("byteStride", 0) or sz
        raw = np.frombuffer(b, dtype="u1", count=st * (a["count"] - 1) + sz, offset=off)
        idx = np.arange(a["count"])[:, None] * st + np.arange(sz)[None, :]
        return np.frombuffer(raw[idx].tobytes(), dtype=dt).reshape(a["count"], n)
    node = [n for n in g["nodes"] if n["name"] == "head"][0]
    pr = g["meshes"][node["mesh"]]["primitives"][0]
    P = acc(pr["attributes"]["POSITION"]).astype(float)
    part = acc(pr["attributes"]["_PART"]).ravel().astype(int)
    uv = acc(pr["attributes"]["TEXCOORD_0"]).astype(float)
    mat = g["materials"][pr["material"]]
    im = g["images"][g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]
    bv = g["bufferViews"][im["bufferView"]]
    start = bin0 + bv.get("byteOffset", 0)
    T = np.asarray(Image.open(io.BytesIO(b[start:start + bv["byteLength"]])).convert("RGB")).astype(float) / 255
    h, w = T.shape[:2]
    u = np.clip((uv[:, 0] % 1.0) * w, 0, w - 1).astype(int); v = np.clip((uv[:, 1] % 1.0) * h, 0, h - 1).astype(int)
    return P, part, T[v, u], hashlib.sha256(b).hexdigest()

def bits(mask):
    return base64.b64encode(np.packbits(mask.astype(np.uint8), bitorder="little").tobytes()).decode()

def lin(c):  # the paint's value to light
    return np.asarray(c) ** 2.2

def tints(target_light, own):  # what turns each point's own paint into the target's light, three bytes a point
    t = np.clip(np.round(target_light[None, :] / np.maximum(lin(own), 1e-4) * TINT_STEP), 0, 255).astype(np.uint8)
    return base64.b64encode(t.tobytes()).decode()

def three(v):
    return [round(float(x), 3) for x in v]

def make():
    out = {"what": "Hair by the paint: masks of the mesh `head`, one bit a point (src/faces/hair.regions.tool.py makes this file; do not type in it).", "men": {}}
    for man in MEN:
        out["men"][man] = {}
        for tier in TIERS:
            file = f"public/assets/men/{man}-head.{tier}.glb"
            P, part, col, sha = load(file)
            lum = col.mean(1); skin = part == 0
            row = {"file": file, "sha256": sha, "points": int(len(P))}
            if man == "sal":
                band = skin & (P[:, 1] > SAL_BAND["ymin"]) & (P[:, 1] < SAL_BAND["ymax"]) & (P[:, 2] < SAL_BAND["zmax"])
                sides = band & (lum < SAL_DARK)
                line = SAL_HAIRLINE["y"] + SAL_HAIRLINE["slope"] * (P[:, 2] - SAL_HAIRLINE["z"])
                ear = (np.abs(P[:, 0]) > SAL_EAR["x"]) & (P[:, 1] < SAL_EAR["ymax"])
                scalp = skin & ((P[:, 1] > line) & ~ear | sides)
                top = skin & (P[:, 1] > 0.08)
                hair_light = lin(col[sides].mean(0)); skin_light = lin(col[top].mean(0))
                row.update({
                    "sides": bits(sides), "sidesPoints": int(sides.sum()),
                    "scalp": bits(scalp), "scalpPoints": int(scalp.sum()),
                    # light of the bare scalp over light of the hair's paint, and its inverse: what turns one into the other
                    "skinOverHair": three(skin_light / hair_light), "hairOverSkin": three(hair_light / skin_light),
                })
            elif man == "vince":
                brow = skin & (np.abs(P[:, 0]) < VINCE_BROW["x"]) & (P[:, 1] > VINCE_BROW["ymin"]) & (P[:, 2] > VINCE_BROW["zmin"])
                hair = part == 6
                row.update({"hairPoints": int(hair.sum()), "browPoints": int(brow.sum()),
                            "skinOverHair": three(lin(col[brow].mean(0)) / lin(col[hair].mean(0)))})
            else:
                box = skin & (np.abs(P[:, 0]) < DONNIE_BOX["x"]) & (P[:, 1] > DONNIE_BOX["ymin"]) & (P[:, 1] < DONNIE_BOX["ymax"]) & (P[:, 2] > DONNIE_BOX["zmin"])
                whole = box & (lum < DONNIE_DARK)
                cut = whole & (P[:, 0] > DONNIE_CUT_FROM_X)
                cheek = skin & (P[:, 2] > 0.0) & (np.abs(P[:, 0]) > 0.05) & (P[:, 1] > -0.06) & (P[:, 1] < -0.02)
                row.update({
                    "mustache": bits(whole), "mustachePoints": int(whole.sum()),
                    "mustacheCut": bits(cut), "mustacheCutPoints": int(cut.sum()),
                    "skinOverHair": three(lin(col[cheek].mean(0)) / lin(col[cut].mean(0))),
                    # each cut point's own tint to his cheek's light, in the mask's rising order of points
                    "mustacheCutTint": tints(lin(col[cheek].mean(0)), col[cut]), "tintStep": TINT_STEP,
                })
            out["men"][man][tier] = row
    return json.dumps(out, indent=1) + "\n"

if __name__ == "__main__":
    text = make()
    if "--check" in sys.argv:
        same = open(OUT).read() == text
        print(f"{OUT}: {'as the tool makes it' if same else 'NOT as the tool makes it'}")
        sys.exit(0 if same else 1)
    open(OUT, "w").write(text)
    made = json.loads(text)
    for man, tiers in made["men"].items():
        for tier, row in tiers.items():
            print(man, tier, {k: v for k, v in row.items() if not isinstance(v, str) or len(v) < 80})
