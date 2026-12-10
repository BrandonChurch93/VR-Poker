"""line_less_sum.py <placed rough head file> <record json of line_paint3.py> <line_box_look.py's print box.out> <scratch folder in /tmp or /dev/shm>
THE SUM of the lead's B5972 (5), for a FOURTH make on ROUGH ALONE: the third make's rough paint (168 points) LESS the 35 painted points that
Report 243 names (line_box_look.py's "rough Q": the painted corners of the triangles shown outside the mouth box at the laugh's peak, seat or close
view); 133 remain; nothing else changed. It MAKES NO HEAD and changes no head file; it writes summed pictures of the seat's rest still (png) and the
readers' records into the scratch folder named, deleted before any draw. Film is not read: its file would be 85a2bb58's own, byte for byte.
THE 35 are found again here by line_box_look.py's own rule and must be the points its print names, or this tool stops.
THE SUM, as line_wide_sum.py's (shade_sum.py's raster, 8 x 8 cells a px, the light and the stick not drawn): a px of a still is changed, each of
its three colours in linear light, by the ratio of its unlit colour with the new paint to its unlit colour with the paint the still was drawn
with; over the seat's mouth box x 606..680, y 350..396. At EACH of the two rests (the join's rest: the pose of step C; the bare rest) three pictures:
  A  the held still of the PLACED pair, changed from the placed paint to the 133 points;
  B  the DRAWN still of the THIRD MAKE, changed from the third make's paint to the 133 points (the 35's change alone);
  C  a CHECK of the sum, no gate: the held still of the placed pair changed to the third make's paint, to stand beside what was DRAWN of it.
Each picture is read by the tree's own readers lips_line_rest.py (R1, R2) and upper_lip_red_row.py (U1 to U4), film's side given the held still
of the placed pair at the same rest (film's file is the placed pair's; not changed, not judged here).
THE GATES (B5972 (5)), written here before their numbers:
  G1 by the raster, at the laugh's peak (the page's own pose, /tmp/vh/pw/laugh.rough.json), from the seat and in the close view: 0 px outside the
     mouth box (seat x 606..680, y 350..396; close x 380..815, y 375..655) that show a triangle with a painted corner, the 133 painted.
  G2 R1 on rough no less than 0.51 at the join's rest and no less than 0.484 at the bare rest.
  G3 R2 on rough no more than 20 at both rests.
I hold G2 and G3 PASSED only if picture A and picture B both pass at both rests; if they part, I say so and make nothing without the lead's word.
What I expect for U1 and U4 on rough at both rests is picture B's numbers, picture A's beside. The smile on rough is NOT summed: I hold no pose
of the page's for it (line_box_look.py could not read film's); it stays UNKNOWN until drawn. No line is cut."""
import sys, os, io, json, contextlib, subprocess
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
glb, recp, boxout, out = sys.argv[1:5]; assert "references/approved" not in glb and os.path.abspath(out).startswith(("/tmp/", "/dev/shm/")); os.makedirs(out, exist_ok=True); tier = "rough"
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
RIM = open("/tmp/vh/linepaint2/line_rim_look.py").read(); exec(RIM[RIM.index("def cells("):RIM.index("def unlit(")])
CAMS = {"seat": "0,1.25,0.898,-0.859,1.23,0,70", "close": "0,1.25,0.898,-0.827,1.26,0,13.3"}; MB = {"seat": (606, 350, 680, 396), "close": (380, 375, 815, 655)}; BOX = (606, 680, 350, 396)
RESTS = (("the join's rest", "join", "/tmp/vh/joinrest/L_C_rough/restb.rough.json", "/tmp/vh/joinrest/L_C_rough/vince_rough_seat_rest.png", "/tmp/vh/linepaint3/J_C_rough/vince_rough_seat_rest.png", "/tmp/vh/joinrest/L_C_film/vince_film_seat_rest.png", 0.51),
         ("the bare rest", "bare", "/tmp/vh/pw/restb.rough.json", "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png", "/tmp/vh/linepaint3/B_rough/vince_rough_seat_rest.png", "/tmp/vh/lower4/drawB/vince_film_seat_rest.png", 0.484))
