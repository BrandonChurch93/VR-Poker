"""line16_point.py <folder with vince-head.{film,rough}.glb>
Line 16 of the standing table (bar P2 of pair_before_shade.bars.txt: lip_shade.py as it stands gives the film file back), a READ BY COUNT:
which points of the placed file hold a colour that the tree's lip_shade.py would not give them. It writes NO file and makes nothing.
The rule is the tree's own: the lines of lip_shade.py's one() up to its COLOR_0 line are taken from the file itself and run in memory (kept,
line, f as that tool has them). A point of the skin behind the lips is SHADED IN THE FILE if its colour is one of the two 0.08 values
((13,4,4), (20,20,20)), UNSHADED if one of the two full values ((157,52,44), (255,255,255)); any other colour is counted as OTHER.
Printed, a tier: the counts; each point the rule shades that the file holds unshaded, and each the rule keeps that the file holds shaded
(number, colour, place at rest in mm, jawOpen's move in y in mm, why the rule keeps or shades it); and the 6 points of the skin behind
within keepLowerMiddleWithinM whose jawOpen move in y lies nearest goesWithTheJawUnderM. No line is cut."""
import sys, os, json
import numpy as np
sys.dont_write_bytecode = True
TOOL = "pipeline/heads/vince/tripo/lip_shade.py"; src = open(TOOL).read(); folder = sys.argv[1]; assert "references/approved" not in folder
head = src[src.index("import sys"):src.index("def one(")]; body = src[src.index("def one("):src.index('    o, ac = where(pr["attributes"]["COLOR_0"])')]
body += '    o, ac = where(pr["attributes"]["COLOR_0"]); col = np.frombuffer(bytes(raw), "u1", n * 4, o).reshape(-1, 4).copy(); return dict(locals())\n'
ns = {"__file__": os.path.abspath(TOOL), "__name__": "lip_shade_read"}; argv = sys.argv; sys.argv = [TOOL]; exec(head + body, ns); sys.argv = argv; C = ns["C"]
DARK = {(13, 4, 4), (20, 20, 20)}; FULL = {(157, 52, 44), (255, 255, 255)}
print("the rule's numbers (tripo.json fit.lipShade): %s" % json.dumps({k: v for k, v in C.items() if k != "note"}))
for t in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % t); L = ns["one"](p, None, t); sb, kept, line, f, col, P, J = L["sb"], L["kept"], L["line"], L["f"], L["col"], L["P"], L["J"]
    c3 = [tuple(int(v) for v in c[:3]) for c in col]; dark = np.array([c in DARK for c in c3]); full = np.array([c in FULL for c in c3]); shade = f != 1.0
    print("== %s, %s, %d B: skin behind the lips %d; the rule shades %d and keeps %d (kept at the lower middle or by the jaw %d; the line's own kept %d); the file holds shaded %d, unshaded %d, other colours %d" % (
        t, p, os.path.getsize(p), int(sb.sum()), int(shade.sum()), int((sb & ~shade).sum()), int(kept.sum()), int((line & sb & ~kept).sum()), int((sb & dark).sum()), int((sb & full).sum()), int((sb & ~dark & ~full).sum())))
    print("   %s: points outside the skin behind that hold one of the two 0.08 values: %d" % (t, int((~sb & dark).sum())))
    def say(i):
        why = []
        if kept[i]: why.append("kept: goes with the jaw and within the middle" if (J[i, 1] < C["goesWithTheJawUnderM"] and abs(P[i, 0]) < C["keepLowerMiddleWithinM"]) else "kept: by the tier's keepsWhatGoesWithTheJawUnderM")
        if line[i]: why.append("the line's own")
        if not why: why.append("neither kept nor the line's own: shaded by the rule")
        return "      point %d | colour in the file %s | at rest x %.3f y %.3f z %.3f mm | jawOpen's move in y %.4f mm (the rule's edge %.1f mm) | |x| %.3f mm (the rule's edge %.1f mm) | %s" % (
            i, c3[i], P[i, 0] * 1000, P[i, 1] * 1000, P[i, 2] * 1000, J[i, 1] * 1000, C["goesWithTheJawUnderM"] * 1000, abs(P[i, 0]) * 1000, C["keepLowerMiddleWithinM"] * 1000, "; ".join(why))
    for name, m in (("THE RULE SHADES, THE FILE HOLDS UNSHADED", sb & shade & full), ("THE RULE KEEPS, THE FILE HOLDS SHADED", sb & ~shade & dark), ("OF THE SKIN BEHIND, ANOTHER COLOUR", sb & ~dark & ~full)):
        ix = np.nonzero(m)[0]; print("   %s: %s: %d point(s)" % (t, name, len(ix)))
        for i in ix: print(say(int(i)))
    near = np.nonzero(sb & (np.abs(P[:, 0]) < C["keepLowerMiddleWithinM"]))[0]; near = near[np.argsort(np.abs(J[near, 1] - C["goesWithTheJawUnderM"]))][:6]
    print("   %s: the 6 points of the skin behind within the middle whose jawOpen move in y lies nearest the rule's edge:" % t)
    for i in near: print(say(int(i)))
