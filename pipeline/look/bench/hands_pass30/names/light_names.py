#!/usr/bin/env python3
"""python3 pipeline/look/bench/hands_pass30/names/light_names.py <tree> <lights ref> <rough.png> <film.png> <rough, lights back.png> <film, lights back.png> <copy of H5.png>
Which of the player's hand meshes the room's light takes by name, and what that does to the nails and the sleeve on each tier.
(1) Reads the mesh names, materials and the `_part` attribute out of the four hand files in <tree>/public/models/hands and
    the name set `HAND_SKIN_NAMES` out of src/world/lights.ts at <lights ref>: a mesh in the set gets the light's fill; of
    such a mesh only one that carries `_part` gets the lift on its part 1 (the cuff).
(2) Reads the same patches on four PNG stills of one moment from the eyes (seed 1987, frame 2014, 1360x765): both tiers on
    the merge with the heads' branch, and both tiers on that merge with src/world/lights.ts put back as on the hands' own
    branch; and the nail and the skin beside it of the two thumbs on a copy of the approved H5.
Writes light_names.json, the two lights-back stills as JPEG (quality 90) with their records, and the curled fingers at 4x
in a grid (JPEG, looked at, not measured): upper row rough, lower row film; left column the merge, right column lights back."""
import glob, hashlib, json, os, re, struct, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
tree, ref, rough, film, rough_b, film_b, h5 = sys.argv[1:8]
git = lambda *a: subprocess.run(["git", "-C", tree, *a], capture_output=True, text=True).stdout
src = git("show", f"{ref}:src/world/lights.ts")
names = set(re.findall(r'"([^"]+)"', re.search(r"HAND_SKIN_NAMES = new Set\(\[(.*?)\]\)", src, re.S).group(1)))
out = {"lights_ts_at": git("rev-parse", ref).strip(), "names_the_light_takes": sorted(names), "files": {}}
for f in sorted(glob.glob(os.path.join(tree, "public/models/hands/*.glb"))):
    d = open(f, "rb").read(); j = json.loads(d[20:20 + struct.unpack("<I", d[12:16])[0]]); rows = []
    for nd in j.get("nodes", []):
        if "mesh" not in nd: continue
        p = j["meshes"][nd["mesh"]]["primitives"][0]; part = "_part" in p["attributes"] or "_PART" in p["attributes"]
        took = nd.get("name") in names
        rows.append({"mesh": nd.get("name"), "material": j["materials"][p["material"]]["name"], "_part": part, "fill": took, "cuff_lift": took and part})
    out["files"][os.path.basename(f)] = {"sha256": hashlib.sha256(d).hexdigest(), "meshes": rows}
PATCH = {"nail, upper curled finger": (808, 454, 815, 466), "skin beside it": (822, 452, 832, 466), "nail, lower curled finger": (822, 495, 829, 506),
         "skin beside that": (836, 494, 846, 506), "right sleeve": (1090, 450, 1190, 490), "back of the right hand": (880, 440, 960, 490)}
mean = lambda a, b: a[b[1]:b[3], b[0]:b[2]].reshape(-1, 3).mean(axis=0)
rnd = lambda v: [round(float(x), 1) for x in v]
BOX = (770, 430, 870, 520); cells = []; out["patches_x0_y0_x1_y1"] = PATCH; out["stills"] = {}
for key, path, keep in (("rough, the merge", rough, None), ("film, the merge", film, None), ("rough, lights back", rough_b, "back_rough.jpg"), ("film, lights back", film_b, "back_film.jpg")):
    sha = hashlib.sha256(open(path, "rb").read()).hexdigest(); im = Image.open(path).convert("RGB"); a = np.asarray(im).astype(float)
    rec = json.load(open(path + ".record.json"))
    full = git("rev-list", "--parents", "-n", "1", str(rec.get("commit", "")).split("+")[0]).split()
    row = {"png_sha256": sha, "commit": full[0] if full else rec.get("commit"), "parents": full[1:], "changes": "+" in str(rec.get("commit", "")),
           "seed": rec.get("seed"), "frame": rec.get("frame"), "mean_rgb": {k: rnd(mean(a, b)) for k, b in PATCH.items()}}
    row["nail over skin, r+g+b"] = [round(float(mean(a, PATCH[n]).sum() / mean(a, PATCH[s]).sum()), 3) for n, s in (("nail, upper curled finger", "skin beside it"), ("nail, lower curled finger", "skin beside that"))]
    if keep:
        rec.update({"pngSha256": sha, "commitFull": row["commit"], "scratch": "never pushed: the merge of the hands' commit with the heads' branch, then one commit that puts src/world/lights.ts back as on the hands' commit",
                    "jpeg": "this file is the PNG still saved as JPEG at quality 90; the numbers in light_names.json are read from the PNG"})
        im.save(os.path.join(HERE, keep), quality=90); json.dump(rec, open(os.path.join(HERE, keep + ".record.json"), "w"), indent=1); row["still"] = keep
    out["stills"][key] = row; cells.append(im.crop(BOX).resize(((BOX[2] - BOX[0]) * 4, (BOX[3] - BOX[1]) * 4), Image.NEAREST))
w, h = cells[0].size; sheet = Image.new("RGB", (w * 2 + 12, h * 2 + 12), (128, 128, 128))
for i, c in enumerate(cells): sheet.paste(c, ((i // 2) * (w + 12), (i % 2) * (h + 12)))
sheet.save(os.path.join(HERE, "curled_fingers_x4.jpg"), quality=90)
a = np.asarray(Image.open(h5).convert("RGB")).astype(float)
H5 = {"left thumb": ((740, 1142, 770, 1175), (690, 1162, 722, 1185)), "right thumb (the skin beside it lies in shade: less sure)": ((1645, 1387, 1678, 1430), (1703, 1392, 1733, 1417))}
out["approved H5 (read on a copy)"] = {k: {"nail": rnd(mean(a, n)), "skin beside": rnd(mean(a, s)), "nail over skin, r+g+b": round(float(mean(a, n).sum() / mean(a, s).sum()), 3)} for k, (n, s) in H5.items()}
json.dump(out, open(os.path.join(HERE, "light_names.json"), "w"), indent=1)
for f, v in out["files"].items(): print(f, [(m["mesh"], "fill" if m["fill"] else "-", "lift" if m["cuff_lift"] else "-") for m in v["meshes"]])
for k, v in out["stills"].items(): print(k, v["commit"][:9], v["nail over skin, r+g+b"], v["mean_rgb"]["right sleeve"], v["mean_rgb"]["back of the right hand"])
print({k: v["nail over skin, r+g+b"] for k, v in out["approved H5 (read on a copy)"].items()})