FACTOR = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["fit"]["lipShade"]["factor"]; rec = json.load(open(recp))[tier]


def raster(pose, cam):
    ns = {}; old = sys.argv; sys.argv = ["x", glb, pose, "t", "0,0,1279,719", "cam=" + cam]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns


def outside(ns, pm, view):
    """The px that show a triangle of the head's draw with a painted corner: outside the mouth box (count, and those triangles' painted corners), and
    the least distance in px from such a px inside the box to the box's four sides."""
    S = ns["S"]; T0 = ns["T0"]; tid = ns["tid"]; ok = (tid >= 0) & (tid < len(T0)); hit = np.zeros(tid.shape, bool); hit[ok] = pm[T0[tid[ok]]].any(1)
    ry, cx = np.nonzero(hit); py = (ry + ns["y0b"]) // S; px = (cx + ns["x0b"]) // S; x0, y0, x1, y1 = MB[view]; o = (px < x0) | (px > x1) | (py < y0) | (py > y1)
    tr = T0[np.unique(tid[ry[o], cx[o]])] if o.any() else np.zeros((0, 3), int); q = set(int(v) for v in np.unique(tr) if pm[v])
    return len(set(zip(py[o].tolist(), px[o].tolist()))), q, (int(px.min()) - x0, x1 - int(px.max()), int(py.min()) - y0, y1 - int(py.max()))


n = None; p3 = None; Q = set(); L = {}
for view in ("seat", "close"):
    ns = raster("/tmp/vh/pw/laugh.rough.json", CAMS[view])
    if p3 is None: n = ns["nHead"]; p3 = np.zeros(n, bool); p3[np.array(rec["painted"], int)] = True
    c, q, _ = outside(ns, p3, view); Q |= q; L[view] = ns; print("the laugh's peak, %s, the third make's 168 painted: px outside the mouth box that show a triangle with a painted corner %d; their painted corners %d points" % (view, c, len(q)))
named = None
for l in open(boxout):
    if l.startswith("rough Q by number:"): named = sorted(int(v) for v in l.split(":")[1].split())
qs = sorted(Q); print("THE 35: found here %d points; line_box_look.py's print names %d; the same points: %s" % (len(qs), len(named), "YES" if qs == named else "NO")); assert qs == named, "the points are not the print's"
p4 = p3.copy(); p4[np.array(qs, int)] = False; r17 = set(rec["rules1to7"]); ring = set(rec["ring"]); keep = np.nonzero(p4)[0]; P0 = L["seat"]["h"]["P"]; line = L["seat"]["line"]; pid = L["seat"]["pid"]
print("THE 133: painted points left %d on %d places (of rules 1 to 7: %d of 75; of the ring: %d of 93; the line's own %d of 53); they stand at rest in the file x %.1f .. %.1f mm, y %.1f .. %.1f mm; the 35 taken out: of rules 1 to 7 %d, of the ring %d, the line's own %d" % (
    len(keep), len(set(pid[keep].tolist())), len(set(keep.tolist()) & r17), len(set(keep.tolist()) & ring), int(line[keep].sum()), P0[keep, 0].min() * 1000, P0[keep, 0].max() * 1000, P0[keep, 1].min() * 1000, P0[keep, 1].max() * 1000, len(Q & r17), len(Q & ring), int(line[np.array(qs, int)].sum())))
G1 = True
for view in ("seat", "close"):
    c, q, mar = outside(L[view], p4, view); G1 = G1 and c == 0
    print("G1 the laugh's peak, %s, the 133 painted: px outside the mouth box that show a triangle with a painted corner: %d %s; the nearest such px inside the box stands from its left side %d px, right %d, top %d, bottom %d" % (view, c, "passes" if c == 0 else "DOES NOT PASS", mar[0], mar[1], mar[2], mar[3]))
