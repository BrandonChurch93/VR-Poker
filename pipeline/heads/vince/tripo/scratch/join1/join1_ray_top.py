"""join1_ray_top.py -- join1_ray.py (c4ebe782, not reworded) less its one line of the lamp at rest: the lead's B6698 (4) allows the sum of the top light as asked, and the lamp's rays stay UNKNOWN by name. The rest is join1_ray.py's own text. ONE SUM of the trial "join 1" (join1_ray_words.txt, pushed before this tool existed; NOT RUN before the lead's word).
Rays from Vince's top light (its place by file) and from the lamp AT REST through 66 points on each of the 87 joining triangles of the
standing film head, at the page's laugh still's own weights in its own world (tick 1,260). On each ray: every triangle of the shape "head"
it crosses, and whether that triangle turns its back to the light. Counted, BACKS ALONE (three's rule for a one-sided material in a PCF
map) and ANY FACING: rays where a joining triangle is the nearest caster of "head"; of them rays with no other caster of "head". The rays
of the last kind are carried on to 1.65 m from the light in steps of 0.25 mm and laid in the seat's picture: which of the px that differ
between draw 3 and draw 4 at seat tick 60 outside the mouth's box hold a step. Reads files alone (the standing head, the laugh still's
json, the fourth draw's weights.jsonl, two stills); writes nothing but its print. The body's file is not read; no shadow map is drawn."""
import sys, os, json, math, shutil, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
print("join1_ray.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
glb = "public/assets/men/vince-head.film.glb"; laugh = "/tmp/vh/pw/laugh.film.json"; O = "/dev/shm/join1"
g = M.load(glb); h = g["head"]; j = g["json"]; at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]
P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); part = np.asarray(h["part"]).astype(int); UV = np.asarray(g["acc"](at["TEXCOORD_0"])).astype(float)
DA = np.stack([np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]); N = len(P0); names = list(h["names"]); num = h["node"]["extras"]["partNumbers"]; sk = num["skin"]; mi = num["mouth_interior"]
uq, cn = np.unique(UV, axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; parked = (np.abs(UV - top) < 1e-9).all(1); hid = (part == sk) & parked
JM = hid[T0].any(1) & (part[T0] == mi).any(1); JI = np.nonzero(JM)[0]
print("the standing film head %s: rows %d, triangles %d | the joining triangles by the rule of join1_make.py: %d (the words: 87): %s | materials of the file that say doubleSided: %d of %d"
      % (glb, N, len(T0), len(JI), "YES" if len(JI) == 87 else "NO", sum(1 for m_ in j.get("materials", []) if m_.get("doubleSided")), len(j.get("materials", []))))
if len(JI) != 87: print("STOP: the count of the joining triangles is not the words'."); sys.exit(4)
dlg = json.load(open(laugh)); Ml = np.array(dlg["world"], float).reshape(4, 4).T; w = dict(dlg["shapes"])
D_ = np.zeros((N, 3))
for k_, v in w.items():
    if v and k_ in names: D_ += v * DA[names.index(k_)]
Pw = (P0 + D_) @ Ml[:3, :3].T + Ml[:3, 3]
WP, HP = 1280, 720; eye = np.array([0, 1.25, 0.898]); fw = np.array([-0.859, 1.23, 0]) - eye; fw /= np.linalg.norm(fw); rr = np.cross(fw, [0, 1, 0]); rr /= np.linalg.norm(rr); uu_ = np.cross(rr, fw); tt_ = math.tan(math.radians(70) / 2)
def px(Q):
    v = Q - eye; Z = v @ fw; Zs = np.where(Z > 1e-9, Z, 1.0); return np.stack([(v @ rr / Zs / (tt_ * WP / HP) + 1) / 2 * WP, (1 - v @ uu_ / Zs / tt_) / 2 * HP], -1), Z
# ---------------------------------------------------------------- (a) the control of the pose
q, Z = px(Pw); line = None
for ln in open(O + "/S_film/weights.jsonl"):
    d_ = json.loads(ln)
    if d_["cell"].endswith("seat_laugh_t60.png"): line = d_
four = line["foldRead"]["fourPx"]; dist = {r_: float(np.hypot(q[int(r_), 0] - v[0], q[int(r_), 1] - v[1])) for r_, v in four.items()}
keys = sorted(set(w) | set(line["shapes"])); wd = max(abs(float(w.get(k_, 0)) - float(line["shapes"].get(k_, 0))) for k_ in keys)
print("######## (a) THE POSE: %s, tick %s | the head's world: determinant of its turning part %.6f | the fourth draw's own line of weights at seat tick 60 (tick %s): the greatest difference of a weight from the laugh still's: %.4f over %d names"
      % (laugh, dlg.get("tick"), float(np.linalg.det(Ml[:3, :3])), line.get("tick"), wd, len(keys)))
print("   CONTROL: the seat px of four rows by this pose against the page's own read in the fourth draw: %s | the greatest distance %.2f px (forecast: within 1.5 px)"
      % ("; ".join("row %s here %.2f, %.2f, the page %.2f, %.2f, apart %.2f px" % (r_, q[int(r_), 0], q[int(r_), 1], four[r_][0], four[r_][1], dist[r_]) for r_ in sorted(four, key=int)), max(dist.values())))
# ---------------------------------------------------------------- the px that differ outside the box (read from the two stills)
x0, x1, y0, y1 = 599, 663, 355, 382; n60 = "vince_film_seat_laugh_t60.png"
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(int)
dtn = np.abs(rd(O + "/T_film/" + n60) - rd(O + "/S_film/" + n60)).max(2); ys, xs = np.nonzero(dtn); outb = ~((xs >= x0) & (xs <= x1) & (ys >= y0) & (ys <= y1))
DP = set(zip(xs[outb].tolist(), ys[outb].tolist())); bx0, bx1, by0, by1 = int(xs[outb].min()), int(xs[outb].max()), int(ys[outb].min()), int(ys[outb].max())
print("   the px that differ between draw 3 and draw 4 at seat tick 60 outside the mouth's box: %d, in x %d..%d, y %d..%d (the block, %d px)" % (len(DP), bx0, bx1, by0, by1, (bx1 - bx0 + 1) * (by1 - by0 + 1)))
# ---------------------------------------------------------------- (c) the rays
V0 = Pw[T0[:, 0]]; E1 = Pw[T0[:, 1]] - V0; E2 = Pw[T0[:, 2]] - V0; Nn = np.cross(E1, E2); live = np.linalg.norm(Nn, axis=1) > 1e-14
bary = [(a_ / 10.0, b_ / 10.0) for a_ in range(11) for b_ in range(11 - a_)]
print("   triangles of the list with an area over 0: %d of %d; joining triangles with an area over 0: %d of 87 | points on a joining triangle: %d" % (int(live.sum()), len(T0), int(live[JI].sum()), len(bary)))
def light(L, name, aim):
    L = np.array(L, float); f = Pw.mean(0) - L; f /= np.linalg.norm(f); ax = np.array([0, 0, 1.0]) if abs(f[1]) > 0.9 else np.array([0, 1.0, 0]); r = np.cross(f, ax); r /= np.linalg.norm(r); u = np.cross(r, f)
    v = Pw - L; z = v @ f; assert (z > 0).all(); UL = np.stack([v @ r / z, v @ u / z], 1); tri = UL[T0]; mn = tri.min(1); mx = tri.max(1); back = (Nn * (V0 - L)).sum(1) > 0
    RULES = ("BACKS ALONE", "ANY FACING"); cnt = {ru: dict(own=0, near=0, sole=0, tris=set()) for ru in RULES}; sole = {ru: [] for ru in RULES}; rays = 0; tsl = []; angs = []
    for k in JI:
        if not live[k]: continue
        for a_, b_ in bary:
            s = V0[k] + a_ * E1[k] + b_ * E2[k]; d = s - L; ts = float(np.linalg.norm(d)); d = d / ts; rays += 1; tsl.append(ts)
            if aim is not None: angs.append(math.degrees(math.acos(max(-1.0, min(1.0, float(d @ aim))))))
            zz = (s - L) @ f; p2 = np.array([(s - L) @ r / zz, (s - L) @ u / zz]); e = 1e-7
            cand = np.nonzero(live & (mn[:, 0] <= p2[0] + e) & (mx[:, 0] >= p2[0] - e) & (mn[:, 1] <= p2[1] + e) & (mx[:, 1] >= p2[1] - e))[0]
            e1 = E1[cand]; e2 = E2[cand]; pv = np.cross(d, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
            tv = L - V0[cand]; qv = np.cross(tv, e1); aa = (tv * pv).sum(1) * inv; bb = (qv @ d) * inv; t_ = (e2 * qv).sum(1) * inv
            hit = good & (aa >= -1e-9) & (bb >= -1e-9) & (aa + bb <= 1 + 1e-9) & (t_ > 0); isj = JM[cand]
            for ru in RULES:
                casts = hit & (back[cand] if ru == "BACKS ALONE" else True); own = bool(back[k]) if ru == "BACKS ALONE" else True; other = casts & ~isj
                if not own: continue
                cnt[ru]["own"] += 1
                if not (other & (t_ < ts - 1e-6)).any():
                    cnt[ru]["near"] += 1
                    if not other.any(): cnt[ru]["sole"] += 1; cnt[ru]["tris"].add(int(k)); sole[ru].append((d, ts))
    print("######## (c) THE LIGHT %s at %.3f, %.3f, %.3f | rays %d (87 triangles by 66 points less those of no area) | the points lie %.3f to %.3f m from the light%s"
          % (name, L[0], L[1], L[2], rays, min(tsl), max(tsl), " | the angle of a ray from the light's aim: %.2f to %.2f degrees (the cone's half angle by config/look.json: 16)" % (min(angs), max(angs)) if angs else ""))
    for ru in RULES:
        c = cnt[ru]
        print("   %s: rays whose own joining triangle casts: %d of %d | of all rays, a joining triangle is the NEAREST caster of \"head\": %d = %.1f of 100 | NO OTHER caster of \"head\" on the ray: %d = %.1f of 100, on %d of the 87 triangles"
              % (ru, c["own"], rays, c["near"], 100.0 * c["near"] / rays, c["sole"], 100.0 * c["sole"] / rays, len(c["tris"])))
    # ------------------------------------------------------------ (d) the crossing
    for ru in RULES:
        got = {}; nray = 0; hy = []; hz = []; blocks = {-12: set(), 0: set(), 12: set()}; allpx = set()
        for d, ts in sole[ru]:
            t = np.arange(ts, 1.65, 0.00025)
            if not len(t): continue
            pts = L + t[:, None] * d; qq, ZZ = px(pts); ok = (ZZ > 1e-9) & (qq[:, 0] >= 0) & (qq[:, 0] < WP) & (qq[:, 1] >= 0) & (qq[:, 1] < HP)
            xi = np.floor(qq[ok, 0]).astype(int); yi = np.floor(qq[ok, 1]).astype(int); po = pts[ok]; crossed = False; seen_ = set(zip(xi.tolist(), yi.tolist())); allpx |= seen_
            for sh in blocks: blocks[sh] |= {p_ for p_ in seen_ if bx0 + sh <= p_[0] <= bx1 + sh and by0 <= p_[1] <= by1}
            for p_ in seen_ & DP:
                m_ = (xi == p_[0]) & (yi == p_[1]); got[p_] = got.get(p_, 0) + 1; crossed = True; hy += po[m_, 1].tolist(); hz += np.linalg.norm(po[m_] - eye, axis=1).tolist()
            nray += crossed
        if allpx: ax_ = [p_[0] for p_ in allpx]; ay_ = [p_[1] for p_ in allpx]; span = "the steps of all these rays lie in the seat's picture in x %d..%d, y %d..%d" % (min(ax_), max(ax_), min(ay_), max(ay_))
        else: span = "no step in the picture"
        print("   (d) %s, %s: rays with no other caster of \"head\": %d, carried on to 1.65 m from the light; %s" % (name, ru, len(sole[ru]), span))
        print("      of the %d px that differ outside the box, px that hold a step of such a ray: %d | rays that cross at least one of those px: %d | the steps inside those px: world height %s m, distance from the eye %s m"
              % (len(DP), len(got), nray, "%.3f to %.3f" % (min(hy), max(hy)) if hy else "none", "%.3f to %.3f" % (min(hz), max(hz)) if hz else "none"))
        print("      for a like count: px that hold a step in the block x %d..%d, y %d..%d: %d of %d | in the same block 12 px to the left: %d | 12 px to the right: %d"
              % (bx0, bx1, by0, by1, len(blocks[0]), (bx1 - bx0 + 1) * (by1 - by0 + 1), len(blocks[-12]), len(blocks[12])))
        if got: print("      the px that hold a step, with the count of rays: %s" % "; ".join("%d, %d: %d" % (p_[0], p_[1], got[p_]) for p_ in sorted(got)))
TOP = np.array([0 + -1 * 0.76, 2.6 - (2.6 - (1.53 + 0.08)) + 0.9, 0 + 0 * 0.76]); TGT = np.array([0 + -1 * 0.88, 1.03, 0 + 0 * 0.88]); aim = (TGT - TOP) / np.linalg.norm(TGT - TOP)
near = np.linalg.norm(Pw - eye, axis=1); low = (q[:, 0] >= bx0 - 20) & (q[:, 0] <= bx1 + 20) & (q[:, 1] >= 400)
print("   for scale: the rows of \"head\" lie %.3f to %.3f m from the eye and at a world height of %.3f to %.3f m; its rows drawn at the seat in x %d..%d below y 400: %d rows, to y %.1f, %s m from the eye"
      % (near.min(), near.max(), Pw[:, 1].min(), Pw[:, 1].max(), bx0 - 20, bx1 + 20, int(low.sum()), float(q[low, 1].max()) if low.any() else -1, "%.3f to %.3f" % (near[low].min(), near[low].max()) if low.any() else "none"))
light(TOP, "VINCE'S TOP LIGHT (its place by file)", aim)
print("ended in %.1f s | root free %d MB, /dev/shm %d MB" % (time.time() - t00, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
