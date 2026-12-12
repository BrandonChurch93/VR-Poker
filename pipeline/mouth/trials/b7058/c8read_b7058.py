#!/usr/bin/env python3
# c8read_b7058.py (B7058 (2), C8; WORDS_READ_C8_b7058.md pushed first; pushed before it runs). By file, no page, no draw.
# The lay: lay_b6973.py's lines by content with ONE change (the folder its sread lines read is b7058's). It prints rows (H1) to (H5).
# It names no cause.
import time, shutil, sys, os, json, re, glob
T0 = time.time(); R0_ = shutil.disk_usage("/").free // (1024 * 1024)
HERE = os.path.dirname(os.path.abspath(__file__)); LP = os.path.normpath(os.path.join(HERE, "..", "b6973", "lay_b6973.py")); LS = open(LP, encoding="utf-8").read()
old = 'PART = PART.replace(old, "here = " + repr(B56))'; assert LS.count(old) == 1
G = {"__file__": LP, "__name__": "lay_b6973_on_b7058", "B58": HERE}
exec(compile(LS.replace(old, 'PART = PART.replace(old, "here = " + repr(B58))'), LP, "exec"), G)
class _L: pass
L = _L(); L.__dict__.update(G); np = L.np
say = lambda s: print("c8read_b7058.py | " + s)
row = lambda name, held, fore, came: print(f"({name}) {'HELD' if held else 'FELL'} | forecast: {fore} | came: {came}")
S = "/dev/shm/mi/b7058"; D = S + "/draw"; c = L.CELL; o = L.O
say(f"the lay: lay_b6973.py's lines on b7058's print (sread sha256 begins {L.SREAD_SHA[:16]}); the cell {c['key']}, frame {c.get('frame')}, px {c['px']}; faces {len(L.tr)}, facing the eye {int(L.FL.sum())}; the material's side {L.SIDE}; px read {L.NPX}, samples {L.NS}")
say("the lay's own lines, held (their HELD or FELL is of b6921's rows at frame 20, not of this read):")
for l in L.SAID:
    if l.startswith(("(W4)", "(W5)", "(W6)", "(W7)", "(S3)", "(S4)", "the GL's")): print("    " + l[:600])
# (H1), (H2)
ex = open(D + "/exit").read().strip() if os.path.exists(D + "/exit") else "no exit file"; st = open(os.path.join(HERE, "out", "stage_d_draw.out"), encoding="utf-8", errors="replace").read()
m = re.search(r"the run: exit (\d+) .*?, (\d+) s", st); secs = int(m.group(2)) if m else -1
roots = [int(x) for x in re.findall(r"(?:before the page run|after the run)[^\n]*?root (\d+) MB", st)]
pngs = len(glob.glob(D + "/*.png")); same = [k for k in ("depthRead", "watchRead", "withRead", "gpuRead", "cornerRead", "back") if (c.get(k) or {}).get("theSameBytesAsThePlain") is True]
c5 = o.get("c5") or {}; c7 = o.get("c7") or {}; sb = o.get("stateBack") or {}
errs = {"before": o.get("errorBefore"), "atTheEnd": o.get("errorAtTheEnd"), "afterTheStateWasPutBack": o.get("errorAfterTheStateWasPutBack"), "c5AfterTheCounts": c5.get("errorAfterTheCounts"), "c5AfterTheFalls": c5.get("errorAfterTheFalls"), "c7AtTheEnd": c7.get("errorAtTheEnd")}
row("H1", ex == "0" and 255 <= secs <= 330 and pngs == 7 and sb.get("differ") == [] and all(v == 0 for v in errs.values()) and not o.get("error") and len(roots) == 2 and abs(roots[0] - roots[1]) <= 5,
    "exit 0; 255 to 330 s; 7 stills; the GL's state put back; GL errors 0; root the same within 5 MB",
    f"exit {ex}; {secs} s; {pngs} stills; state read {sb.get('read')}, the same {sb.get('theSame')}, differ {sb.get('differ')}; GL errors {errs}; the hook's error {o.get('error')}; C5's error {c5.get('error')}; C7's error {c7.get('error')}; root {roots}; the read took {o.get('milliseconds')} ms in the head's draw")
