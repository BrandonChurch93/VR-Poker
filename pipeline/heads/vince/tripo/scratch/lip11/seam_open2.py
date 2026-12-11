"""seam_open2.py -- seam_open.py (53f865ba) with two more tables (pairs of which a triangle holds both rows) and a line a pair BY THE LIPS; a count by file and by sum, no make: the lead's B6586 (1) and (3); words and forecast in seam_open_words.txt, pushed first.
On one tier of the placed pair: the pairs of rows at one place at rest (fit_head.py line 831's rule) and the near pairs (under 0.05 mm, not
at one place); for each the largest distance between its two stored moves over the lists and how far it opens at four poses; and the
hidden rows' entries and the triangles that hold a hidden row and a row in the pictures.
use (through the guard, cwd the clone): seam_open2.py <rough|film>
"""
import sys, os, json, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
print("seam_open2.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" ".join(sys.argv[1:]), free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
tier = sys.argv[1]; assert tier in ("rough", "film"); glb = "public/assets/men/vince-head.%s.glb" % tier; t92 = "/dev/shm/lip11/mb/tick92.pose.json"; tj = "pipeline/heads/vince/tripo/tripo.json"
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
g = M.load(glb); h = g["head"]; j = g["json"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64); part = np.asarray(h["part"]).astype(int); ex = h["node"]["extras"]; num = ex["partNumbers"]; N = len(P0)
pname = {v: k for k, v in num.items()}; names = list(h["names"]); S = len(names); sk = num["skin"]
at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]; UV = g["acc"](at["TEXCOORD_0"]).astype(float); NO = g["acc"](at["NORMAL"]).astype(float); Praw = g["acc"](at["POSITION"])
print("the files: the head %s blob %s, %d B, rows %d | T92 %s blob %s | %s blob %s" % (glb, gb(glb), os.path.getsize(glb), N, t92, gb(t92), tj, gb(tj)))
print("the head node's extras, the names of its keys: %s" % ", ".join(sorted(ex.keys())))
DA = np.stack([g["acc"](h["targets"][i]["POSITION"]).astype(float) for i in range(S)])           # S x N x 3, a row not in a list has the move 0
inlist = np.zeros((S, N), bool); rawf = open(glb, "rb").read(); nj = int.from_bytes(rawf[12:16], "little"); raw = rawf[20 + nj + 8:]
for i in range(S):
    a_ = j["accessors"][h["targets"][i]["POSITION"]]
    if "sparse" in a_:
        sp = a_["sparse"]; bi = j["bufferViews"][sp["indices"]["bufferView"]]
        inlist[i, np.frombuffer(raw, M.CT[sp["indices"]["componentType"]], sp["count"], bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(np.int64)] = True
    elif "bufferView" in a_: inlist[i] = True
cnt = inlist.sum(0); entry = 14
C = json.load(open(tj)); d92 = json.load(open(t92))
def find(o, k_, path=""):
    if isinstance(o, dict):
        if k_ in o: return o[k_], path + "." + k_
        for a_, v in o.items():
            r_ = find(v, k_, path + "." + a_)
            if r_ is not None: return r_
    return None
OSf, OSpath = find(C, "openingShape"); OSp = OSf["poses"]; print("the laugh and the smile are tripo.json's %s.poses" % OSpath.lstrip("."))
vis = [nm for nm in names if nm.startswith("viseme_")]
poses = [("LAUGH", dict(OSp["laugh"])), ("T92", dict(d92["shapes"])), ("SMILE", dict(OSp["smile"]))] + [(nm, {nm: 1.0}) for nm in vis]
for k_, w in poses[:3]:
    miss = [n_ for n_ in w if n_ not in names]; print("the pose %s: %d weights, of them not a shape of the head: %s | jawOpen %s" % (k_, len(w), miss if miss else "none", w.get("jawOpen", 0)))
print("the shapes named viseme_: %d: %s" % (len(vis), ", ".join(vis)))
def moved(w):
    D = np.zeros((N, 3))
    for k_, v in w.items():
        if v and k_ in names: D += v * DA[names.index(k_)]
    return D
MV = [moved(w) for _, w in poses]
# the pairs
key = np.round(P0, 6); grp = {}
for r in range(N): grp.setdefault(tuple(key[r]), []).append(r)
one = [(a, b) for rows in grp.values() if len(rows) > 1 for x, a in enumerate(rows) for b in rows[x + 1:]]
sizes = {}
for rows in grp.values(): sizes[len(rows)] = sizes.get(len(rows), 0) + 1
one_set = set(one); R_ = 0.05e-3; cell = np.floor(P0 / R_).astype(np.int64); cells = {}
for r in range(N): cells.setdefault(tuple(cell[r]), []).append(r)
near = []; offs = [(x, y, z) for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1)]
for r in range(N):
    c = cell[r]
    for o in offs:
        for q in cells.get((c[0] + o[0], c[1] + o[1], c[2] + o[2]), ()):
            if q > r and (r, q) not in one_set and np.linalg.norm(P0[r] - P0[q]) < R_: near.append((r, q))
