# c305.py <print limit> <label> <kept json A> <kept json B> [<kept json C>]
# B7483 (3): by file alone, zero starts. Reads ONLY kept prints of my own page tool (<label>.second.json). It opens no head
# file, no file of the game's tree, no picture, starts nothing. For each read X and each other read Y it counts X's own left
# patch (k = mark per px, L = Lum times 10) in a box of the check's size laid at Y's box place, in two senses:
#   PX:    the same px box as Y's left box (Y's numbers, laid on X's picture);
#   POINT: the box as the tool's rule lays it at Y's left corner POINT as X's own loop list places that point
#          (cx, cy = the point's px rounded; x cx-3 to cx+6, y cy-1 to cy+4); NOT READ where X's list lacks the point.
# X's own box is counted too and set beside the read's own counts. A reading: no bar, no limit, no cause claimed.
import json, math, os, sys

NAMES = ["none", "hollow", "gums", "lower teeth", "tongue", "another draw", "upper teeth", "skin"]
PIECE = (1, 2, 3, 4, 6)
DARK = 400

def rnd(v):
    return int(math.floor(v + 0.5))

def count(pt, box):
    W, H = pt["X1"] - pt["X0"] + 1, pt["Y1"] - pt["Y0"] + 1
    if len(pt["k"]) != W * H or len(pt["L"]) != W * H:
        return None
    if box[0] < pt["X0"] or box[2] > pt["X1"] or box[1] < pt["Y0"] or box[3] > pt["Y1"]:
        return None
    by, dby, rows = [0] * 8, [0] * 8, []
    for y in range(box[1], box[3] + 1):
        s = ""
        for x in range(box[0], box[2] + 1):
            i = (y - pt["Y0"]) * W + (x - pt["X0"])
            k, L = int(pt["k"][i]), pt["L"][i]
            by[k] += 1
            if L < DARK:
                dby[k] += 1
            s += str(k) if L >= DARK else "abcdefgh"[k]
        rows.append(s)
    return by, dby, sum(dby[k] for k in PIECE), rows

def main():
    if len(sys.argv) not in (5, 6):
        print("usage: c305.py <limit> <label> <json A> <json B> [<json C>]"); return 2
    limit, label = int(sys.argv[1]), sys.argv[2]
    full = "/tmp/l99/c305py.%s.full.txt" % label
    if os.path.exists(full):
        print("label %s is used (%s stands); nothing read" % (label, full)); return 3
    out = []
    w = out.append
    R = {}
    for tag, path in zip("ABC", sys.argv[3:]):
        d = json.load(open(path)); h = d["hold"]
        left = [p for p in h["pits"] if "left" in p["side"]][0]
        patch = [p for p in h["c218"]["patches"] if p["n"] == 1][0]
        R[tag] = dict(path=path, file=d.get("file"), left=left, patch=patch, loop=dict((p[0], p) for p in h["c218"]["loop"]))
    w("c305.py, label %s: kept prints only, zero starts. In a row of marks a digit is a px at Lum 40 or over; a letter is a px under Lum 40 (b = mark 1 hollow, h = mark 7 skin)." % label)
    for t in sorted(R):
        r = R[t]
        w("%s = %s (head %s): left point %d at px %s, box x %d to %d, y %d to %d; patch x %d to %d, y %d to %d" % (t, os.path.basename(r["path"]), os.path.basename(r["file"] or "?"), r["left"]["point"], r["left"]["at"], r["left"]["box"][0], r["left"]["box"][2], r["left"]["box"][1], r["left"]["box"][3], r["patch"]["X0"], r["patch"]["X1"], r["patch"]["Y0"], r["patch"]["Y1"]))
    def line(t, what, box):
        c = count(R[t]["patch"], box)
        if c is None:
            w("   %s at %s, box x %d to %d, y %d to %d: NOT READ (outside %s's patch or the patch's size does not hold)" % (t, what, box[0], box[2], box[1], box[3], t)); return None
        by, dby, dp, rows = c
        w("   %s at %s, box x %d to %d, y %d to %d: hollow %d, skin %d, other marks %d; dark px of the piece %d; dark skin px %d | rows %s" % (t, what, box[0], box[2], box[1], box[3], by[1], by[7], 60 - by[1] - by[7], dp, dby[7], " ".join(rows)))
        return by, dby, dp
    for t in sorted(R):
        r = R[t]
        own = line(t, "its OWN box", r["left"]["box"])
        if own is not None:
            w("      the read's own counts: by mark %s, dark by mark %s, dark px of the piece %d: %s" % (r["left"]["by"], r["left"]["darkBy"], r["left"]["darkPiece"], "AGREE" if own[0] == r["left"]["by"] and own[1] == r["left"]["darkBy"] and own[2] == r["left"]["darkPiece"] else "DO NOT AGREE"))
        for u in sorted(R):
            if u == t:
                continue
            o = R[u]
            line(t, "%s's PX box" % u, o["left"]["box"])
            pn = o["left"]["point"]
            if pn not in r["loop"]:
                w("   %s at %s's POINT %d: NOT READ: %s's loop list does not hold point %d" % (t, u, pn, t, pn))
            else:
                p = r["loop"][pn]
                cx, cy = rnd(p[1]), rnd(p[2])
                line(t, "%s's POINT %d (in %s at px %.2f, %.2f)" % (u, pn, t, p[1], p[2]), [cx - 3, cy - 1, cx + 6, cy + 4])
    w("A reading of kept prints: no bar, no limit, no mend, nothing MET; no cause claimed beyond the counts.")
    open(full, "w").write("\n".join(out) + "\n")
    for l in out[:limit]:
        print(l[:330])
    print("(%d lines left out of %d; limit %d; the whole print: %s)" % (max(0, len(out) - limit), len(out), limit, full))
    return 0

sys.exit(main())
