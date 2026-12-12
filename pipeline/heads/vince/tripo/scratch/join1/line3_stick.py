"""line3_stick.py -- ONE READ BY FILE (line3_stick_words.txt, pushed before this tool existed): the toothpick's own mesh on the standing
film and rough files, its middle line and outer end, and by the kept log's eight cells the drawing back of the outer end that would
leave row 540's length inside its bar. No make, no draw, no test run. It writes nothing but its print. Ends itself at 60 s."""
import sys, os, re, json, time, math, signal, shutil, hashlib, resource
signal.alarm(60); t00 = time.time()
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
gb = lambda p: (lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest())(open(p, "rb").read())
LOG = "/tmp/vh/rest0/rest0.85a2bb58.log"; FILES = (("film", "public/assets/men/vince-head.film.glb"), ("rough", "public/assets/men/vince-head.rough.glb"))
print("line3_stick.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
txt = open(LOG).read(); CELLS = {}; POSE = None
for tier, cell, wd, sh, f2, sl in re.findall(r"Vince's (film|rough) head, (laugh|rest|scowl|sideEye): .*?the mouth ([\d.]+) mm wide as the seat sees it; .*?its length outside the lips ([\d.]+) \(F2 ([\d.]+)\), its slope ([\d.]+) degrees", txt):
    CELLS.setdefault((tier, cell), (float(wd), float(sh), float(f2), float(sl)))
mp = re.search(r"OWN_POSE\.Vince: moved by \(([-\d.]+), ([-\d.]+), ([-\d.]+)\) mm, turned ([-\d.]+) degrees about z", txt)
off = np.array([float(mp.group(k_)) for k_ in (1, 2, 3)]) / 1000.0; turn = math.radians(float(mp.group(4)))
print("######## (0) THE KEPT LOG %s (blob %s): cells read from it %d (8 looked for) | the pose it names: moved by (%.2f, %.2f, %.2f) mm, turned %.1f degrees about z (STATED by that log; the game's pose today is not read)"
      % (LOG, gb(LOG), len(CELLS), off[0] * 1000, off[1] * 1000, off[2] * 1000, math.degrees(turn)))
ACR = {}; okc = True
for tier, p in FILES:
    g = M.load(p); d = g["toothpick"]; nd = d["node"]; P = np.asarray(d["P"], float); T = np.asarray(d["T"]); tr = np.array(nd.get("translation", [0, 0, 0]), float)
    ntg = len(d.get("targets", [])); c = math.cos(turn); s = math.sin(turn); Q = P.copy(); Q[:, 0] = c * P[:, 0] - s * P[:, 1]; Q[:, 1] = s * P[:, 0] + c * P[:, 1]
    print("######## (1) %s: %s | %d B | blob %s | the toothpick: rows %d, triangles %d | its node: place (%.2f, %.2f, %.2f) mm, a turn of its own: %s, a scale: %s | shapes of its own: %d%s"
          % (tier.upper(), p, os.path.getsize(p), gb(p), len(P), len(T), tr[0] * 1000, tr[1] * 1000, tr[2] * 1000, "YES" if "rotation" in nd else "NO", "YES" if "scale" in nd else "NO", ntg, (" (" + ", ".join(d["names"]) + ")") if ntg else ""))
    for say, X, at in (("as the file lays it", P, tr), ("at the kept log's pose", Q, tr + off)):
        mid = X.mean(0); V = X - mid; w_, v_ = np.linalg.eigh(V.T @ V); dr = v_[:, -1]; t = V @ dr; lo = float(t.min()); hi = float(t.max())
        e0 = mid + lo * dr + at; e1 = mid + hi * dr + at
        if abs(e0[0]) > abs(e1[0]): dr = -dr; t = -t; lo, hi = -hi, -lo; e0, e1 = e1, e0
        rad = float(np.linalg.norm(V - np.outer(t, dr), axis=1).max()); acr = float(math.hypot(dr[0], dr[1])); slope = math.degrees(math.atan2(abs(dr[1]), abs(dr[0])))
        print("   %s: the middle line's way (%.3f, %.3f, %.3f) | length %.2f mm | greatest radius %.2f mm | inner end (%.2f, %.2f, %.2f) mm, outer end (%.2f, %.2f, %.2f) mm in the head's space | seen from the head's front: slope %.1f degrees, the share of its length across the picture %.3f"
              % (say, dr[0], dr[1], dr[2], (hi - lo) * 1000, rad * 1000, e0[0] * 1000, e0[1] * 1000, e0[2] * 1000, e1[0] * 1000, e1[1] * 1000, e1[2] * 1000, slope, acr))
    ACR[tier] = acr; ts = np.round((hi - t) * 1000, 1); pl = sorted(set(ts.tolist()))
    print("   where its rows stand along the line, mm back from the outer end (rounded to 0.1 mm), rows at each: %s%s | places: %d | rows within 0.5 mm of the outer end: %d, within 2.0 mm: %d, within 10.0 mm: %d"
          % ("; ".join("%.1f: %d" % (v, int((ts == v).sum())) for v in pl[:24]), " ... (the first 24 of %d places shown; HERE THE LIST IS CUT)" % len(pl) if len(pl) > 24 else "", len(pl), int((ts <= 0.5).sum()), int((ts <= 2.0).sum()), int((ts <= 10.0).sum())))
    if tier == "film":
        ls_ = CELLS[("film", "laugh")][3]; okc = abs(slope - ls_) <= 3.0
        print("   CONTROL: the slope from the front at the kept log's pose %.1f degrees against the log's %.1f at the film's laugh: within 3.0: %s" % (slope, ls_, "YES" if okc else "NO"))
print("######## (2) THE EIGHT CELLS of the kept log (its rest cell is the page's rest)%s: the cell | the mouth's width as the seat sees it, mm | the share, F2's | outside the bar by, mm across the picture | bears before the other side, mm across | the same two along the stick" % ("" if okc else " -- THE CONTROL DOES NOT HOLD: NOT TO BE USED"))
need = []; bear = []
for tier in ("film", "rough"):
    for cell in ("laugh", "rest", "scowl", "sideEye"):
        wd, sh, f2, sl = CELLS[(tier, cell)]; over = sh - f2; n_ = max(0.0, over - 0.06) * wd; b_ = (over + 0.06) * wd; need.append((n_ / ACR[tier], tier, cell)); bear.append((b_ / ACR[tier], tier, cell))
        print("   %s %s | %.2f | %.3f, %.3f (over by %+.3f; inside the bar now: %s) | %.2f | %.2f | %.2f, %.2f" % (tier, cell, wd, sh, f2, over, "YES" if abs(over) <= 0.06 else "NO", n_, b_, n_ / ACR[tier], b_ / ACR[tier]))
nmx = max(need); bmn = min(bear)
print("   THE LEAST drawing back of the outer end that leaves all eight inside: %.2f mm along the stick (set by %s %s) | THE GREATEST: %.2f mm (set by %s %s) | a length that serves all eight exists: %s | at 4.0 mm, cells still outside: %s"
      % (nmx[0], nmx[1], nmx[2], bmn[0], bmn[1], bmn[2], "YES" if nmx[0] <= bmn[0] else "NO", ", ".join("%s %s" % (a_[1], a_[2]) for a_ in need if a_[0] > 4.0) or "none"))
print("   from the seat at the least: %.2f mm across the picture on film, %.2f on rough (times the table's 0.465 and 0.470 px a mm: %.1f and %.1f px)" % (nmx[0] * ACR["film"], nmx[0] * ACR["rough"], nmx[0] * ACR["film"] * 0.465, nmx[0] * ACR["rough"] * 0.470))
signal.alarm(0)
print("######## ended in %.1f s (the alarm stood at 60 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