print("the places that hold rows: %d; rows a place: %s" % (len(grp), ", ".join("%d rows at %d places" % (k_, v) for k_, v in sorted(sizes.items()))))
behind = np.zeros(N, bool); behind[np.asarray(ex.get("skinBehindTheLips", []), int)] = True; PB = P0[behind]
balls = [np.array(nd.get("translation", [0, 0, 0]), float) for nd in j["nodes"] if str(nd.get("name", "")).startswith("eyeball_")]
uq, cn = np.unique(UV, axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; parked = (np.abs(UV - top) < 1e-9).all(1)
print("the parked picture place %.4f, %.4f holds %d rows (skin %d)" % (top[0], top[1], int(parked.sum()), int((parked & (part == sk)).sum())))
sides = set()
for a, b in ((0, 1), (1, 2), (2, 0)):
    lo = np.minimum(T0[:, a], T0[:, b]); hi = np.maximum(T0[:, a], T0[:, b]); sides.update((lo * N + hi).tolist())
used = np.zeros(N, bool); used[T0.ravel()] = True
def where(p):
    if len(PB) and np.linalg.norm(PB - p, axis=1).min() * 1000 <= 15: return "BY THE LIPS"
    if any(np.linalg.norm(p - c) * 1000 <= 45 for c in balls): return "BY AN EYE"
    return "ELSEWHERE"
def reads(a, b):
    if (Praw[a] == Praw[b]).all() and np.abs(NO[a] - NO[b]).max() < 1e-6:
        if not parked[a] and not parked[b] and np.abs(UV[a] - UV[b]).max() > 1e-9: return "SEAM'S copy"
        if parked[a] != parked[b]: return "NO-ROOM copy"
        return "OTHER COPY"
    return "TWO POINTS OF THEIR OWN"
def table(tag, pairs):
    A = np.array([p[0] for p in pairs], np.int64); B = np.array([p[1] for p in pairs], np.int64)
    print("######## (%s) %s: %d pairs" % (tier, tag, len(pairs)))
    if not len(pairs): return
    ss = (part[A] == sk) & (part[B] == sk); kinds = {}
    for a, b in zip(part[A], part[B]):
        k_ = " with ".join(sorted((pname[int(a)], pname[int(b)]))); kinds[k_] = kinds.get(k_, 0) + 1
    print("   by part: %s" % "; ".join("%s %d" % (k_, v) for k_, v in sorted(kinds.items(), key=lambda q: -q[1])))
    rest = np.linalg.norm(P0[A] - P0[B], axis=1)
    dm = np.zeros(len(A)); dmi = np.zeros(len(A), np.int64)
    for i in range(S):
        d_ = np.linalg.norm(DA[i][A] - DA[i][B], axis=1) * 1000; up = d_ > dm; dm[up] = d_[up]; dmi[up] = i
    same_lists = (inlist[:, A] == inlist[:, B]).all(0)
    for nm_, m in (("all", np.ones(len(A), bool)), ("skin with skin", ss), ("the rest", ~ss)):
        if not m.any(): print("   %s: 0 pairs" % nm_); continue
        k_ = int(np.argmax(np.where(m, dm, -1)))
        print("   %s: %d pairs | the two stored moves equal in every list: %d; the largest distance between the two moves over the lists: over 0.01 mm for %d, over 0.1 mm for %d, over 1 mm for %d; the largest %.3f mm (rows %d and %d, %s) | the two rows stand in the same lists: %d | at rest apart: the greatest %.4f mm"
              % (nm_, int(m.sum()), int((dm[m] == 0).sum()), int((dm[m] > 0.01).sum()), int((dm[m] > 0.1).sum()), int((dm[m] > 1).sum()), dm[k_], A[k_], B[k_], names[dmi[k_]], int(same_lists[m].sum()), rest[m].max() * 1000))
    OP = np.stack([(np.linalg.norm((P0[A] + D[A]) - (P0[B] + D[B]), axis=1) - rest) * 1000 for D in MV])     # poses x pairs
    nv = [(int(((OP[3 + v] > 0.01) & ss).sum()), float(OP[3 + v][ss].max()) if ss.any() else 0.0, v) for v in range(len(vis))]; best = max(nv)[2] if vis else None
    print("   each viseme_ alone at 1, skin with skin: opened pairs, the largest mm: %s" % "; ".join("%s %d, %.3f" % (vis[v], n_, mx) for n_, mx, v in nv))
    cols = [("LAUGH", 0), ("T92", 1), ("SMILE", 2)] + ([("SPEECH (%s at 1)" % vis[best], 3 + best)] if vis else [])
    wh = np.array([where((P0[a] + P0[b]) / 2) for a, b in zip(A, B)]); rd = None
    for nm_, m in (("skin with skin", ss), ("the rest", ~ss)):
        for cn_, ci in cols:
            o = m & (OP[ci] > 0.01)
            if not o.any(): print("   %s at %s: OPENED 0" % (nm_, cn_)); continue
            k_ = int(np.argmax(np.where(o, OP[ci], -1))); rdo = [reads(a, b) for a, b in zip(A[o], B[o])]
            print("   %s at %s: OPENED %d; the largest %.3f mm (rows %d and %d); BY THE LIPS %d, BY AN EYE %d, ELSEWHERE %d | reads as: %s | the two ends of one triangle side: %d; a triangle holds both rows: %d"
                  % (nm_, cn_, int(o.sum()), OP[ci][k_], A[k_], B[k_], int((wh[o] == "BY THE LIPS").sum()), int((wh[o] == "BY AN EYE").sum()), int((wh[o] == "ELSEWHERE").sum()),
                     "; ".join("%s %d" % (t_, rdo.count(t_)) for t_ in ("SEAM'S copy", "NO-ROOM copy", "OTHER COPY", "TWO POINTS OF THEIR OWN")),
                     int(sum(1 for a, b in zip(A[o], B[o]) if int(min(a, b)) * N + int(max(a, b)) in sides)), int((used[A[o]] & used[B[o]]).sum())))
    mx = OP[[c for _, c in cols]].max(0); o = np.nonzero(mx > 0.01)[0]; o = o[np.argsort(-mx[o])]
    print("   the pairs OPENED at any of the %d poses: %d; the %d that open the most, each: rows | parts | place at rest mm | where | reads as | in the pictures | opens mm at %s | the largest distance between the two moves, its shape | lists that hold the one row, the other"
          % (len(cols), len(o), min(len(o), 30), ", ".join(c for c, _ in cols)))
    for k_ in o[:30]:
        a, b = int(A[k_]), int(B[k_]); p = (P0[a] + P0[b]) / 2 * 1000
        print("      %d and %d | %s, %s | %.1f, %.1f, %.1f | %s | %s | %s, %s | %s | %.3f mm, %s | %d, %d"
              % (a, b, pname[int(part[a])], pname[int(part[b])], p[0], p[1], p[2], wh[k_], reads(a, b), "parked" if parked[a] else "yes", "parked" if parked[b] else "yes", ", ".join("%.3f" % OP[c][k_] for _, c in cols), dm[k_], names[dmi[k_]], int(cnt[a]), int(cnt[b])))
    if len(o):
        byl = o[wh[o] == "BY THE LIPS"]
        print("   of the pairs OPENED at any pose, BY THE LIPS: %d%s" % (len(byl), "" if not len(byl) else "; the first twelve, rows, opens mm at the poses: " + "; ".join("%d and %d (%s)" % (A[k_], B[k_], ", ".join("%.3f" % OP[c][k_] for _, c in cols)) for k_ in byl[:12])))
table("THE PAIRS AT ONE PLACE at rest (to 0.000001 m, line 831's rule)", one)
table("THE NEAR PAIRS (under 0.05 mm at rest, not at one place)", near)
table("THE PAIRS AT ONE PLACE of which a triangle holds both rows", [p for p in one if used[p[0]] and used[p[1]]])
table("THE NEAR PAIRS of which a triangle holds both rows", [p for p in near if used[p[0]] and used[p[1]]])
print("######## (%s) EACH PAIR BY THE LIPS whose two moves differ in some list by over 0.01 mm: rows | at rest apart mm | the two ends of one triangle side | triangles that hold the one row, the other | in extras.skinBehindTheLips | parked | opens mm at LAUGH, T92, SMILE | the parts of the other corners of their triangles" % tier)
nl = 0
for a, b in one + near:
    if np.abs(DA[:, a] - DA[:, b]).max() * 1000 <= 0.01 or where((P0[a] + P0[b]) / 2) != "BY THE LIPS": continue
    nl += 1; ta = T0[(T0 == a).any(1)]; tb = T0[(T0 == b).any(1)]; oc = np.unique(np.r_[ta.ravel(), tb.ravel()]); oc = oc[(oc != a) & (oc != b)]
    if nl <= 40:
        print("      %d and %d | %.4f | %s | %d, %d | %s, %s | %s, %s | %s | %s" % (a, b, np.linalg.norm(P0[a] - P0[b]) * 1000, "yes" if min(a, b) * N + max(a, b) in sides else "no", len(ta), len(tb), behind[a], behind[b], parked[a], parked[b],
              ", ".join("%.3f" % ((np.linalg.norm((P0[a] + D[a]) - (P0[b] + D[b])) - np.linalg.norm(P0[a] - P0[b])) * 1000) for D in MV[:3]), ", ".join("%s %d" % (pname[int(v)], int(c)) for v, c in zip(*np.unique(part[oc], return_counts=True))) if len(oc) else "none"))
print("   such pairs: %d (at most 40 listed)" % nl)
# (3) on paper: the hidden rows
hid = (part == sk) & parked; seen = ~parked
th = T0[hid[T0].any(1)]; mix = th[seen[th].any(1)]; hm = np.zeros(N, bool); hm[mix.ravel()] = True; hm &= hid
oth = th[(~hid[th] & parked[th]).any(1)]
print("######## (%s) (3) ON PAPER, THE HIDDEN ROWS (skin rows at the parked picture place): %d rows, their entries %d = %d B at %d B an entry (padding and the count's words NOT counted)" % (tier, int(hid.sum()), int(cnt[hid].sum()), int(cnt[hid].sum()) * entry, entry))
print("   triangles that hold a hidden row: %d | of those with a row in the pictures: %d (the parts of those rows: %s) | of those with a parked row of another part: %d (%s)"
      % (len(th), len(mix), ", ".join("%s %d" % (pname[int(v)], int(c)) for v, c in zip(*np.unique(part[mix][seen[mix]], return_counts=True))) if len(mix) else "none", len(oth),
         ", ".join("%s %d" % (pname[int(v)], int(c)) for v, c in zip(*np.unique(part[oth][~hid[oth] & parked[oth]], return_counts=True))) if len(oth) else "none"))
print("   hidden rows that are a corner of a triangle with a row in the pictures: %d, their entries %d = %d B | the other hidden rows: %d, their entries %d = %d B | hidden rows no triangle holds: %d, their entries %d = %d B"
      % (int(hm.sum()), int(cnt[hm].sum()), int(cnt[hm].sum()) * entry, int((hid & ~hm).sum()), int(cnt[hid & ~hm].sum()), int(cnt[hid & ~hm].sum()) * entry, int((hid & ~used).sum()), int(cnt[hid & ~used].sum()), int(cnt[hid & ~used].sum()) * entry))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
