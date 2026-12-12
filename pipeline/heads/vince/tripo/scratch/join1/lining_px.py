# lining_px.py -- the px read of the lead's B7163 (3); its rules and bars (B1, B2) are lining_draw_words.txt and its note 1, pushed before
# this file was written. It reads the twelve stills of the two starts and their geo.json under /dev/shm/join1/lining_stills and the two
# placed head files (for the head's parts and triangle list), all for reading only; it writes no file and draws nothing; it prints.
# The rules are MY OWN. No line of this print is cut. The film file is 9,989,532 B (spare 10,468 B) and is not touched.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/lining_px.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 240; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("lining_px.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
S = "/dev/shm/join1/lining_stills"; W, H = 1280, 720; SIDES = ("placed", "lining29", "lining57"); RUNG = {"placed": "10, 2, 2 (placed)", "lining29": "29, 7, 7", "lining57": "57, 14, 14"}
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
still = lambda t, s, v: "%s/%s_%s/vince_%s_%s_laugh_t60.png" % (S, t, s, t, v)
def lay(tris, ndc, side, det, zbuf, own, code):
    """tris (n,3) point numbers, ndc (m,3): every triangle laid on the px grid, the nearest at a px's middle wins; returns the count laid, dropped for its back, dropped for a point outside the depth's range"""
    X = (ndc[:, 0] + 1) * (W / 2); Y = (1 - ndc[:, 1]) * (H / 2); Z = ndc[:, 2]; laid = back = out = 0
    a = ndc[tris]; area = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 2, 0] - a[:, 0, 0]) * (a[:, 1, 1] - a[:, 0, 1]); front = area * det > 0
    okz = np.isfinite(a).all(axis=(1, 2)) & (np.abs(a[:, :, 2]) <= 1).all(axis=1)
    for k in range(len(tris)):
        if not okz[k]: out += 1; continue
        if area[k] == 0 or (side == 0 and not front[k]) or (side == 1 and front[k]): back += 1; continue
        i0, i1, i2 = tris[k]; x0, y0, x1, y1, x2, y2 = X[i0], Y[i0], X[i1], Y[i1], X[i2], Y[i2]
        ja = max(int(np.ceil(min(x0, x1, x2) - 0.5)), 0); jb = min(int(np.floor(max(x0, x1, x2) - 0.5)), W - 1); ia = max(int(np.ceil(min(y0, y1, y2) - 0.5)), 0); ib = min(int(np.floor(max(y0, y1, y2) - 0.5)), H - 1)
        if ja > jb or ia > ib: continue
        px = np.arange(ja, jb + 1) + 0.5; py = (np.arange(ia, ib + 1) + 0.5)[:, None]; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if d == 0: continue
        w1 = ((px - x0) * (y2 - y0) - (x2 - x0) * (py - y0)) / d; w2 = ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0)) / d; w0 = 1 - w1 - w2
        z = w0 * Z[i0] + w1 * Z[i1] + w2 * Z[i2]; zb = zbuf[ia:ib + 1, ja:jb + 1]; hit = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (z < zb)
        if hit.any(): zb[hit] = z[hit]; own[ia:ib + 1, ja:jb + 1][hit] = code[k]; laid += 1
    return laid, back, out
def grow(m):
    g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; h = g.copy(); h[:, 1:] |= g[:, :-1]; h[:, :-1] |= g[:, 1:]; return h
