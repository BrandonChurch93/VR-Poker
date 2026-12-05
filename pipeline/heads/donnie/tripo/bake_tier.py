"""bake_tier.py: his colour and his shaded normals drawn by rays onto a fitted tier's own unwrapping (lead's B986 (2), (3)).

    blender --background --python bake_tier.py -- --source source.glb --tier donnie-head.film.glb --size 2048
            [--hair-size 1024] [--keep source.keep.npy] [--reach-mm 6] [--fill 199,128,122] [--report x.json]

The skin's pictures (material donnie_clay_face) and, where the file has one, the hair's (donnie_clay_hair) are drawn from the
source's one material; a texel with none of his surface within reach (the neck below his cut, the linings) takes --fill, the
middle colour of his neck skin, as the picture's bytes; --keep leaves out of the source the triangles it says no to (his
painted eyes). The colour goes across unchanged. Pictures are written as PNG at
--size; pictures.py makes them smaller afterwards.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_normal
a = sys.argv[sys.argv.index("--") + 1:]
opt = {a[i][2:]: a[i + 1] for i in range(0, len(a), 2)}
J, _B = bake_normal.glb_open(opt["tier"])
names = [m["name"] for m in J["materials"]]
fill = [int(v) / 255.0 for v in opt.get("fill", "199,128,122").split(",")]
out = {}
for material, size in (("donnie_clay_face", int(opt.get("size", 1024))), ("donnie_clay_hair", int(opt.get("hair-size", 1024)))):
    if material not in names:
        continue
    S = dict(bake_normal.DEFAULT)
    S.update(material=material, filmMaterial="donnie_clay_face", skinPart=None, size=size, colour=True, colourFill=fill, filmKeep=opt.get("keep"), reachMm=float(opt.get("reach-mm", 6.0)))
    out[material] = bake_normal.bake(opt["source"], opt["tier"], opt["tier"], S)
if "report" in opt:
    json.dump(out, open(opt["report"], "w"), indent=1)
print("BAKED " + json.dumps({k: v.get("colourPicture") for k, v in out.items()}))
