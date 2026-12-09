# applies the brow's hatch: its own picture (maps.py), its own uv (finish_head.py), its own material on the film head (export_head.py)
import json
R='/home/user/workspace/VR-Poker/pipeline/heads/vince/'
# ---- sculpt.json
p=R+'sculpt.json'; s=open(p).read()
a='    "hair": {"size": 256, "seed": 3,'
assert s.count(a)==1
s=s.replace(a,'    "brow": {"size": 128, "seed": 5, "strands": 8, "pitchMm": 2.3, "deepMm": 0.45, "round": 0.8, "lean": 0.6, "strength": 1.0, "note": "the brow\'s combed strands as a picture of its own (brow_normal.png): rounded strands side by side, pitchMm apart along the brow, each a little different in width and height; the picture tiles along the brow and its lines lean outward as they climb (lean: mm outward for a mm up), as F2\'s do. On the film head only (the rough head is one draw with the skin, and its brow lies on the flat place of the skin\'s pictures)"},\n'+a)
a='    "hairsDepthM": 0.0011,'; assert a in s; s=s.replace(a,'    "hairsDepthM": 0.0,')
a=" hairsPitchM: combed grooves across the crown."; assert a in s
s=s.replace(a," hairsDepthM is 0: the grooves in the points were 4.8 mm apart on stations 2 mm apart, too few points to carry them; the strands are the picture maps.brow now.")
open(p,'w').write(s); json.load(open(p))
# ---- maps.py
p=R+'maps.py'; s=open(p).read()
a='    return {"skin": {"size": n, "lines": len(lines), "strokes": st["count"], "lipsInsidePixels": int(ins.sum())}, "hair": {"size": [nu, 8], "linesATile": k_lines}}\n'
assert a in s
s=s.replace(a,'''    # the brow: rounded strands side by side, the same all along a strand; the picture tiles along the brow
    Bm = M["brow"]
    nb = Bm["size"]
    rngb = np.random.default_rng(Bm["seed"])
    wb = 1.0 + rngb.uniform(-0.22, 0.22, Bm["strands"])
    eb = np.r_[0.0, np.cumsum(wb) / wb.sum()]
    ub = (np.arange(nb) + 0.5) / nb
    hb = np.zeros(nb)
    for e0, e1, a in zip(eb[:-1], eb[1:], rngb.uniform(0.6, 1.0, Bm["strands"])):
        inside = (ub >= e0) & (ub < e1)
        hb[inside] = a * Bm["deepMm"] * np.sin(np.pi * (ub[inside] - e0) / (e1 - e0)) ** Bm["round"]
    gb = np.gradient(np.r_[hb[-1], hb, hb[0]])[1:-1] / (Bm["strands"] * Bm["pitchMm"] / nb)   # mm per mm
    nbm = np.stack([-gb * Bm["strength"], np.zeros(nb), np.ones(nb)], axis=-1)
    nbm /= np.linalg.norm(nbm, axis=-1, keepdims=True)
    Image.fromarray(np.repeat(np.clip((nbm * 0.5 + 0.5) * 255 + 0.5, 0, 255).astype(np.uint8)[None], 8, axis=0)).save(f"{out}/brow_normal.png")
    return {"skin": {"size": n, "lines": len(lines), "strokes": st["count"], "lipsInsidePixels": int(ins.sum())}, "hair": {"size": [nu, 8], "linesATile": k_lines},
            "brow": {"size": [nb, 8], "strands": Bm["strands"], "steepestMmPerMm": round(float(np.abs(gb).max()), 3)}}
''')
a="  hair_normal.jpg   fine comb lines inside each strand; tiles across the strands\n"; assert a in s
s=s.replace(a,a+"  brow_normal.png   the brow's combed strands; tiles along the brow (the film head only)\n")
open(p,'w').write(s)
# ---- finish_head.py
p=R+'finish_head.py'; s=open(p).read()
a='    pic, hh, under = [], [], []\n'; assert s.count(a)==1; s=s.replace(a,'    pic, hh, under, buv = [], [], [], []\n    tile_b = SC["maps"]["brow"]["strands"] * SC["maps"]["brow"]["pitchMm"]\n')
a='        pic.extend(np.c_[st[0, 0] + sg * al[i] + np.zeros(na), zs]); hh.extend(np.where(skirt, 0.0, h)); under.extend(skirt)\n'
assert s.count(a)==1
s=s.replace(a,a+'''        # where the point lies on the brow's own picture (maps.py brow_normal.png): u along the brow, leaning outward as it climbs
        buv.extend(np.c_[(al[i] - SC["maps"]["brow"]["lean"] * (zs - (lo[i] + hi[i]) / 2)) / tile_b + (0.37 if side == "left" else 0.0), (zs - lo[i]) / tile_b])
''')
a='    add_part(Pb, fs, "brow", COL["brow"], (bsel[ti], bw))\n'; assert s.count(a)==1
s=s.replace(a,'    add_part(Pb, fs, "brow", COL["brow"], (bsel[ti], bw), uv=np.array(buv))\n')
open(p,'w').write(s)
# ---- export_head.py
p=R+'export_head.py'; s=open(p).read()
a='''    hairy = H["part"] == "hair"
    uv, colour = H["uv"].copy(), H["colour"].copy()
    if one_draw:
        mg = margin()
        uv[hairy] = mg["uv"]
'''
assert a in s
s=s.replace(a,'''    hairy = H["part"] == "hair"
    browy = H["part"] == "brow"
    uv, colour = H["uv"].copy(), H["colour"].copy()
    if one_draw:
        mg = margin()
        uv[hairy] = mg["uv"]
        uv[browy] = 0.004                        # the flat, plain place of the skin's pictures: the rough head's brow has no strands
''')
a='''                                                           clay("clay_hair", GEO["colours"]["hair"], vertex_colour=True, rough=HAIR_ROUGH, normal="hair_normal.png")],
                          [1 if hairy[p[0]] else 0 for p in H["polys"]])
'''
assert a in s
s=s.replace(a,'''                                                           clay("clay_hair", GEO["colours"]["hair"], vertex_colour=True, rough=HAIR_ROUGH, normal="hair_normal.png"),
                                                           clay("clay_brow", GEO["colours"]["brow"], vertex_colour=True, normal="brow_normal.png")],
                          [1 if hairy[p[0]] else 2 if browy[p[0]] else 0 for p in H["polys"]])
        # the brow's own material has no colour picture, so its points drop the headroom the skin's colour picture carries
        colour[browy] /= json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sculpt.json")))["maps"]["colour"].get("headroom", 1.0)
''')
open(p,'w').write(s)
print('patched')