del L
x0, x1, y0, y1 = BOX; res = {}


def read(p, name, film):
    r = {}
    for tool, key in (("/tmp/vh/lipline/lips_line_rest.py", "L"), ("/tmp/vh/ulrow/upper_lip_red_row.py", "U")):
        j = os.path.join(out, "%s.%s.json" % (name, key)); subprocess.run([sys.executable, "-B", tool, film, p, j, "sum_" + name, "0"], capture_output=True, text=True); r[key] = json.load(open(j))["rows"][tier]
    Lr, Uu = r["L"], r["U"]
    return ("the line's row y %d | R1 %.3f %s | free of the stick %.3f | the line's luma %.1f, the lips beside %.1f | R2 %.1f at x %d %s | the row over x 637..647: %s || U1 %d with none %s | U2 %.1f %s | U3 %d with none, middle %.1f %s | U4 middle %.1f, greatest %d %s" % (
        Lr["theLinesRowY"], Lr["R1_shareOverThe11MiddleColumns"], Lr["R1"], Lr["shareOverTheColumnsFreeOfTheStick_noBar"], Lr["theLinesLuma11Middle"], Lr["theLipsBeside11Middle"], Lr["R2_greatestOverTheMiddleValueOnTheLinesRow"], Lr["R2_atPx"][0], Lr["R2"],
        " ".join(str(v) for v in Lr["theLinesRow11Middle"]), Uu["U1_columnsWithNoUpperLipOfThe28"], Uu["U1"], Uu["U2_upperLipsMiddlePxHighOverThe28"], Uu["U2"], Uu["U3_columnsWithNoUpperLipOfThe11Middle"], Uu["U3_middlePxHighOverThe11Middle"], Uu["U3"],
        Uu["U4_lowerLipsMiddlePxHighOverThe28"], Uu["U4_lowerLipsGreatestOverThe28"], Uu["U4"])), Lr, Uu


for words, key, pose, held, drawn, film, r1bar in RESTS:
    ns = raster(pose, CAMS["seat"]); S = ns["S"]; Craw = np.asarray(ns["Craw"]).astype(int); UV = ns["UV"]; img = ns["img"]; lin = ns["lin"]; enc = ns["enc"]
    cP = Craw / 255.0; c3 = cP.copy(); c3[p3] = np.round(Craw[p3] * FACTOR) / 255.0; c4 = cP.copy(); c4[p4] = np.round(Craw[p4] * FACTOR) / 255.0; U = {}
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            ry, cx, tr, B = cells(ns, y * S, y * S + S, x * S, x * S + S)
            if not len(tr): continue
            B = B / B.sum(1)[:, None]; uv = (UV[tr] * B[:, :, None]).sum(1); tx = lin(img[np.clip((uv[:, 1] * img.shape[0]).astype(int), 0, img.shape[0] - 1), np.clip((uv[:, 0] * img.shape[1]).astype(int), 0, img.shape[1] - 1)])
            U[(x, y)] = [(tx * (c[tr] * B[:, :, None]).sum(1)).mean(0) for c in (cP, c3, c4)]
    def picture(base, i0, i1, name):
        A = np.asarray(Image.open(base).convert("RGB")).astype(float); ch = 0
        for (x, y), u in U.items():
            a, b = u[i0], u[i1]
            if np.allclose(a, b): continue
            ok = a > 1e-9; v = A[y, x].copy(); v[ok] = np.clip(np.round(enc(lin(A[y, x][ok]) * (b[ok] / a[ok]))), 0, 255); ch += int((v != A[y, x]).any()); A[y, x] = v
        p = os.path.join(out, name + ".png"); Image.fromarray(A.astype(np.uint8)).save(p); return p, ch
    print("BY THE TREE'S READERS, rough, %s from the seat (the pose %s; film's side: %s):" % (words, pose, film))
    print("   the held still of the PLACED pair, as drawn: %s" % read(held, key + "_placed", film)[0])
    print("   the THIRD MAKE, as DRAWN: %s" % read(drawn, key + "_third", film)[0])
    p, ch = picture(held, 0, 1, key + "_C"); print("   C, the CHECK: the placed still summed to the third make's paint (%d px changed): %s" % (ch, read(p, key + "_C", film)[0]))
    for nm, base, i0, w2 in (("A", held, 0, "the placed still summed to the 133 points"), ("B", drawn, 1, "the third make's drawn still summed to the 133 points")):
        p, ch = picture(base, i0, 2, key + "_" + nm); s, Lr, Uu = read(p, key + "_" + nm, film); res[(key, nm)] = (Lr, Uu, r1bar); print("   %s, %s (%d px changed): %s" % (nm, w2, ch, s))
    del ns
