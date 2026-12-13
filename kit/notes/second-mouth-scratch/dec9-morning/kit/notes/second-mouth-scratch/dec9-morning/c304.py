# c304.py <print limit> <label> <kept json A> <kept json B> [<kept json C>]
# B7475 (4) (a), (b): by file alone, zero starts. Reads ONLY kept prints of my own page tool (<label>.second.json files
# written by c229.gen.mjs in earlier starts). It opens no head file, no file of the game's tree, no picture, starts nothing.
#  (a) the loop points (numbers) that stand in A's read and not in B's, and the other way; for each its px and whether
#      it lies in A's left box and in B's left box (px rounded as the tool rounds the box's centre).
#  (b) the marks of the 60 px of A's left box and of B's left box, from each read's own patch (k = mark per px,
#      L = Lum times 10), beside the read's own counts (by, darkBy). It moves no box and counts no patch at another place.
# The whole print goes to /tmp/l99/c304py.<label>.full.txt; the first <limit> lines are shown with the count left out.
import json, math, os, sys

NAMES = ["none of his head's draws", "hollow", "gums", "lower teeth", "tongue", "another draw of his head", "upper teeth", "skin"]
DARK = 400  # Lum 40 times 10; checked below against each read's own darkBy

def rnd(v):
    return int(math.floor(v + 0.5))

def inbox(p, box):
    x, y = rnd(p[1]), rnd(p[2])
    return box[0] <= x <= box[2] and box[1] <= y <= box[3]

