# fold2c_fan.py <the pushed list of read C> [a file of further moves: "point mm" a line, laid on top of form C] -- ON PAPER, the
# lead's B6325 (3) and, with the second word, (4)'s one further form. In memory alone: no film, no head file, nothing written but the
# print. It carries fold2_three_reads_3.py WHOLE (which stays as pushed) as its read C, with lines added: the further moves (if any)
# are laid on the list after the list is found the tool's own; the laugh's points with the form laid are kept; and after the
# carried tool's line-8 line, fan_report() prints the triangles at 5982 and at every band point whose side of 20 degrees differs.
# Every line under "== C." is the form's (form C, or form C with the further moves), though the carried words still say C.
# Words and forecast: fold2c_fan_words.txt, pushed first. Moves are read along the head file's own y (the carrier lays y alone).
import sys, os, shutil
sys.dont_write_bytecode = True
LF = os.path.abspath(sys.argv[1]); XF = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else ""
R3 = "/dev/shm/fold2_sheet/fold2_three_reads_3.py"; src = open(R3).read()
EXTRA = [(int(l.split()[0]), float(l.split()[1])) for l in open(XF).read().splitlines() if l.strip() and not l.startswith("#")] if XF else []
free = shutil.disk_usage("/").free // (1024 * 1024)
print("fold2c_fan.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB | carried: %s, %d B | further moves: %s" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024), R3, len(src), ("%s, %d lines: %s" % (XF, len(EXTRA), "; ".join("%d %+.4f mm" % e for e in EXTRA))) if XF else "none (form C as read C laid it)"))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
A1 = "    rise = np.zeros(len(P0)); rise[RIM] = [RISE[p] for p in RIM]; notmade = []; norow = {}\n"
A2 = "        v = L8[\"off\"](L8[\"still\"]); l8C = (L8[\"said\"](v), float(v.max()))\n"
A3 = "    print(\"      teeth px at the close camera: %s\" % tally(R))\n"
assert src.count(A1) == 1 and src.count(A2) == 1 and src.count(A3) == 1, (src.count(A1), src.count(A2), src.count(A3))
add = "    for p_, mm_ in %r:\n        print(\"   FURTHER MOVE: point %%d %%+.4f mm; in the list before: %%s (its rise there %%.4f mm); among the carried form's 98 moved points: %%s%%s\" %% (p_, mm_, p_ in RISE, RISE.get(p_, 0.0) * 1000, bool(moved[p_]), \" (the carried min-and-max line does not count its drop: read that line with care)\" if moved[p_] else \"\")); RISE[p_] = RISE.get(p_, 0.0) + mm_ / 1000.0\n    RIM = sorted(RISE)\n" % (EXTRA,)
src = src.replace(A1, add + A1)
src = src.replace(A2, A2 + "        QC_ = L8[\"posed\"](L8[\"still\"]).copy()\n")
src = src.replace(A3, "    fan_report(QC_) if L8 is not None else print(\"THE FAN IS NOT READ: line 8's port was not carried\")\n" + A3)
FAN = r'''
def fan_report(QC):
    T = np.asarray(L8["T"]).reshape(-1, 3); grp = np.asarray(L8["grp"]); N = np.asarray(L8["N"], float); band = np.asarray(L8["band"]); btw = L8["between"]; own = L8["own"]; said = L8["said"]
    QT = L8["posed"](L8["still"]); mvy = (QC[:, 1] - QT[:, 1]) * 1000.0; inband = set(int(x) for x in band)
    vT = btw(N[band], own(QT)[grp[band]]); vC = btw(N[band], own(QC)[grp[band]]); kb = {int(band[k]): k for k in range(len(band))}
    print("== THE FAN READ at the laugh's still. Row B (points, median, over 10, over 20, greatest): placed %s | the form %s; greatest unrounded %.4f at point %d | points that the form moves at the laugh: %d (up %d, down %d); their greatest move off the y axis %.6f mm"
          % (said(vT), said(vC), float(vC.max()), int(band[int(np.argmax(vC))]), int((np.abs(mvy) > 1e-6).sum()), int((mvy > 1e-6).sum()), int((mvy < -1e-6).sum()), float(np.abs(QC - QT)[:, [0, 2]].max() * 1000.0)))
    cross = [int(band[k]) for k in range(len(band)) if (vT[k] > 20.0) != (vC[k] > 20.0)]
    print("   band points whose side of 20 degrees differs, placed against the form: %d: %s" % (len(cross), "; ".join("%d %.4f -> %.4f" % (c, vT[kb[c]], vC[kb[c]]) for c in cross) or "none"))
    print("   band points that read WORSE in the form than placed by over 0.05 degrees: %s" % ("; ".join("%d %.4f -> %.4f" % (int(band[k]), vT[k], vC[k]) for k in np.argsort(vT - vC) if vC[k] - vT[k] > 0.05) or "none"))
    ang = lambda n_, S: float(btw(n_[None, :], S[None, :])[0]); watch = [k for k in range(len(band)) if vC[k] > 18.0]
    csum = lambda Q, ts: np.cross(Q[T[ts, 1]] - Q[T[ts, 0]], Q[T[ts, 2]] - Q[T[ts, 0]])
    for i in [5982] + [c for c in cross if c != 5982]:
        g = grp[i]; ts = np.nonzero((grp[T] == g).any(1))[0]; cT, cC = csum(QT, ts), csum(QC, ts); ST, SC = cT.sum(0), cC.sum(0); ring = []; cnt = {}
        for t in ts:
            for c in T[t]:
                if grp[c] != g:
                    cnt[int(grp[c])] = cnt.get(int(grp[c]), 0) + 1
                    if int(c) not in ring: ring.append(int(c))
        print("== POINT %d: its place holds %d point(s); triangles that hold the place: %d; ring places: %d; ringed all round (each ring place in two of the triangles): %s | stored normal (%.4f, %.4f, %.4f) | the sum of the triangles' cross products against it: placed %.4f, the form %.4f degrees (%+.4f)"
              % (i, int((grp == g).sum()), len(ts), len(cnt), all(v_ == 2 for v_ in cnt.values()), N[i][0], N[i][1], N[i][2], ang(N[i], ST), ang(N[i], SC), ang(N[i], SC) - ang(N[i], ST)))
        for n_, t in enumerate(ts):
            oth = [int(c) for c in T[t] if grp[c] != g]; one = ang(N[i], ST - cT[n_] + cC[n_])
            print("   triangle %d: other corners %s | twice its area mm2: placed %.3f, form %.3f | its own normal against the stored normal: placed %.2f, form %.2f degrees | its normal turns %.2f | the point's reading with this ONE triangle in the form's shape, the others as placed: %.4f (%+.4f)"
                  % (int(t), ", ".join("%d (%+.4f mm)" % (c, mvy[c]) for c in oth), np.linalg.norm(cT[n_]) * 1e6, np.linalg.norm(cC[n_]) * 1e6, ang(N[i], cT[n_]), ang(N[i], cC[n_]), ang(cT[n_], cC[n_]), one, one - ang(N[i], ST)))
        for r in ring:
            if abs(mvy[r]) > 1e-6:
                idx = [n_ for n_, t in enumerate(ts) if (grp[T[t]] == grp[r]).any()]; S2 = ST.copy()
                for n_ in idx: S2 = S2 - cT[n_] + cC[n_]
                print("   the %d triangles that hold moved ring point %d (triangles %s), taken together in the form's shape, the others as placed: %.4f (%+.4f of the %+.4f)" % (len(idx), r, ", ".join(str(int(ts[n_])) for n_ in idx), ang(N[i], S2), ang(N[i], S2) - ang(N[i], ST), ang(N[i], SC) - ang(N[i], ST)))
        for r in ring:
            Q2 = QC.copy(); Q2[grp == grp[r], 1] += 1e-4; v2 = btw(N[band], own(Q2)[grp[band]])
            print("   ring point %d: move in the form %+.4f mm | in the band: %s | one of the list's raised: %s | raised 0.1 mm MORE from the form's state, degrees at the band's points that read over 18 on the form (point change; under 0.0005 left out): %s"
                  % (r, mvy[r], ("yes, reads %.4f placed, %.4f form" % (vT[kb[r]], vC[kb[r]])) if r in inband else "no", r in RIM, ", ".join("%d %+.4f" % (int(band[k]), v2[k] - vC[k]) for k in watch if abs(v2[k] - vC[k]) >= 0.0005) or "none"))
'''
src = FAN + src
sys.argv = [R3, "C", LF]
exec(compile(src, "fold2_three_reads_3.py+fan", "exec"), {"__name__": "__main__", "__file__": R3})
