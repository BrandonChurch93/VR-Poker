# lining_read2.py -- the second read-only reader, granted by the lead's B7172 (3); its rule, forecast and bound are
# lining_read2_words.txt, pushed before this file was written. It opens the two placed head files for reading only, writes no file,
# makes nothing, draws nothing; it prints. No list is cut. The film file is 9,989,532 B (spare 10,468 B) and is not touched.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/lining_read2.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 20; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("lining_read2.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
PATHS = (("rough", "public/assets/men/vince-head.rough.glb", 64), ("film", "public/assets/men/vince-head.film.glb", 148)); HELD = {}
def beside(tag, sel, part, T, P, C, name_of, behind):
    n = int(sel.sum()); print("    R3/R4. the skin's points at %s: %d" % (tag, n))
    if n == 0: return None
    white = (part == 0) & (C[:, 0] == 255) & (C[:, 1] == 255) & (C[:, 2] == 255); mid = (part == 0) & (C[:, 0] == 157) & (C[:, 1] == 52) & (C[:, 2] == 44); dark = (part == 0) & (C[:, 0] == 13) & (C[:, 1] == 4) & (C[:, 2] == 4)
    groups = [("a white skin point", white), ("a skin point at 157, 52, 44", mid), ("a skin point at 13, 4, 4", dark), ("a skin point of another colour", (part == 0) & ~white & ~mid & ~dark)] + [("a point of part %d (%s)" % (q, name_of.get(q, "no name")), part == q) for q in sorted(set(int(x) for x in np.unique(part))) if q != 0]
    tsel = sel[T]; out = {}
    said = []
    for nm, gm in groups:
        tg = gm[T]; got = np.zeros(len(part), bool)
        for a in range(3):
            for b in range(3):
                if a != b:
                    m = tsel[:, a] & tg[:, b]; got[T[m, a]] = True
        out[nm] = int((got & sel).sum()); said.append("%s: %d" % (nm, out[nm]))
    print("      (a) by the triangle list, how many of them share a triangle with (a point may count under several): %s" % "; ".join(said))
    Q = P[sel] * 1000.0; near = []
    for q in (1, 2, 3, 4, 5):
        R = P[part == q] * 1000.0
        d = np.sqrt(((Q[:, None, :] - R[None, :, :]) ** 2).sum(-1)).min(1) if len(R) else np.full(len(Q), np.inf); near.append(d)
    near = np.array(near); first = near.argmin(0)
    print("      (b) by place at rest, mm to the nearest point of each part (least, middle, greatest; how many have it as the nearest of the five): %s" % "; ".join("part %d (%s): %.2f, %.2f, %.2f; %d" % (q, name_of.get(q, "no name"), near[i].min(), float(np.median(near[i])), near[i].max(), int((first == i).sum())) for i, q in enumerate((1, 2, 3, 4, 5))))
    if behind is None: print("      the file's extras.skinBehindTheLips: neither the head's node nor its mesh holds that list")
    else:
        bm = np.zeros(len(part), bool); bm[np.asarray(behind, int)] = True; print("      the file's extras.skinBehindTheLips names %d points; of these %d points it names %d" % (int(bm.sum()), n, int((bm & sel).sum())))
    return out
for tier, p, want in PATHS:
    raw = open(p, "rb").read(); g = M.load(p); j = g["json"]; h = g["head"]; nd = h["node"]; mesh = j["meshes"][nd["mesh"]]; pr = mesh["primitives"][0]
    part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); P = np.asarray(h["P"], float); C = g["acc"](pr["attributes"]["COLOR_0"])[:, :3].astype(int)
    name_of = dict((int(v), k) for k, v in nd["extras"]["partNumbers"].items())
    print("R1. the %s file: %s | %d B | sha256 %s | the head: %d points, %d triangles" % (tier, p, len(raw), hashlib.sha256(raw).hexdigest(), len(part), len(T)))
    tp = part[T]; mixed = ~((tp[:, 0] == tp[:, 1]) & (tp[:, 1] == tp[:, 2])); m5 = mixed & (tp == 5).any(1); sets = {}
    for row in tp[mixed]:
        k = "+".join(str(x) for x in sorted(set(int(x) for x in row))); sets[k] = sets.get(k, 0) + 1
    print("    R2. mixed triangles: %d | of them with a point of part 5: %d | by the parts their points are of: %s" % (int(mixed.sum()), int(m5.sum()), "; ".join("%s: %d" % (k, sets[k]) for k in sorted(sets))))
    behind = None; where = None
    for nm, ex in (("the head's node", nd.get("extras") or {}), ("the head's mesh", mesh.get("extras") or {})):
        if "skinBehindTheLips" in ex and behind is None: behind = ex["skinBehindTheLips"]; where = nm
    if behind is not None and not (isinstance(behind, list) and all(isinstance(x, int) for x in behind)): print("    extras.skinBehindTheLips of %s is not a list of point numbers (%s); it is not read" % (where, type(behind).__name__)); behind = None
    elif behind is not None: print("    extras.skinBehindTheLips is held by %s" % where)
    skin = part == 0
    o13 = beside("13, 4, 4", skin & (C[:, 0] == 13) & (C[:, 1] == 4) & (C[:, 2] == 4), part, T, P, C, name_of, behind)
    beside("20, 20, 20", skin & (C[:, 0] == 20) & (C[:, 1] == 20) & (C[:, 2] == 20), part, T, P, C, name_of, behind)
    beside("157, 52, 44", skin & (C[:, 0] == 157) & (C[:, 1] == 52) & (C[:, 2] == 44), part, T, P, C, name_of, behind)
    n13 = int((skin & (C[:, 0] == 13) & (C[:, 1] == 4) & (C[:, 2] == 4)).sum())
    HELD[tier] = (int(m5.sum()), want, o13)
print("R5. THE FORECAST, line by line:")
for tier in ("rough", "film"):
    got, want, o = HELD[tier]
    if o is None: s2 = "NOT READ (no such point)"
    else:
        with_skin = None; hairbrow = sum(v for k, v in o.items() if "(hair)" in k or "(brow)" in k)
        s2 = "none shares a triangle with a point of the hair or the brow: %s (%d)" % ("HELD" if hairbrow == 0 else "NOT HELD", hairbrow)
    print("    %s: mixed triangles with a point of part 5 are %d: %s (%d) | %s" % (tier, want, "HELD" if got == want else "NOT HELD", got, s2))
print("    'every skin point at 13, 4, 4 shares a triangle with another skin point' is read from the (a) lines above: a point shares one when it counts under any of the four skin groups; this tool does not sum them, since a point may count under several.")
print("ended in %.1f s. No file was written; nothing was made or drawn." % (time.time() - t00))
