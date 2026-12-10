"""line_wide_sum.py <placed rough head file> <record json of line_paint2.py> <scratch folder in /tmp or /dev/shm>
THE SUM of the lead's B5968 (3a): on ROUGH ALONE a band ONE RING WIDER than the second make's. It MAKES NO HEAD and changes no head file; it
writes three summed pictures of the seat's still (png) and the readers' records into the scratch folder named, which is deleted after the mail.
THE WIDER BAND, written before any of its numbers was read: the second make's 75 painted points and, added, every point of the head's skin whose
place (a seam's copies as one, shade_sum.py's pid) is joined by a side of a triangle of the skin to a place the second make painted, with all the
copies of that place; a point that is dark already (its three colours 20 or under) is left. Each added point takes lip_shade.py's factor whole,
as the second make's points did ("feathered as the standing paint is": whole or not at all; the triangle between a painted and an unpainted
point carries the fall). Nothing else differs from the second make. Film is not read: its file would be the second make's byte for byte.
THE SUM, as line_meet_look.py's (shade_sum.py's raster, 8 x 8 cells a px, the light and the stick not drawn): a px of a still is changed, each
of its three colours in linear light, by the ratio of its unlit colour with the new paint to its unlit colour with the paint the still was
drawn with; over the seat's mouth box x 606..680, y 350..396. Three pictures:
  A  the held still of the PLACED pair at the join's rest, changed from the placed paint to the wider band (the sum as the lead's gate knew it);
  B  the DRAWN still of the SECOND MAKE at the join's rest, changed from the second make's paint to the wider band (the ring's change alone);
  C  a CHECK of the sum, no gate: the held still of the placed pair changed to the second make's paint, to stand beside what was DRAWN of it.
Each picture is read by the tree's own readers lips_line_rest.py (R1, R2) and upper_lip_red_row.py (U1 to U4), film's side given the second
make's drawn film still (not changed, not judged here).
THE GATE (the lead's B5968 (3a)), written here before its numbers: rough R2 at the join's rest no more than 13.0 and rough R1 no less than 0.51,
by the sum. I hold it PASSED only if picture A and picture B both pass; if they part, I say so and make nothing without the lead's word.
What I expect for U1 and U4 on rough is picture B's numbers, picture A's beside. No line is cut."""
import sys, os, io, json, contextlib, subprocess
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
glb, recp, out = sys.argv[1:4]; assert "references/approved" not in glb and os.path.abspath(out).startswith(("/tmp/", "/dev/shm/")); os.makedirs(out, exist_ok=True); tier = "rough"
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
RIM = open("/tmp/vh/linepaint2/line_rim_look.py").read(); exec(RIM[RIM.index("def cells("):RIM.index("def unlit(")])
CAM = "0,1.25,0.898,-0.859,1.23,0,70"; POSE = "/tmp/vh/joinrest/L_C_%s/restb.%s.json" % (tier, tier); HELD = "/tmp/vh/joinrest/L_C_%s/vince_%s_seat_rest.png" % (tier, tier)
DRAWN = "/tmp/vh/linepaint2/J_C_%s/vince_%s_seat_rest.png" % (tier, tier); FILM = "/tmp/vh/linepaint2/J_C_film/vince_film_seat_rest.png"; BOX = (606, 680, 350, 396)
FACTOR = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["fit"]["lipShade"]["factor"]
ns = {}; old = sys.argv; sys.argv = ["x", glb, POSE, "t", "0,0,1279,719", "cam=" + CAM]
with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
sys.argv = old
S = ns["S"]; T0 = ns["T0"]; part = ns["part"]; num = ns["num"]; pid = ns["pid"]; Craw = np.asarray(ns["Craw"]).astype(int); cls = ns["cls"]; CN = ns["CN"]; UV = ns["UV"]; img = ns["img"]; lin = ns["lin"]; enc = ns["enc"]; P0 = ns["h"]["P"]
skin = part == num["skin"]; rec = json.load(open(recp))[tier]; p2 = np.zeros(len(part), bool); p2[np.array(rec["painted"], int)] = True; assert skin[p2].all() and (pid[p2] >= 0).all()
tri = T0[skin[T0].all(1)]; pl = pid[tri]; npl = int(pid.max()) + 1; pp = np.zeros(npl, bool); pp[pid[p2]] = True; hit = pp[pl].any(1); ringp = np.zeros(npl, bool); ringp[pl[hit].ravel()] = True; ringp &= ~pp
dark = (Craw <= 20).all(1); ring = skin & (pid >= 0) & ringp[np.clip(pid, 0, None)] & ~dark; left = skin & (pid >= 0) & ringp[np.clip(pid, 0, None)] & dark; wide = p2 | ring
print("%s, the pose %s; factor %s; the second make's painted points %d on %d places" % (glb, POSE, FACTOR, int(p2.sum()), int(pp.sum())))
print("THE RING: places joined by a triangle's side to a painted place %d; their points %d, of them dark already and left %d; POINTS ADDED %d; the wider band in all %d points on %d places" % (
    int(ringp.sum()), int((ring | left).sum()), int(left.sum()), int(ring.sum()), int(wide.sum()), len(set(pid[wide].tolist()))))