def main():
    if len(sys.argv) not in (5, 6):
        print("usage: c304.py <limit> <label> <json A> <json B> [<json C>]"); return 2
    limit, label = int(sys.argv[1]), sys.argv[2]
    full = "/tmp/l99/c304py.%s.full.txt" % label
    if os.path.exists(full):
        print("label %s is used (%s stands); nothing read" % (label, full)); return 3
    out = []
    w = out.append
    reads = []
    for tag, path in zip("ABC", sys.argv[3:]):
        d = json.load(open(path))
        h = d["hold"]
        reads.append((tag, path, d, h))
    w("c304.py, label %s: kept prints only, zero starts. Mark names as my page tool's line 15 has them: %s" % (label, "; ".join("%d %s" % (i, n) for i, n in enumerate(NAMES))))
    w("   how a head row gets its mark, by the tool's lines 168 to 172 (READ, not run): _PART 0 -> 7 skin; _PART 5 -> 1 hollow; _PART 4 -> 2 gums; _PART 3 -> 4 tongue; _PART 1 -> 6 (shared with the upper teeth's draw); any other _PART -> 3 (shared with the lower teeth's draw)")
    info = {}
    for tag, path, d, h in reads:
        loop = h["c218"]["loop"]
        pits = {("right" if "right" in p["side"] else "left"): p for p in h["pits"]}
        lo = min(loop, key=lambda p: p[3]); hi = max(loop, key=lambda p: p[3])
        info[tag] = (loop, pits)
        w("%s = %s" % (tag, path))
        w("   head handed in: %s; loopPoints %d; points in the list %d; read in %d ms" % (d.get("file"), h["loopPoints"], len(loop), d.get("ms", -1)))
        for side in ("right", "left"):
            p = pits[side]
            w("   %s: point %d at px %s, box x %d to %d, y %d to %d; by mark %s; dark by mark %s; dark px of the piece %d" % (side, p["point"], p["at"], p["box"][0], p["box"][2], p["box"][1], p["box"][3], p["by"], p["darkBy"], p["darkPiece"]))
        w("   the list's point of least x at rest: %d (x %.5f); of greatest x: %d (x %.5f); the left box's point is the least: %s; the right box's the greatest: %s" % (lo[0], lo[3], hi[0], hi[3], "YES" if lo[0] == pits["left"]["point"] else "NO", "YES" if hi[0] == pits["right"]["point"] else "NO"))
    la, pa = info["A"]; lb, pb = info["B"]
    def only(tx, lx, px_, ty, ly, py_):
        sy = set(p[0] for p in ly)
        o = [p for p in lx if p[0] not in sy]
        w("(a) LOOP POINTS in %s's read and not in %s's: %d" % (tx, ty, len(o)))
        cx, cy = px_["left"]["at"]
        nin = 0
        for p in o:
            ia, ib = inbox(p, px_["left"]["box"]), inbox(p, py_["left"]["box"])
            nin += 1 if ia else 0
            w("   point %d: px %.2f, %.2f; at rest x %.5f, y %.5f; in %s's left box %s; in %s's left box %s; in %s's right box %s; %.1f px from %s's left corner point" % (p[0], p[1], p[2], p[3], p[4], tx, "YES" if ia else "NO", ty, "YES" if ib else "NO", tx, "YES" if inbox(p, px_["right"]["box"]) else "NO", math.hypot(p[1] - cx, p[2] - cy), tx))
        w("   of these %d, in %s's own left box: %d" % (len(o), tx, nin))
        return set(p[0] for p in o)
    oa = only("A", la, pa, "B", lb, pb)
    only("B", lb, pb, "A", la, pa)
    da = dict((p[0], p) for p in la)
    sh = [(p, da[p[0]]) for p in lb if p[0] in da]
    if sh:
        mv = [math.hypot(q[1] - p[1], q[2] - p[2]) for p, q in sh]
        mr = [math.hypot(q[3] - p[3], q[4] - p[4]) * 1000 for p, q in sh]
        w("   the %d numbers in both: px apart, least %.2f, greatest %.2f; at rest (x, y alone) apart, least %.3f mm, greatest %.3f mm; numbers whose rest differs by over 0.01 mm: %d" % (len(sh), min(mv), max(mv), min(mr), max(mr), sum(1 for v in mr if v > 0.01)))
    if "C" in info:
        lc, pc = info["C"]
        sc = set(p[0] for p in lc)
        oc = set(p[0] for p in la if p[0] not in sc)
        w("   A beside C: in A and not in C %d; the same numbers as against B: %s; in C and not in A %d; C's numbers the same as B's: %s" % (len(oc), "YES" if oc == oa else "NO", sum(1 for p in lc if p[0] not in da), "YES" if sc == set(p[0] for p in lb) else "NO"))
    for tag in sorted(info):
        loop, pits = info[tag]
        inn = [p for p in loop if inbox(p, pits["left"]["box"])]
        w("   all loop points of %s that lie in %s's own left box: %d: %s" % (tag, tag, len(inn), ", ".join("%d (%.1f, %.1f)" % (p[0], p[1], p[2]) for p in inn)))
    w("(b) THE MARKS of the left box's 60 px, each read's own patch; a letter D under a px says Lum under 40:")
    for tag, path, d, h in reads:
        pits = info[tag][1]
        box = pits["left"]["box"]
        pt = [p for p in h["c218"]["patches"] if p["n"] == 1]
        if len(pt) != 1:
            w("   %s: the left patch NOT READ (patches with n 1: %d)" % (tag, len(pt))); continue
        pt = pt[0]
        W, H = pt["X1"] - pt["X0"] + 1, pt["Y1"] - pt["Y0"] + 1
        if len(pt["k"]) != W * H or len(pt["L"]) != W * H or box[0] < pt["X0"] or box[2] > pt["X1"] or box[1] < pt["Y0"] or box[3] > pt["Y1"]:
            w("   %s: the left patch NOT READ (its size %d by %d against %d marks, %d Lum)" % (tag, W, H, len(pt["k"]), len(pt["L"]))); continue
        by, dby = [0] * 8, [0] * 8
        w("   %s, box x %d to %d, y %d to %d (patch x %d to %d, y %d to %d):" % (tag, box[0], box[2], box[1], box[3], pt["X0"], pt["X1"], pt["Y0"], pt["Y1"]))
        for y in range(box[1], box[3] + 1):
            ks, ds, ls = "", "", []
            for x in range(box[0], box[2] + 1):
                i = (y - pt["Y0"]) * W + (x - pt["X0"])
                k, L = int(pt["k"][i]), pt["L"][i]
                by[k] += 1
                dk = L < DARK
                if dk:
                    dby[k] += 1
                ks += str(k); ds += "D" if dk else "."; ls.append("%d" % rnd(L / 10.0))
            w("      y %d: marks %s  dark %s  Lum %s" % (y, ks, ds, " ".join(ls)))
        w("      counted from the patch: by mark %s; dark by mark %s; the read's own: %s; %s: %s" % (by, dby, pits["left"]["by"], pits["left"]["darkBy"], "AGREE" if by == pits["left"]["by"] and dby == pits["left"]["darkBy"] else "DO NOT AGREE"))
        w("      in words: %s" % "; ".join("%d px of mark %d (%s), %d of them dark" % (by[k], k, NAMES[k], dby[k]) for k in range(8) if by[k]))
    w("WHAT THE PRINTS HOLD AND DO NOT: per px a mark and a Lum; per loop point a number, a px and a rest x, y. No row number per px: which rows of a mark draw a px is not in them.")
    w("It is a read of kept prints and calls nothing MET.")
    open(full, "w").write("\n".join(out) + "\n")
    for line in out[:limit]:
        print(line[:400])
    print("(%d lines left out of %d; limit %d; the whole print: %s)" % (max(0, len(out) - limit), len(out), limit, full))
    return 0

sys.exit(main())
