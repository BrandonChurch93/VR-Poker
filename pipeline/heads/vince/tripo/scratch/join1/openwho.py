# openwho.py -- ONE read-only run granted by the lead's B7196 (4); its rule, forecast and bound are openwho_words.txt (commit 31dc40a5), pushed
# before this file was written. It reads my four stills of the placed pair with their geo.json, lining_px.print.txt (for the control) and
# the two placed head files, all for reading only; it writes no file, makes nothing, draws nothing; it prints. No list is cut.
# The function lay is lining_px.py's own (commit 76f057b0), line for line. The film file, 9,989,532 B (spare 10,468 B), is read only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/openwho.py        (cwd = the clone)
import sys, os, re, time, shutil, signal, hashlib, json
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 20; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("openwho.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
S = "/dev/shm/join1/lining_stills"; W, H = 1280, 720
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
CTRL = [tuple(int(x) for x in m) for m in re.findall(r"placed \(10, 2, 2 \(placed\)\): the mouth's opening (\d+) px; dark px of it at under 16: (\d+), under 32: (\d+), under 48: (\d+);", open("/dev/shm/join1/lining_px.print.txt").read())]
print("the control's lines read in lining_px.print.txt (rough close, rough seat, film close, film seat; opening, under 16, under 32, under 48): %s" % CTRL)
def counts(m, L):
    n = int(m.sum()); v = L[m]
    return (n, int((v < 16).sum()), int(((v >= 16) & (v < 32)).sum()), int(((v >= 32) & (v < 48)).sum()), int((v >= 48).sum()), float(v.mean()) if n else float("nan"))
FMT = "%d px | under 16: %d | 16 to under 32: %d | 32 to under 48: %d | 48 and over: %d | mean of the sum %.2f"
CTL_OK = []; BAND = None; ci = 0
for tier, path in (("rough", "public/assets/men/vince-head.rough.glb"), ("film", "public/assets/men/vince-head.film.glb")):
    g = M.load(path); h = g["head"]; nd = h["node"]; part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); tp = part[T]
    name_of = dict((int(v), k) for k, v in nd["extras"]["partNumbers"].items())
    bl = (nd.get("extras") or {}).get("skinBehindTheLips"); behind = np.zeros(len(part), bool)
    if isinstance(bl, list) and all(isinstance(x, int) for x in bl): behind[np.asarray(bl, int)] = True; print("TIER %s | %s | sha256 %s | %d points, %d triangles | extras.skinBehindTheLips names %d points" % (tier, path, sha(path), len(part), len(T), int(behind.sum())))
    else: print("TIER %s | %s | sha256 %s | %d points, %d triangles | extras.skinBehindTheLips is not a list of point numbers on the head's node: W4 NOT READ" % (tier, path, sha(path), len(part), len(T)))
    inner = ((tp >= 1) & (tp <= 5)).any(axis=1); kinds = []; code = np.ones(len(T), np.int16)
    for k in np.nonzero(inner)[0]:
        nm = "+".join(str(x) for x in sorted(set(int(x) for x in tp[k])))
        if nm not in kinds: kinds.append(nm)
        code[k] = 100 + kinds.index(nm)
    code[~inner & (tp == 0).all(axis=1) & behind[T].any(axis=1)] = 2
    print("  the kinds among the head's triangles that hold a point of parts 1 to 5 (W2), with their triangles: %s | all-skin triangles with a point of skinBehindTheLips (W4): %d" % ("; ".join("%s: %d" % (nm, int((code == 100 + i).sum())) for i, nm in sorted(enumerate(kinds), key=lambda e: e[1])), int((code == 2).sum())))
    for view in ("close", "seat"):
        f = still(tier, "placed", view); want = CTRL[ci] if ci < len(CTRL) else None; ci += 1
        print("  VIEW %s | still %s | %d B | sha256 %s" % (view, f, os.path.getsize(f), sha(f)))
        geo = json.load(open(f + ".geo.json")); hm = [m for m in geo["meshes"] if m["name"] == "head"]
        same = len(hm) == 1 and hm[0]["points"] == len(part) and hm[0]["indexCount"] == T.size and hm[0]["indexSum"] == int(T.sum())
        print("    the page's head mesh is the file's by its points' count, its triangle list's length and sum: %s" % ("YES" if same else "NO"))
        if not same: print("    THE MAP IS NOT READ for this view."); CTL_OK.append(False); continue
        zbuf = np.full((H, W), np.inf); own = np.zeros((H, W), np.int16)
        for mi, m in enumerate(geo["meshes"]):
            ndc = np.array(m["ndc"], float).reshape(-1, 3)
            if m["name"] == "head": tris = T; cd = code
            else: tris = np.array(m["index"] or [], np.int64).reshape(-1, 3); cd = np.full(len(tris), 50 + mi, np.int16)
            if not m.get("visible", True): continue
            side = m["side"] if m["side"] in (0, 1, 2) else 2; lay(tris, ndc, side, m["det"], zbuf, own, cd)
        img = np.asarray(Image.open(f).convert("RGB")).astype(np.int16); L = 0.2126 * img[:, :, 0] + 0.7152 * img[:, :, 1] + 0.0722 * img[:, :, 2]
        opening = own >= 100; c = counts(opening, L); got = (c[0], c[1], c[1] + c[2], c[1] + c[2] + c[3]); ok = want is not None and got == want; CTL_OK.append(ok)
        print("    THE OPENING: " + FMT % c)
        print("    W3 the control: opening, under 16, under 32, under 48 here %s against lining_px.print.txt's %s: %s" % (got, want, "equal" if ok else "NOT EQUAL"))
        tot = 0; rows = {}
        for i, nm in sorted(enumerate(kinds), key=lambda e: e[1]):
            ck = counts(own == 100 + i, L); rows[nm] = ck; tot += ck[0]
            print("      kind %-5s (%s): " % (nm, " + ".join(name_of.get(int(x), "no name") for x in nm.split("+"))) + FMT % ck)
        print("      the kinds' px add to %d; the opening's px %d: %s" % (tot, c[0], "equal" if tot == c[0] else "NOT EQUAL"))
        print("    W4, not of the opening: px won by an all-skin triangle with a point of skinBehindTheLips: " + FMT % counts(own == 2, L))
        if tier == "film" and view == "seat": BAND = (c[2], sum(rows[k][2] for k in rows if k in ("3", "4", "3+4")), sum(rows[k][2] for k in rows if k in ("1", "2")))
print("THE FORECAST, line by line:")
print("    the control is equal in all four stills: %s (%d of %d)" % ("HELD" if len(CTL_OK) == 4 and all(CTL_OK) else "NOT HELD", sum(CTL_OK), len(CTL_OK)))
if BAND is None: print("    the film seat still's px from 16 to under 32: NOT READ")
else:
    print("    of the film seat still's %d px from 16 to under 32, over half lie on the kinds 3, 4 and 3+4 together: %s (%d) | under a quarter on 1 and 2 together: %s (%d)" % (BAND[0], "HELD" if 2 * BAND[1] > BAND[0] else "NOT HELD", BAND[1], "HELD" if 4 * BAND[2] < BAND[0] else "NOT HELD", BAND[2]))
print("ended in %.1f s. No file was written; nothing was made or drawn." % (time.time() - t00))