ROWS = []
for tier, path in (("rough", "public/assets/men/vince-head.rough.glb"), ("film", "public/assets/men/vince-head.film.glb")):
    g = M.load(path); h = g["head"]; part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); tp = part[T]
    five = (tp == 5).any(axis=1); inner = ((tp >= 1) & (tp <= 5)).any(axis=1)
    print("TIER %s | the placed file %s | sha256 %s | the head: %d points, %d triangles (list's length %d, sum %d) | triangles with a point of part 5: %d; with a point of parts 1 to 5: %d" % (tier, path, sha(path), len(part), len(T), T.size, int(T.sum()), int(five.sum()), int(inner.sum())))
    for view in ("close", "seat"):
        files = dict((s, still(tier, s, view)) for s in SIDES); miss = [f for f in files.values() if not os.path.isfile(f) or not os.path.isfile(f + ".geo.json")]
        print("  VIEW %s" % view)
        if miss: print("    NOT READ: not there: %s" % ", ".join(miss)); ROWS.append((tier, view, None)); continue
        G = dict((s, json.load(open(files[s] + ".geo.json"))) for s in SIDES)
        if any("error" in G[s] for s in SIDES): print("    NOT READ: a geo.json holds an error: %s" % "; ".join(str(G[s].get("error")) for s in SIDES)); ROWS.append((tier, view, None)); continue
        geo = G["lining29"]; hm = [m for m in geo["meshes"] if m["name"] == "head"]
        same = len(hm) == 1 and hm[0]["points"] == len(part) and hm[0]["indexCount"] == T.size and hm[0]["indexSum"] == int(T.sum())
        print("    the page's head mesh is the file's by its points' count, its triangle list's length and sum (%s): %s" % (", ".join("%d %d %d" % (m["points"], m["indexCount"], m["indexSum"]) for m in hm), "YES" if same else "NO"))
        if not same: print("    THE MAP IS NOT READ, and so are B1 and B2 for this view."); ROWS.append((tier, view, None)); continue
        far = 0.0
        for s in ("placed", "lining57"):
            for m, m2 in zip(geo["meshes"], G[s]["meshes"]):
                a = np.array(m["ndc"], float).reshape(-1, 3); b = np.array(m2["ndc"], float).reshape(-1, 3)
                far = max(far, float(np.abs((a[:, :2] - b[:, :2]) * np.array([W / 2, H / 2])).max())) if a.shape == b.shape and m["name"] == m2["name"] else 9e9
        print("    the points' places of the placed and the lining57 runs against the lining29 run's, every mesh: greatest difference %.4f px (agree to 0.01 px: %s)" % (far, "YES" if far <= 0.01 else "NO"))
        zbuf = np.full((H, W), np.inf); own = np.zeros((H, W), np.int16); said = []
        # own's codes: 0 nothing under vince_head; 1 the head, no point of parts 1 to 5; 2 the head, a point of parts 1 to 4 and none of 5; 3 the head, a point of part 5; 10 and up: another mesh
        for mi, m in enumerate(geo["meshes"]):
            ndc = np.array(m["ndc"], float).reshape(-1, 3)
            if m["name"] == "head": tris = T; code = np.where(five, 3, np.where(inner, 2, 1)).astype(np.int16)
            else: tris = np.array(m["index"] or [], np.int64).reshape(-1, 3); code = np.full(len(tris), 10 + mi, np.int16)
            if not m.get("visible", True): said.append("%s: not visible, not laid" % m["name"]); continue
            side = m["side"] if m["side"] in (0, 1, 2) else 2; l, b, o = lay(tris, ndc, side, m["det"], zbuf, own, code)
            said.append("%s (code %s, side %s, %d triangles: %d nearest at a px when laid, %d dropped for their back or no area, %d dropped for a point outside the depth's range)" % (m["name"], "1 to 3" if m["name"] == "head" else str(10 + mi), m["side"], len(tris), l, b, o))
        print("    the map's meshes: %s" % "; ".join(said))
        shows5 = own == 3; opening = (own == 2) | (own == 3); dist = np.full((H, W), 99, np.int16); cur = shows5.copy(); dist[cur] = 0
        for r in range(1, 6):
            nxt = grow(cur); dist[nxt & ~cur] = r; cur = nxt
        print("    the map: px that show part 5: %d | px of the mouth's opening: %d | px the head wins: %d | px another mesh under vince_head wins: %d | px where nothing under vince_head stands: %d" % (int(shows5.sum()), int(opening.sum()), int(((own >= 1) & (own <= 3)).sum()), int((own >= 10).sum()), int((own == 0).sum())))
        if shows5.any():
            ys, xs = np.nonzero(shows5); print("    the px that show part 5 lie in x %d to %d, y %d to %d" % (xs.min(), xs.max(), ys.min(), ys.max()))
        P = dict((s, np.asarray(Image.open(files[s]).convert("RGB")).astype(np.int16)) for s in SIDES); L = dict((s, 0.2126 * P[s][:, :, 0] + 0.7152 * P[s][:, :, 1] + 0.0722 * P[s][:, :, 2]) for s in SIDES)
        for s in SIDES: print("    still %s | %d B | sha256 %s | %d x %d" % (files[s], os.path.getsize(files[s]), sha(files[s]), P[s].shape[1], P[s].shape[0]))
        BANDS = (("0 px (shows part 5)", dist == 0), ("1 px", dist == 1), ("2 px", dist == 2), ("3 to 5 px", (dist >= 3) & (dist <= 5)), ("6 px or more", dist >= 6))
        prev = None
        for s in SIDES:
            dk = [int((opening & (L[s] < t)).sum()) for t in (16, 32, 48)]; mean = float(L[s][opening].mean()) if opening.any() else float("nan")
            line = "    %s (%s): the mouth's opening %d px; dark px of it at under 16: %d, under 32: %d, under 48: %d; its mean of the sum: %.2f" % (s, RUNG[s], int(opening.sum()), dk[0], dk[1], dk[2], mean)
            if s == "placed": print(line); prev = dk[1]; continue
            d = np.abs(P[s] - P["placed"]); ch = d.max(axis=2) >= 1; step = d.max(axis=2); farpx = ch & (dist >= 3)
            b1 = int(farpx.sum()) == 0; b2 = dk[1] <= prev
            print(line); print("      px that change against the placed still: %d in all | by their distance from part 5: %s" % (int(ch.sum()), "; ".join("%s: %d px, greatest step of a channel %d" % (nm, int((ch & mk).sum()), int(step[ch & mk].max()) if (ch & mk).any() else 0) for nm, mk in BANDS)))
            if farpx.any():
                ys, xs = np.nonzero(farpx); o = own[farpx]
                print("      the px that change at 3 px or more lie in x %d to %d, y %d to %d; what wins at their middles by the map: nothing under vince_head %d, the head with no point of parts 1 to 5 %d, the head with a point of parts 1 to 4 %d, another mesh under vince_head %d" % (xs.min(), xs.max(), ys.min(), ys.max(), int((o == 0).sum()), int((o == 1).sum()), int((o == 2).sum()), int((o >= 10).sum())))
            print("      B1 (px that change at 3 px or more from every px that shows part 5: %d; asked 0): %s | B2 (dark px of the opening at under 32: %d against %d of the step before; asked not over it): %s" % (int(farpx.sum()), "MET" if b1 else "NOT MET", dk[1], prev, "MET" if b2 else "NOT MET"))
            ROWS.append((tier, view, (s, int(farpx.sum()), b1, dk[1], prev, b2))); prev = dk[1]
print("THE EIGHT CELLS:")
for tier, view, r in ROWS:
    if r is None: print("  %s %s: NOT READ" % (tier, view))
    else: print("  %s %s %s (%s): B1 %d px: %s | B2 %d against %d: %s" % (tier, view, r[0], RUNG[r[0]], r[1], "MET" if r[2] else "NOT MET", r[3], r[4], "MET" if r[5] else "NOT MET"))
print("ended in %.1f s. No file was written; nothing was made or drawn. Nothing is said here on how a still reads to the eye." % (time.time() - t00))
