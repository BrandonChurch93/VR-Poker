"""bake_tier.py: his colour and his shaded normals drawn by rays onto a fitted tier's own unwrapping (lead's B986 (2), (3)).

    blender --background --python bake_tier.py -- --source source.glb --tier donnie-head.film.glb --size 2048
            --skin source.skin.npy --hair source.hair.npy [--hair-size 1024] [--reach-mm 6]
            [--fill 199,128,122] [--hair-fill 75,40,44] [--neck-under-mm -196] [--hair-pass 0] [--own-first N] [--report x.json]

--skin and --hair say yes or no for each of the source's triangles (his skin with brows, moustache and lips; his hair; his
painted eyes are in neither, so no texel is drawn from them). The skin's texels are drawn from his skin and, where none of it
is within reach, from his hair (the skin that lies sunk under his hair); under --neck-under-mm never from his hair. The hair's
texels are drawn from his hair alone. A texel with nothing in reach (the neck below his cut, the linings) takes --fill, the
middle colour of his neck skin as the picture's bytes, before the border is grown (so no drawn colour runs into it), and the
nearest place of a set counts only where it lies along the texel's normal (its edge's colour is not drawn out sideways); a hair texel takes --hair-fill, the middle colour of his hair. The
colour goes across unchanged. On the film tier the hair is its own material (donnie_clay_hair) with its own pictures; on the
rough tier it is the part of the head's one primitive whose _PART is 6. Pictures are written as PNG at --size; pictures.py
makes them smaller afterwards.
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
hair_fill = [int(v) / 255.0 for v in opt.get("hair-fill", "75,40,44").split(",")]
size = int(opt.get("size", 1024)); reach = float(opt.get("reach-mm", 6.0)); under = float(opt.get("neck-under-mm", -196.0)) * 0.001
skin = dict(filmFirst=opt["skin"], filmSecond=opt["hair"], secondNotBelow=under, colourFill=fill, colourFillFirst=True, nearestAlong=0.7)
hair = dict(filmKeep=opt["hair"], colourFill=hair_fill, colourFillFirst=True, nearestAlong=0.7)
if "own-first" in opt: skin["ownFirst"] = int(opt["own-first"])
passes = []
if "donnie_clay_hair" in names:
    passes = [("skin", "donnie_clay_face", None, size, skin), ("hair", "donnie_clay_hair", None, int(opt.get("hair-size", 1024)), hair)]
else:
    passes = [("skin", "donnie_clay_face", 0, size, skin), ("hair", "donnie_clay_face", 6, size, dict(hair, colourKeepOld=True))]
if opt.get("hair-pass", "1") == "0":                           # the hair brings its own pictures (the hair builder's piece): only the skin is drawn
    passes = passes[:1]
out = {}
for name, material, part, sz, more in passes:
    S = dict(bake_normal.DEFAULT)
    S.update(material=material, filmMaterial="donnie_clay_face", skinPart=part, size=sz, colour=True, reachMm=reach)
    S.update(more)
    out[name] = bake_normal.bake(opt["source"], opt["tier"], opt["tier"], S)
if "report" in opt:
    json.dump(out, open(opt["report"], "w"), indent=1)
print("BAKED " + json.dumps({k: v.get("colourPicture") for k, v in out.items()}))