print("the added points by lip_shade.py's kinds: %s; their colours in the placed file: %s; they stand in the file at rest x %.1f .. %.1f mm, y %.1f .. %.1f mm (the second make's: x %.1f .. %.1f, y %.1f .. %.1f)" % (
    "; ".join("%s %d" % (CN[k], int((cls[ring] == k).sum())) for k in range(6)), "; ".join("%s %d" % (c, n) for c, n in sorted({tuple(int(v) for v in c): int((Craw[ring] == c).all(1).sum()) for c in Craw[ring]}.items())),
    P0[ring, 0].min() * 1000, P0[ring, 0].max() * 1000, P0[ring, 1].min() * 1000, P0[ring, 1].max() * 1000, P0[p2, 0].min() * 1000, P0[p2, 0].max() * 1000, P0[p2, 1].min() * 1000, P0[p2, 1].max() * 1000))
print("the added points by number: %s" % " ".join(str(int(v)) for v in np.nonzero(ring)[0]))
cP = Craw / 255.0; c2 = cP.copy(); c2[p2] = np.round(Craw[p2] * FACTOR) / 255.0; cW = c2.copy(); cW[ring] = np.round(Craw[ring] * FACTOR) / 255.0
x0, x1, y0, y1 = BOX; U = {}
for y in range(y0, y1 + 1):
    for x in range(x0, x1 + 1):
        ry, cx, tr, B = cells(ns, y * S, y * S + S, x * S, x * S + S)
        if not len(tr): continue
        B = B / B.sum(1)[:, None]; uv = (UV[tr] * B[:, :, None]).sum(1); tx = lin(img[np.clip((uv[:, 1] * img.shape[0]).astype(int), 0, img.shape[0] - 1), np.clip((uv[:, 0] * img.shape[1]).astype(int), 0, img.shape[1] - 1)])
        U[(x, y)] = [(tx * (c[tr] * B[:, :, None]).sum(1)).mean(0) for c in (cP, c2, cW)]
def picture(base, i0, i1, name):
    A = np.asarray(Image.open(base).convert("RGB")).astype(float); ch = 0
    for (x, y), u in U.items():
        a, b = u[i0], u[i1]
        if np.allclose(a, b): continue
        ok = a > 1e-9; v = A[y, x].copy(); v[ok] = np.clip(np.round(enc(lin(A[y, x][ok]) * (b[ok] / a[ok]))), 0, 255); ch += int((v != A[y, x]).any()); A[y, x] = v
    p = os.path.join(out, name + ".png"); Image.fromarray(A.astype(np.uint8)).save(p); return p, ch
