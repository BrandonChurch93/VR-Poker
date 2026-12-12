"""join1_ray2.py -- A SECOND SUM of the trial "join 1" (join1_ray2_words.txt, pushed before this tool existed; the lead's B6712 (4)).
The same pose, light's place and 5,742 rays as join1_ray_top.py, on the STANDING film head's list, BACKS ALONE (three's rule): for every ray
how many triangles of "head" that turn their back to Vince's top light it crosses, joining and other; on the rays whose back faces are joining
triangles alone, what casts, by name; the same count with the 87 joining triangles left out of the list (the trial's file is NOT opened).
From the stills (draw 3, the trial, against draw 4, the standing head; seat, tick 60): for each px that differs, whether the trial is lighter
or darker, and whether the px holds a step of one of those rays carried on to 1.65 m from the light in steps of 0.25 mm.
Reads files alone (the standing head, the laugh still's json, the fourth draw's weights.jsonl, two stills); writes nothing but its print."""
import sys, json, math, shutil, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
print("join1_ray2.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
glb = "public/assets/men/vince-head.film.glb"; laugh = "/tmp/vh/pw/laugh.film.json"; O = "/dev/shm/join1"
g = M.load(glb); h = g["head"]; j = g["json"]; at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]
P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); part = np.asarray(h["part"]).astype(int); UV = np.asarray(g["acc"](at["TEXCOORD_0"])).astype(float)
DA = np.stack([np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]); N = len(P0); names = list(h["names"]); num = h["node"]["extras"]["partNumbers"]; sk = num["skin"]; mi = num["mouth_interior"]; pname = {v: k for k, v in num.items()}
uq, cn = np.unique(UV, axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; parked = (np.abs(UV - top) < 1e-9).all(1); hid = (part == sk) & parked
JM = hid[T0].any(1) & (part[T0] == mi).any(1); JI = np.nonzero(JM)[0]
print("the standing film head %s: rows %d, triangles %d | the joining triangles by the rule of join1_make.py: %d (the words: 87): %s" % (glb, N, len(T0), len(JI), "YES" if len(JI) == 87 else "NO"))
if len(JI) != 87: print("STOP: the count of the joining triangles is not the words'."); sys.exit(4)
dlg = json.load(open(laugh)); Ml = np.array(dlg["world"], float).reshape(4, 4).T; w = dict(dlg["shapes"])
D_ = np.zeros((N, 3))
for k_, v in w.items():
    if v and k_ in names: D_ += v * DA[names.index(k_)]
Pw = (P0 + D_) @ Ml[:3, :3].T + Ml[:3, 3]
WP, HP = 1280, 720; eye = np.array([0, 1.25, 0.898]); fw = np.array([-0.859, 1.23, 0]) - eye; fw /= np.linalg.norm(fw); rr = np.cross(fw, [0, 1, 0]); rr /= np.linalg.norm(rr); uu_ = np.cross(rr, fw); tt_ = math.tan(math.radians(70) / 2)
def px(Q):
    v = Q - eye; Z = v @ fw; Zs = np.where(Z > 1e-9, Z, 1.0); return np.stack([(v @ rr / Zs / (tt_ * WP / HP) + 1) / 2 * WP, (1 - v @ uu_ / Zs / tt_) / 2 * HP], -1), Z
q, Z = px(Pw); line = None
for ln in open(O + "/S_film/weights.jsonl"):
    d_ = json.loads(ln)
    if d_["cell"].endswith("seat_laugh_t60.png"): line = d_
four = line["foldRead"]["fourPx"]; dist = [float(np.hypot(q[int(r_), 0] - v[0], q[int(r_), 1] - v[1])) for r_, v in four.items()]
print("######## (a) THE POSE: %s (the page's laugh still, 60 ticks into the laugh by the file's own words) | CONTROL: the seat px of rows %s by this pose against the page's own read in the fourth draw (tick %s): the greatest distance %.2f px (forecast: within 0.05 px)"
      % (laugh, ", ".join(sorted(four, key=int)), line.get("tick"), max(dist)))
# ---------------------------------------------------------------- (b) the rays on the standing list, backs alone
V0 = Pw[T0[:, 0]]; E1 = Pw[T0[:, 1]] - V0; E2 = Pw[T0[:, 2]] - V0; Nn = np.cross(E1, E2); live = np.linalg.norm(Nn, axis=1) > 1e-14
bary = [(a_ / 10.0, b_ / 10.0) for a_ in range(11) for b_ in range(11 - a_)]
L = np.array([0 + -1 * 0.76, 2.6 - (2.6 - (1.53 + 0.08)) + 0.9, 0 + 0 * 0.76]); f = Pw.mean(0) - L; f /= np.linalg.norm(f); ax = np.array([0, 0, 1.0]) if abs(f[1]) > 0.9 else np.array([0, 1.0, 0]); r = np.cross(f, ax); r /= np.linalg.norm(r); u = np.cross(r, f)
vv = Pw - L; z = vv @ f; assert (z > 0).all(); UL = np.stack([vv @ r / z, vv @ u / z], 1); tri = UL[T0]; mn = tri.min(1); mx = tri.max(1); back = (Nn * (V0 - L)).sum(1) > 0
rays = 0; none = 0; jonly = []; withother = 0; casts = {}; perray = {}; own_back_jonly = 0
for k in JI:
    if not live[k]: continue
    for a_, b_ in bary:
        s = V0[k] + a_ * E1[k] + b_ * E2[k]; d = s - L; ts = float(np.linalg.norm(d)); d = d / ts; rays += 1
        zz = (s - L) @ f; p2 = np.array([(s - L) @ r / zz, (s - L) @ u / zz]); e = 1e-7
        cand = np.nonzero(live & (mn[:, 0] <= p2[0] + e) & (mx[:, 0] >= p2[0] - e) & (mn[:, 1] <= p2[1] + e) & (mx[:, 1] >= p2[1] - e))[0]
        e1 = E1[cand]; e2 = E2[cand]; pv = np.cross(d, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
        tv = L - V0[cand]; qv = np.cross(tv, e1); aa = (tv * pv).sum(1) * inv; bb = (qv @ d) * inv; t_ = (e2 * qv).sum(1) * inv
        hit = good & (aa >= -1e-9) & (bb >= -1e-9) & (aa + bb <= 1 + 1e-9) & (t_ > 0) & back[cand]; hj = cand[hit & JM[cand]]; ho = cand[hit & ~JM[cand]]
        if len(ho): withother += 1
        elif len(hj):
            jonly.append((d, ts)); perray[len(hj)] = perray.get(len(hj), 0) + 1; own_back_jonly += int(k in hj.tolist())
            for c_ in hj.tolist(): casts[c_] = casts.get(c_, 0) + 1
        else: none += 1
print("######## (b) VINCE'S TOP LIGHT at %.3f, %.3f, %.3f, BACKS ALONE, the STANDING head's list | rays %d" % (L[0], L[1], L[2], rays))
print("   rays with a back face of \"head\" that is no joining triangle: %d | rays whose back faces of \"head\" are JOINING TRIANGLES ALONE: %d (the first sum: 90) | rays with NO back face of \"head\" at all: %d | the three together %d"
      % (withother, len(jonly), none, withother + len(jonly) + none))
print("   with the 87 joining triangles left out of the list (the trial's list by the make's print; the trial's file is not opened here): rays with NO back face of \"head\" at all: %d" % (none + len(jonly)))
print("   on the %d rays of joining triangles alone: joining back faces on a ray: %s | the ray's own triangle is among them on %d rays"
      % (len(jonly), "; ".join("%d on %d rays" % (n_, perray[n_]) for n_ in sorted(perray)), own_back_jonly))
print("   WHAT CASTS there, each joining triangle that is a back face on such a ray: %d triangles" % len(casts))
for c_ in sorted(casts):
    rw = T0[c_]; print("      triangle %d of the list: rows %s | parts %s | area %.4f mm2 | on %d of those rays | its rows at the seat: %s"
                       % (c_, ", ".join(str(int(x_)) for x_ in rw), ", ".join("%s%s" % (pname.get(int(part[x_]), "?"), " (hidden: at the parked picture place)" if hid[x_] else "") for x_ in rw), 0.5 * float(np.linalg.norm(Nn[c_])) * 1e6, casts[c_], "; ".join("%.1f, %.1f" % (q[x_, 0], q[x_, 1]) for x_ in rw)))
# ---------------------------------------------------------------- (c) the stills
x0, x1, y0, y1 = 599, 663, 355, 382; n60 = "vince_film_seat_laugh_t60.png"
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(int)
A = rd(O + "/S_film/" + n60); B = rd(O + "/T_film/" + n60); dtn = np.abs(B - A).max(2); ys, xs = np.nonzero(dtn); step = set()
for d, ts in jonly:
    t = np.arange(ts, 1.65, 0.00025); pts = L + t[:, None] * d; qq, ZZ = px(pts); ok = (ZZ > 1e-9) & (qq[:, 0] >= 0) & (qq[:, 0] < WP) & (qq[:, 1] >= 0) & (qq[:, 1] < HP)
    step |= set(zip(np.floor(qq[ok, 0]).astype(int).tolist(), np.floor(qq[ok, 1]).astype(int).tolist()))
lum = np.array([0.2126, 0.7152, 0.0722]); rows_ = []; tally = {}
for x, y in sorted(zip(xs.tolist(), ys.tolist())):
    a = A[y, x]; b = B[y, x]; dl = float((b - a) @ lum); dc = b - a; way = "LIGHTER" if dl > 0 else ("DARKER" if dl < 0 else "THE SAME BRIGHTNESS"); allw = bool((dc >= 0).all() or (dc <= 0).all())
    inb = x0 <= x <= x1 and y0 <= y <= y1; hs = (x, y) in step; key = ("inside the box" if inb else "outside the box", "holds a step" if hs else "no step"); tally.setdefault(key, {}); tally[key][way] = tally[key].get(way, 0) + 1
    rows_.append("%d, %d (%s; %s): standing %d %d %d, trial %d %d %d, brightness %+.2f, %s%s" % (x, y, "in" if inb else "OUT", "step" if hs else "no step", a[0], a[1], a[2], b[0], b[1], b[2], dl, way, "" if allw else " (the channels go two ways)"))
print("######## (c) THE STILLS, seat tick 60: draw 3 (the trial) against draw 4 (the standing head): px that differ %d; brightness = 0.2126 R + 0.7152 G + 0.0722 B, the trial's less the standing head's, levels of 255" % len(xs))
for key in sorted(tally): print("   %s, %s: %s" % (key[0], key[1], "; ".join("%s %d" % (w_, tally[key][w_]) for w_ in sorted(tally[key]))))
out_ = [k_ for k_ in tally if k_[0] == "outside the box"]; tot = {}
for k_ in out_:
    for w_, n_ in tally[k_].items(): tot[w_] = tot.get(w_, 0) + n_
print("   outside the box in all: %s" % "; ".join("%s %d" % (w_, tot[w_]) for w_ in sorted(tot)))
print("   each px, all %d: %s" % (len(rows_), " | ".join(rows_)))
print("ended in %.1f s | root free %d MB, /dev/shm %d MB" % (time.time() - t00, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