row("H2", L.NPX == 36 and L.NS == 4 and len(same) == 6, "36 px by 4 samples; each of the 6 stills after the plain holds the plain's bytes", f"{L.NPX} px by {L.NS} samples; {len(same)} of 6 with the plain's bytes ({same}); the plain's sha256 begins {str(c.get('plainSha256'))[:16]}; the mask false at the read {o['depth'].get('theMaskWasFalse')}")
# the sums
def sums(idx):
    PC = L.places_of(1, idx, 0); PM = L.places_of(1, idx, 1); x0, y0 = np.minimum(PC, PM).min(0) - 1; x1, y1 = np.maximum(PC, PM).max(0) + 1
    near = np.where((L.ZZ.min(1) > L.NEAR) & (L.HI[:, 0] >= x0) & (L.LO[:, 0] <= x1) & (L.HI[:, 1] >= y0) & (L.LO[:, 1] <= y1))[0]
    insC, depC = L.cover(L.QQ[near], L.ZZ[near], PC); insM, depM = L.cover(L.QQ[near], L.ZZ[near], PM); dr = L.DRAWN[near][None, :]
    def least(use, dep):
        zz = np.where(use & np.isfinite(dep), dep, np.inf); k = zz.argmin(1); b = zz.min(1); return np.where(np.isfinite(b), b, np.nan), np.where(np.isfinite(b), near[k], -1)
    zO, fO = least(insC & dr, depC); zN, fN = least(insC & dr, depM); zM, fM = least(insM & dr, depM)
    return PC, PM, L.STORED[idx].reshape(-1), zO, fO, zN, fN, zM, fM, (insC & dr).sum(1)
kind = lambda f: str(L.KIND[f]) if f >= 0 else "no face"
TOL = 0.06; tells_all = 0; carried_all = 0; plain_all = 0; neither_all = 0
for name, centre, block in (("(497, 527)", 4, list(range(0, 9))), ("(528, 556)", 22, list(range(18, 27)))):
    w = L.WIN[centre]; say(f"px {name}: the read's px {centre}, window ({int(w[0])}, {int(w[1])}) y up, the still's row {int(L.HH - 1 - w[1])}")
    PC, PM, St, zO, fO, zN, fN, zM, fM, nc = sums([centre])
    for s in range(L.NS):
        dO = (St[s] - zO[s]) * 1000; dN = (St[s] - zN[s]) * 1000; dM = (St[s] - zM[s]) * 1000; ap = abs(zO[s] - zN[s]) * 1000; tell = bool(np.isfinite(ap) and ap > 1.0)
        car = tell and abs(dN) <= TOL and not abs(dO) <= TOL; pl = bool(abs(dO) <= TOL); tells_all += tell; carried_all += car; plain_all += (tell and pl); neither_all += (tell and not car and not pl)
        say(f"  sample {s + 1} ({L.SX[s]}, {L.SYU[s]} up): stored {St[s]:.6f} m; zO {zO[s]:.6f} m, face {fO[s]} ({kind(fO[s])}), stored - zO {dO:+.3f} mm; zN {zN[s]:.6f} m, face {fN[s]} ({kind(fN[s])}), stored - zN {dN:+.3f} mm; "
            f"the nearest face at the mirrored place {zM[s]:.6f} m, face {fM[s]} ({kind(fM[s])}), stored - it {dM:+.3f} mm; the two lays {ap:.2f} mm apart; drawn faces covering {int(nc[s])}; tells {tell}; {'CARRIED' if car else ('with the plain lay' if pl else 'neither')}")
    PC, PM, St, zO, fO, zN, fN, zM, fM, nc = sums(block); dO = (St - zO) * 1000; dN = (St - zN) * 1000; ap = np.abs(zO - zN) * 1000; fin = np.isfinite(ap); tl = fin & (ap > 1.0)
    cnt = lambda d, t, msk=None: int(((np.abs(np.where(np.isfinite(d), d, np.inf)) <= t) & (True if msk is None else msk)).sum())
    say(f"  beside, not judged, the 9 px of its block ({len(St)} samples): within {TOL} mm of zO {cnt(dO, TOL)}, of zN {cnt(dN, TOL)}; within 1 mm of zO {cnt(dO, 1.0)}, of zN {cnt(dN, 1.0)}; samples that tell {int(tl.sum())}; of those within {TOL} mm of zN {cnt(dN, TOL, tl)}, of zO {cnt(dO, TOL, tl)}, within 1 mm of zN {cnt(dN, 1.0, tl)}, of zO {cnt(dO, 1.0, tl)}; no drawn face covering {int((~np.isfinite(zO)).sum())}")
    say("    stored - zO mm by sample, the nine px in the print's order: " + "; ".join(", ".join(f"{v:+.2f}" for v in dO[n * 4:n * 4 + 4]) for n in range(9)))
    say("    stored - zN mm by sample, the nine px in the print's order: " + "; ".join(", ".join(f"{v:+.2f}" for v in dN[n * 4:n * 4 + 4]) for n in range(9)))
row("H3", tells_all >= 1, "of the 8 samples of the two px, 1 or more tells (the two lays over 1 mm apart)", f"{tells_all} of 8 tell")
row("H4", carried_all >= 1, "1 or more of the samples that tell is carried: stored within 0.06 mm of the 1 - x lay's and not of the plain lay's", f"of the {tells_all} that tell: carried {carried_all}, with the plain lay {plain_all}, neither {neither_all}")
secs_ = time.time() - T0; R1_ = shutil.disk_usage("/").free // (1024 * 1024)
row("H5", secs_ < 60 and R0_ == R1_, "the reader: exit 0 in under 60 s; root the same before and after", f"{secs_:.1f} s by this tool's clock to this line; root {R0_} MB before, {R1_} MB after; the exit is in out/c8read.exit")