def read(p, name):
    r = {}
    for tool, key in (("/tmp/vh/lipline/lips_line_rest.py", "L"), ("/tmp/vh/ulrow/upper_lip_red_row.py", "U")):
        j = os.path.join(out, "%s.%s.json" % (name, key)); q = subprocess.run([sys.executable, "-B", tool, FILM, p, j, "sum_" + name, "0"], capture_output=True, text=True)
        r[key] = json.load(open(j))["rows"][tier]; r[key + "exit"] = q.returncode
    L, Uu = r["L"], r["U"]
    return ("the line's row y %d | R1 %.3f %s | free of the stick %.3f | the line's luma %.1f, the lips beside %.1f | R2 %.1f at x %d %s | the row over x 637..647: %s || U1 %d with none %s | U2 %.1f %s | U3 %d with none, middle %.1f %s | U4 middle %.1f, greatest %d %s" % (
        L["theLinesRowY"], L["R1_shareOverThe11MiddleColumns"], L["R1"], L["shareOverTheColumnsFreeOfTheStick_noBar"], L["theLinesLuma11Middle"], L["theLipsBeside11Middle"], L["R2_greatestOverTheMiddleValueOnTheLinesRow"], L["R2_atPx"][0], L["R2"],
        " ".join(str(v) for v in L["theLinesRow11Middle"]), Uu["U1_columnsWithNoUpperLipOfThe28"], Uu["U1"], Uu["U2_upperLipsMiddlePxHighOverThe28"], Uu["U2"], Uu["U3_columnsWithNoUpperLipOfThe11Middle"], Uu["U3_middlePxHighOverThe11Middle"], Uu["U3"],
        Uu["U4_lowerLipsMiddlePxHighOverThe28"], Uu["U4_lowerLipsGreatestOverThe28"], Uu["U4"])), L
print("BY THE TREE'S READERS, rough, the join's rest from the seat:")
print("   the held still of the PLACED pair, as drawn: %s" % read(HELD, "placed")[0])
print("   the SECOND MAKE, as DRAWN: %s" % read(DRAWN, "second")[0])
p, ch = picture(HELD, 0, 1, "C"); print("   C, the CHECK: the placed still summed to the second make's paint (%d px changed): %s" % (ch, read(p, "C")[0]))
res = {}
for nm, base, i0, words in (("A", HELD, 0, "the placed still summed to the WIDER BAND"), ("B", DRAWN, 1, "the second make's drawn still summed to the WIDER BAND")):
    p, ch = picture(base, i0, 2, nm); s, L = read(p, nm); res[nm] = L; print("   %s, %s (%d px changed): %s" % (nm, words, ch, s))
ok = {nm: (L["R2_greatestOverTheMiddleValueOnTheLinesRow"] <= 13.0, L["R1_shareOverThe11MiddleColumns"] >= 0.51) for nm, L in res.items()}
print("THE GATE (B5968 (3a)): rough R2 no more than 13.0: A %.1f %s, B %.1f %s; rough R1 no less than 0.51: A %.3f %s, B %.3f %s. BY BOTH PICTURES: %s" % (
    res["A"]["R2_greatestOverTheMiddleValueOnTheLinesRow"], "passes" if ok["A"][0] else "DOES NOT PASS", res["B"]["R2_greatestOverTheMiddleValueOnTheLinesRow"], "passes" if ok["B"][0] else "DOES NOT PASS",
    res["A"]["R1_shareOverThe11MiddleColumns"], "passes" if ok["A"][1] else "DOES NOT PASS", res["B"]["R1_shareOverThe11MiddleColumns"], "passes" if ok["B"][1] else "DOES NOT PASS",
    "PASSED" if all(all(v) for v in ok.values()) else ("NOT PASSED" if not any(all(v) for v in ok.values()) else "THE TWO PICTURES PART")))
json.dump({"added": [int(v) for v in np.nonzero(ring)[0]], "wide": [int(v) for v in np.nonzero(wide)[0]]}, open(os.path.join(out, "wide.json"), "w"))
