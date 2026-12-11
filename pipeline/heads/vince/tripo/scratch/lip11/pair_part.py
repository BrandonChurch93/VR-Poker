"""pair_part.py <rough|film> [pose file] -- THE READ of pair_part_words.txt (pushed before this tool existed; the lead's B6497 (4)): by file,
on the placed pair, at a pose: (a) rows 1058 and 3500, (b) the rows no triangle holds, (c) the doubled skin rows and how far each pair parts.
NO MEND: no file is written, no point, triangle or mark is changed; no draw; no bar. The print says counts and mm alone.
HOW, written before any number of it exists: the head's rows at rest, triangles, parts and shapes by the tree's own mouth_read.py (load,
posed), as shade_sum.py takes them; the pose's rows = the rest rows plus each shape's stored moves times the pose file's weight (the head's
own frame; no bone, no turn of the head: a turn parts no pair). The pose file is the second word, or /tmp/vh/pw/laugh.<tier>.json (the page's
own laugh still, 60 ticks into the laugh); the kept seat rest is /tmp/vh/joinrest/L_C_<tier>/restb.<tier>.json. Skin = the part the node
numbers skin. DOUBLED = skin rows whose three stored numbers at rest are equal; every two rows of one place are a pair; rows no triangle
holds are left out of the pairs. WHERE, the rule of the words file: B = the node's skinBehindTheLips rows at rest, W their width in x, xm
and ym the middles of their x and y ranges, near = the pair's place to the nearest row of B; "lip" = near no more than 6 mm and |x - xm| no
more than 0.8 of W/2; "corner" = near no more than 10 mm and |x - xm| over 0.8 of W/2; "cheek" = neither, |x - xm| over W/2, |y - ym| no
more than 40 mm, and on the lips' side of the skin rows' middle z; "else" = none of these. Distances are the file's units times 1000,
said as mm. No line is cut."""
import sys, os, json, hashlib, shutil, resource, time, itertools
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
print("pair_part.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" ".join(sys.argv[1:]), free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
tier = sys.argv[1]; assert tier in ("rough", "film"); glb = "public/assets/men/vince-head.%s.glb" % tier; pose = sys.argv[2] if len(sys.argv) > 2 else "/tmp/vh/pw/laugh.%s.json" % tier; rest = "/tmp/vh/joinrest/L_C_%s/restb.%s.json" % (tier, tier)
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
g = M.load(glb); h = g["head"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64); part = np.asarray(h["part"]); ex = h["node"]["extras"]; sk = ex["partNumbers"]["skin"]; N = len(P0)
d = json.load(open(pose)); w = dict(d["shapes"]); dr = json.load(open(rest)); wr = dict(dr["shapes"]); miss = [k for k in w if k not in h["names"]]
Pl = np.asarray(M.posed(g, w), float); Pr = np.asarray(M.posed(g, wr), float); mm = lambda a, b, P: float(np.linalg.norm(P[a] - P[b]) * 1000)
print("the files: the head %s blob %s, %d B | mouth_read.py blob %s | the kept seat rest %s blob %s" % (glb, gb(glb), os.path.getsize(glb), gb("pipeline/heads/vince/tripo/mouth_read.py"), rest, gb(rest)))
print("THE POSE: %s blob %s | its own words: %s | its state: %s | its weights: %s | weights it names that the head has no shape for: %s"
      % (pose, gb(pose), json.dumps(d.get("what")), json.dumps({k: v for k, v in (d.get("state") or {}).items() if k in ("tick", "seed")}), json.dumps(w), json.dumps(miss)))
skin = part == sk; used = np.zeros(N, bool); used[T0.ravel()] = True; un = np.nonzero(~used)[0]
_, wid = np.unique(P0, axis=0, return_inverse=True); wid = np.asarray(wid).ravel()
behind = np.zeros(N, bool); behind[np.asarray(ex.get("skinBehindTheLips", []), int)] = True; B = P0[behind]; W = B[:, 0].max() - B[:, 0].min(); xm = (B[:, 0].max() + B[:, 0].min()) / 2; ym = (B[:, 1].max() + B[:, 1].min()) / 2
zmid = float(np.median(P0[skin, 2])); sgn = 1.0 if B[:, 2].mean() >= zmid else -1.0
def where(p):
    near = float(np.linalg.norm(B - p, axis=1).min() * 1000); ax = abs(p[0] - xm)
    if near <= 6.0 and ax <= 0.8 * W / 2: return "lip", near
    if near <= 10.0 and ax > 0.8 * W / 2: return "corner", near
    if ax > W / 2 and abs(p[1] - ym) * 1000 <= 40.0 and (p[2] - zmid) * sgn > 0: return "cheek", near
    return "else", near
print("######## (%s) THE HEAD: %d rows, %d skin rows, %d rows no triangle holds | the skinBehindTheLips rows at rest: %d, x %.1f..%.1f (W %.1f, xm %.1f), y %.1f..%.1f (ym %.1f), z %.1f..%.1f mm; the skin rows' middle z %.1f mm, the lips on its %s side"
      % (tier, N, int(skin.sum()), len(un), int(behind.sum()), B[:, 0].min() * 1000, B[:, 0].max() * 1000, W * 1000, xm * 1000, B[:, 1].min() * 1000, B[:, 1].max() * 1000, ym * 1000, B[:, 2].min() * 1000, B[:, 2].max() * 1000, zmid * 1000, "greater" if sgn > 0 else "lesser"))
order = np.argsort(wid, kind="stable"); ok = skin & used; groups = {}
for r in order:
    if ok[r]: groups.setdefault(int(wid[r]), []).append(int(r))
groups = [v for v in groups.values() if len(v) > 1]; pairs = [(a, b) for v in groups for a, b in itertools.combinations(v, 2)]
A_ = np.array([p[0] for p in pairs]); B_ = np.array([p[1] for p in pairs]); dl = np.linalg.norm(Pl[A_] - Pl[B_], axis=1) * 1000; ds = np.linalg.norm(Pr[A_] - Pr[B_], axis=1) * 1000; d0 = np.linalg.norm(P0[A_] - P0[B_], axis=1) * 1000
a, b = 1058, 3500
print("######## (%s) (a) ROWS %d AND %d:" % (tier, a, b))
if b < N and wid[a] == wid[b]:
    print("   one place at rest (%.3f, %.3f, %.3f mm): apart at rest %.3f mm | at the kept seat rest %.3f mm (the CONTROL, mesh_three's print read 0.130: %s) | AT THE POSE %.3f mm | each row's move from rest at the pose: row %d %.3f, %.3f, %.3f mm; row %d %.3f, %.3f, %.3f mm"
          % (P0[a, 0] * 1000, P0[a, 1] * 1000, P0[a, 2] * 1000, mm(a, b, P0), mm(a, b, Pr), "THE SAME" if "%.3f" % mm(a, b, Pr) == "0.130" else "NOT THE SAME", mm(a, b, Pl), a, *((Pl[a] - P0[a]) * 1000), b, *((Pl[b] - P0[b]) * 1000)))
else:
    g2 = M.load("public/assets/men/vince-head.rough.glb"); pl = np.asarray(g2["head"]["P"], float)[a]; near = np.linalg.norm(P0[A_] - pl, axis=1) * 1000; k = int(np.argmin(near))
    print("   on this tier no pair (apart at rest %.3f mm). The rough pair's place at rest is %.3f, %.3f, %.3f mm; the doubled skin rows of this tier nearest it: rows %d and %d, %.3f mm from that place, apart at the kept seat rest %.3f mm, AT THE POSE %.3f mm"
          % (mm(a, b, P0) if b < N else -1, pl[0] * 1000, pl[1] * 1000, pl[2] * 1000, A_[k], B_[k], near[k], ds[k], dl[k]))
mv = np.linalg.norm(Pl[un] - P0[un], axis=1) * 1000; sp = max(float(np.linalg.norm(Pl[un] - Pl[i], axis=1).max()) for i in un) * 1000 if len(un) else 0.0; sp0 = max(float(np.linalg.norm(P0[un] - P0[i], axis=1).max()) for i in un) * 1000 if len(un) else 0.0
print("######## (%s) (b) THE %d ROWS NO TRIANGLE HOLDS: their move from rest at the pose: least %.3f, greatest %.3f mm | the widest two of them apart: at rest %.3f mm, AT THE POSE %.3f mm | distinct places at rest %d, at the pose (to 0.001 mm) %d"
      % (tier, len(un), mv.min() if len(un) else 0, mv.max() if len(un) else 0, sp0, sp, len(np.unique(P0[un], axis=0)), len(np.unique(np.round(Pl[un] * 1e6), axis=0))))
sizes = np.bincount([len(v) for v in groups]); cnt = lambda x, t: int((x > t).sum())
print("######## (%s) (c) DOUBLED SKIN ROWS (rows a triangle holds): %d places hold two rows or more (%s), %d rows, %d pairs; all 0.000 mm apart at rest: %s"
      % (tier, len(groups), ", ".join("%d places of %d rows" % (int(c), s) for s, c in enumerate(sizes) if c), sum(len(v) for v in groups), len(pairs), bool((d0 == 0).all())))
print("   AT THE POSE: pairs parting by over 0.05 mm: %d | over 0.2 mm: %d | over 0.5 mm: %d | over 1.0 mm: %d | the widest %.3f mm, the middle of all pairs %.3f mm | beside, at the kept seat rest: over 0.05 mm: %d, the widest %.3f mm"
      % (cnt(dl, 0.05), cnt(dl, 0.2), cnt(dl, 0.5), cnt(dl, 1.0), dl.max(), float(np.median(dl)), cnt(ds, 0.05), ds.max()))
wh = [where(P0[x]) for x in A_]; over = dl > 0.05
print("   the pairs parting by over 0.05 mm at the pose, by where they lie: " + ", ".join("%s %d" % (nm, sum(1 for i in np.nonzero(over)[0] if wh[i][0] == nm)) for nm in ("lip", "corner", "cheek", "else")))
print("   THE TEN WIDEST AT THE POSE (rows; mm apart at the pose; mm apart at the kept seat rest; the place at rest x, y, z mm; mm from the nearest skinBehindTheLips row; where; skin triangles each row holds):")
TS = T0[(part[T0] == sk).all(1)]
for i in np.argsort(-dl)[:10]:
    x, y = int(A_[i]), int(B_[i]); print("     rows %d and %d: %.3f mm | %.3f mm | %.1f, %.1f, %.1f | %.1f | %s | %d and %d" % (x, y, dl[i], ds[i], P0[x, 0] * 1000, P0[x, 1] * 1000, P0[x, 2] * 1000, wh[i][1], wh[i][0], int((TS == x).any(1).sum()), int((TS == y).any(1).sum())))
print("THE FORECAST AGAINST THE READ (%s): judged by me from the lines above and said in the mail; this tool judges the control's line alone." % tier)
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
