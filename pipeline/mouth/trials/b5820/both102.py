#!/usr/bin/env python3
"""both102.py (b5820/WORDS_both.md): the carried VT102f 20dd89b6 laid with the lay's rule ON and OFF (a triangle that is not skin and is turned from the
eye drawn as if turned to it), twelve eyes, two poses: 48 lays. bar4s.py's own head and draw, 13.3 degrees, 16 cells a px, the aim (-0.859, 1.23, 0), the
box x 300..980, y 130..719. No draw, no build, no file changed; ONE run. Keeps /dev/shm/mi/b5820/both102.npz for a picture."""
import sys, math, hashlib, numpy as np
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; S = 4; BOX = (300, 130, 980, 719); H, W = BOX[3] - BOX[1] + 1, BOX[2] - BOX[0] + 1; GLB = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"
POSES = (("wide", "the widest speech", "rest", []), ("laugh", "the laugh's peak", "laugh", ["asthestill"]))
E0 = np.array([0, 1.25, 0.898]); C = np.array([0, 1.20, 0.90]); AIM = np.array([-0.859, 1.23, 0.0]); UP = np.array([0, 1.0, 0]); EYES = []
for tag, e in (("E0", E0), ("C", C)):
    f = AIM - e; f /= np.linalg.norm(f); r = np.cross(f, UP); r /= np.linalg.norm(r); EYES += [(tag, e), (tag + "+R20", e + 0.20 * r), (tag + "+L20", e - 0.20 * r), (tag + "+U15", e + 0.15 * UP), (tag + "+D15", e - 0.15 * UP), (tag + "+IN30", e + 0.30 * f)]
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]; KEY = "eye = np.array([0, 1.25, 0.898]);"; assert HEAD.count(KEY) == 1
R1 = "        if back and not skinT[ti]: continue\n"; R2 = "        if back:\n"; assert HEAD.count(R1) == 1 and HEAD.count(R2) == 1
ON = HEAD.replace(KEY, "eye = np.array(EYE_, float);"); OFF = ON.replace(R1, "").replace(R2, "        if back and skinT[ti]:\n")
def px(m): return m.reshape(H, S, W, S).any(axis=(1, 3))
sha = hashlib.sha256(open(GLB, "rb").read()).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"); print(f"both102.py: VT102f {sha[:16]}")
res = {}; keep = {}
for pk, pn, pw, extra in POSES:
    for e, eye in EYES:
        Ks = {}
        for rule, code in (("on", ON), ("off", OFF)):
            n = {"EYE_": eye}; sys.argv = ["bar4s.py", "x", GLB, f"{VH}/page_weights.{pw}.film.placed.json", f"{LIT}/shares_cull/{pk}.film.fitted.npz"] + extra; exec(code, n)
            K, tid, zf, zs, zb = n["draw"](13.3, S, BOX); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & n["insideT"][tq]; thr = piece & (zs < 1e8) & (zs - zf <= 0.015); pb = piece & ~thr & (zb < zf); hid = thr & (zb < zf)
            pc = px(piece); ys, xs = np.where(pc); cut = bool(len(ys)) and (xs.min() == 0 or xs.max() == W - 1 or ys.min() == 0 or ys.max() == H - 1); Ks[rule] = K
            tt = {}
            for t in tid[thr]: tt[int(t)] = tt.get(int(t), 0) + 1
            ty, tx = np.where(px(thr)); q = dict(thr=int(px(thr).sum()), thrc=int(thr.sum()), tt=tt, hid=int(hid.sum()), pb=int(px(pb).sum()), pbt=sorted(set(int(t) for t in tid[pb])), cut=cut, box=(BOX[0] + int(tx.min()), BOX[1] + int(ty.min()), BOX[0] + int(tx.max()), BOX[1] + int(ty.max())) if len(ty) else None); res[(pk, e, rule)] = q
            print(f"   {pn}, {e}, rule {rule}: THROUGH {q['thr']} px, {q['thrc']} cells" + (f" (cells a triangle: {dict(sorted(tt.items()))}; x {q['box'][0]}..{q['box'][2]}, y {q['box'][1]}..{q['box'][3]}; {q['hid']} of the cells have skin turned from the eye in front)" if tt else "") + f"; PAST BACK {q['pb']} px" + (f" on triangles {q['pbt']}" if q["pbt"] else "") + f"{'; CUT BY THE BOX' if cut else ''}", flush=True)
            if rule == "off" and pk == "laugh" and e in ("E0", "C", "E0+L20", "C+L20"): keep[f"{e}_K"] = K.astype(np.int8); keep[f"{e}_thr"] = np.packbits(thr); keep[f"{e}_Kon"] = Ks["on"].astype(np.int8)
        df = px(Ks["on"] != Ks["off"]); res[(pk, e, "diff")] = int(df.sum()); print(f"      px with a cell whose part differs between rule on and rule off: {int(df.sum())}", flush=True)
np.savez_compressed("/dev/shm/mi/b5820/both102.npz", **keep)
g = lambda pk, e, r: res[(pk, e, r)]; en = [e for e, _ in EYES]; q = g("laugh", "E0+L20", "on")
k0 = all(g(pk, "E0", "on")[k] == 0 for pk in ("wide", "laugh") for k in ("thr", "pb")) and q["thr"] == 31 and q["thrc"] == 138 and list(q["tt"]) == [43156]
cutl = [(pk, e, r) for pk, _, _, _ in POSES for e in en for r in ("on", "off") if g(pk, e, r)["cut"]]
print(f"both102.py: (K0) rule on: from E0 at both poses THROUGH 0, PAST BACK 0; from 0.20 m left of E0 at the laugh 31 px, 138 cells, all on 43156: {'MET' if k0 else 'NOT MET'} ({q['thr']} px, {q['thrc']} cells, {list(q['tt'])})")
print(f"both102.py: (K1) no read of the 48 cut by the box: {'MET' if not cutl else 'NOT MET'}; cut: {cutl}")
if not (k0 and not cutl): print("both102.py: a check NOT MET: nothing is said from the lay; the tool is not mended and run again"); sys.exit(0)
for pk, pn, _, _ in POSES:
    print(f"both102.py: {pn}, THROUGH px (rule on / rule off): " + ", ".join(f"{e} {g(pk, e, 'on')['thr']}/{g(pk, e, 'off')['thr']}" for e in en))
    print(f"both102.py: {pn}, PAST BACK px (rule on / rule off): " + ", ".join(f"{e} {g(pk, e, 'on')['pb']}/{g(pk, e, 'off')['pb']}" for e in en))
    allt = {}
    for e in en:
        for t, c in g(pk, e, "off")["tt"].items(): allt.setdefault(t, []).append(e)
    print(f"both102.py: {pn}, rule off: the triangles that come through and from how many of 12 eyes: " + (", ".join(f"{t} from {len(v)}" for t, v in sorted(allt.items())) if allt else "none"))
print("both102.py: by the lay alone; no still, no draw in a browser; nothing built, nothing mended")