ok = {k: (v[0]["R1_shareOverThe11MiddleColumns"] >= v[2], v[0]["R2_greatestOverTheMiddleValueOnTheLinesRow"] <= 20) for k, v in res.items()}
for key, words, bar in (("join", "the join's rest", 0.51), ("bare", "the bare rest", 0.484)):
    a, b = res[(key, "A")], res[(key, "B")]
    print("G2, G3 at %s: rough R1 no less than %s: A %.3f %s, B %.3f %s; rough R2 no more than 20: A %.1f %s, B %.1f %s" % (words, bar, a[0]["R1_shareOverThe11MiddleColumns"], "passes" if ok[(key, "A")][0] else "DOES NOT PASS", b[0]["R1_shareOverThe11MiddleColumns"], "passes" if ok[(key, "B")][0] else "DOES NOT PASS",
        a[0]["R2_greatestOverTheMiddleValueOnTheLinesRow"], "passes" if ok[(key, "A")][1] else "DOES NOT PASS", b[0]["R2_greatestOverTheMiddleValueOnTheLinesRow"], "passes" if ok[(key, "B")][1] else "DOES NOT PASS"))
    print("   EXPECTED on rough at %s (picture B, picture A's in brackets): U1 %d with none (%d); U4 middle %.1f, greatest %d (%.1f, %d); U2 %.1f (%.1f); U3 %d with none, middle %.1f (%d, %.1f)" % (words, b[1]["U1_columnsWithNoUpperLipOfThe28"], a[1]["U1_columnsWithNoUpperLipOfThe28"],
        b[1]["U4_lowerLipsMiddlePxHighOverThe28"], b[1]["U4_lowerLipsGreatestOverThe28"], a[1]["U4_lowerLipsMiddlePxHighOverThe28"], a[1]["U4_lowerLipsGreatestOverThe28"], b[1]["U2_upperLipsMiddlePxHighOverThe28"], a[1]["U2_upperLipsMiddlePxHighOverThe28"],
        b[1]["U3_columnsWithNoUpperLipOfThe11Middle"], b[1]["U3_middlePxHighOverThe11Middle"], a[1]["U3_columnsWithNoUpperLipOfThe11Middle"], a[1]["U3_middlePxHighOverThe11Middle"]))
byA = all(all(v) for k, v in ok.items() if k[1] == "A"); byB = all(all(v) for k, v in ok.items() if k[1] == "B")
print("THE GATES (B5972 (5)): G1 %s. G2 and G3 by picture A %s, by picture B %s. ALL: %s" % ("PASSED" if G1 else "NOT PASSED", "pass" if byA else "DO NOT PASS", "pass" if byB else "DO NOT PASS", "PASSED" if G1 and byA and byB else ("THE TWO PICTURES PART" if G1 and (byA != byB) else "NOT PASSED")))
json.dump({"taken": qs, "left": [int(v) for v in keep]}, open(os.path.join(out, "less.json"), "w"))
