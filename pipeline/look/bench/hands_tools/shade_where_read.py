# Where the standing occlusion pictures are dark, by the hand's own bones: film (clay_shade) and rough (<side>_skin_shade), both hands.
# A read by the files alone (the standing glbs), no draw, no build. Each point of the clay reads the picture at its own UV;
# a point is named by the bone that holds it most, and palm side or back by its normal (the palm faces -y in the wrist's frame).
import sys, io, json, struct, numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/blender/hands")
from swap_sheets import read, view_bytes
from PIL import Image
CT = {5126: ("f", 4), 5123: ("H", 2), 5125: ("I", 4), 5121: ("B", 1)}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
D = "/tmp/wp/nail/old" if len(sys.argv) < 2 else sys.argv[1]
for tier in ("film", "rough"):
    for side in ("left", "right"):
        path = f"{D}/{side}-hand.{tier}.glb"; j, b = read(path); raw = open(path, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; bin0 = 20 + n + 8
        def acc(i):
            a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; ty, sz = CT[a["componentType"]]; c = NC[a["type"]]; o = bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0); st = v.get("byteStride") or sz * c
            out = np.frombuffer(raw, dtype=np.dtype("<" + {"f": "f4", "H": "u2", "I": "u4", "B": "u1"}[ty]), count=-1, offset=0) if False else np.array([struct.unpack_from("<" + ty * c, raw, o + k * st) for k in range(a["count"])], float)
            if a.get("normalized"): out /= {5123: 65535.0, 5121: 255.0}[a["componentType"]]
            return out
        skin_node = next((nd for nd in j["nodes"] if "skin" in nd and "mesh" in nd), None); names = [j["nodes"][k].get("name", str(k)) for k in j["skins"][0]["joints"]] if j.get("skins") else []
        for m in j["meshes"]:
            for pr in m["primitives"]:
                mat = j["materials"][pr["material"]]; occ = mat.get("occlusionTexture")
                if occ is None: continue
                im = j["images"][j["textures"][occ["index"]]["source"]]
                if "skin_shade" not in im["name"] and im["name"] != "clay_shade": continue
                at = pr["attributes"]; tc = occ.get("texCoord", 0); P = acc(at["POSITION"]); UV = acc(at[f"TEXCOORD_{tc}"]); N = acc(at["NORMAL"]); J = acc(at["JOINTS_0"]).astype(int); Wt = acc(at["WEIGHTS_0"])
                pic = np.asarray(Image.open(io.BytesIO(view_bytes(j, b, im["bufferView"]))).convert("L")).astype(float); H, W = pic.shape
                tr = (occ.get("extensions") or {}).get("KHR_texture_transform"); u = UV[:, 0]; v = UV[:, 1]
                if tr: u = u * tr["scale"][0] + tr["offset"][0]; v = v * tr["scale"][1] + tr["offset"][1]
                x = np.clip((u % 1.0) * W, 0, W - 1).astype(int); y = np.clip((v % 1.0) * H, 0, H - 1).astype(int); s = pic[y, x]
                bone = np.array([names[J[k, int(np.argmax(Wt[k]))]] for k in range(len(P))]); palm = N[:, 1] < -0.3; back = N[:, 1] > 0.3
                print(f"\n{tier} {side}: mesh {m['name']}, picture {im['name']} {W} by {H}; points {len(P)}; the picture 255 on {np.mean(pic >= 254.5):.3f} of its texels, under 230 on {np.mean(pic < 230):.4f}, under 180 on {np.mean(pic < 180):.4f}, its least {pic.min():.0f}")
                print(f"   points reading under 230: {int((s < 230).sum())} ({np.mean(s < 230):.3f}); palm side {int(((s < 230) & palm).sum())} of {int(palm.sum())}, back {int(((s < 230) & back).sum())} of {int(back.sum())}, the sides {int(((s < 230) & ~palm & ~back).sum())} of {int((~palm & ~back).sum())}")
                rows = []
                for bn in sorted(set(bone)):
                    k = bone == bn; d = k & (s < 230)
                    rows.append((np.mean(s[k] < 230), bn, int(k.sum()), int(d.sum()), int((d & palm).sum()), int((d & back).sum()), float(np.median(s[d])) if d.any() else 255.0, float(s[k].min())))
                for r in sorted(rows, reverse=True): print(f"   {r[1][:38]:38s} points {r[2]:6d}; under 230: {r[3]:5d} ({r[0]:.3f}), palm side {r[4]:5d}, back {r[5]:5d}; their middle {r[6]:.0f}, the least {r[7]:.0f}")
                # the wrist's bone holds the palm, the back and the arm's stub under the cuff: by bands along the fingers' line (-z toward the fingers)
                k = bone == "wrist"; z = P[:, 2]; print(f"   the wrist bone's points along the fingers' line: z {z[k].min() * 1000:.0f} to {z[k].max() * 1000:.0f} mm (all points {z.min() * 1000:.0f} to {z.max() * 1000:.0f})")
                edges = [1.0, 0.03, 0.0, -0.025, -0.05, -0.075, -0.2]
                for a0, a1 in zip(edges[:-1], edges[1:]):
                    q = k & (z <= a0) & (z > a1)
                    if not q.any(): continue
                    for nm, sd in (("palm side", palm), ("back", back), ("the sides", ~palm & ~back)):
                        qq = q & sd
                        if qq.sum() < 30: continue
                        dd = qq & (s < 230); print(f"      z {a0 * 1000:5.0f} to {a1 * 1000:5.0f} mm, {nm:9s}: points {int(qq.sum()):6d}; under 230: {int(dd.sum()):5d} ({np.mean(s[qq] < 230):.3f}); under 180: {np.mean(s[qq] < 180):.3f}; their middle {np.median(s[dd]) if dd.any() else 255:.0f}; the middle of all {np.median(s[qq]):.0f}")
