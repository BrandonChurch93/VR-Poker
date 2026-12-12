#!/usr/bin/env python3
# w6read_b6837.py <draw folder> <the draw stage's print> (B6837 (4)): by file and by sum, no page, no draw. Reads the ONE page run's print and its
# 14 stills beside WORDS_P_b6837.md's forecast rows (P1) to (P10). The lay (for (P8)) is px5_b6832.py's own lines taken by content, as in
# w4_b6832.py. It opens the stills for reading only and writes nothing.
import hashlib, json, os, re, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); SRC = open(os.path.join(here, "px5_b6832.py"), encoding="utf-8").read()
i0 = SRC.index("import json, struct, math, numpy as np"); i1 = SRC.index("yn = lambda b:"); assert 0 < i0 < i1
exec(SRC[i0:i1], globals())
def say(s): print("w6read_b6837.py | " + s)
O = sys.argv[1]; LOG = open(sys.argv[2], encoding="utf-8").read(); rec = json.load(open(os.path.join(O, "print.json")))
sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest(); ld = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(int)
luma = lambda M: 0.299 * M[..., 0] + 0.587 * M[..., 1] + 0.114 * M[..., 2]; yn = lambda v: "yes" if v else "no"
HAND = {"f46_c2_seat_r20": "/dev/shm/mi/b6803/draw2/f46_c2_seat_r20.png", "f46_c3_seat_l20": "/dev/shm/mi/b6803/draw2/f46_c3_seat_l20.png", "f20_c1_seat": "/dev/shm/mi/b6777/drawc/f20_c1_seat.png"}
OWN = {(504, 545): (5, 9462), (497, 527): (5, 8765), (502, 562): (5, 8772), (528, 556): (2, 11358), (472, 535): (5, None)}
# ---- (P1), (P2): the run ----
m = re.search(r"the run: exit (\d+) .*?, (\d+) s\n", LOG); m2 = re.search(r"files: (\d+), png (\d+), (\d+) MB", LOG)
say(f"(P1) the run: exit {m.group(1) if m else 'NOT FOUND'}, {m.group(2) if m else '?'} s by the chain (the drawer's own count {rec.get('seconds')} s); files {m2.group(1) if m2 else '?'}, png {m2.group(2) if m2 else '?'}, {m2.group(3) if m2 else '?'} MB; "
    f"cells read {len(rec.get('w6', []))} of {len(rec.get('plan', []))}; left out by the clock: {rec.get('left')}; the drawer's error: {rec.get('error', 'none')}")
say(f"(P2) the instant: {json.dumps(rec.get('instant'))}; frames asked after it: {[(f['f'], f['at'].get('action'), f['at'].get('worldTick')) for f in rec.get('frames', [])]}; first frame {rec.get('firstFrame')}")
ck = rec.get("checks", {}); say(f"     head asks {ck.get('headAsks')}, the head's sha {ck.get('headSha256')}; sound asks {ck.get('soundAsks')}, with the tip's bytes {ck.get('soundWithTheTipsBytes')}; notes that are errors {ck.get('notesThatAreErrors')}")
tot = {"p3": 0, "p4b": 0, "p4l": 0, "p4n": 0, "p5": 0, "p5n": 0, "p6": 0, "p6n": 0, "p7": 0, "p8": 0, "p8n": 0, "p9": 0, "p9n": 0}; worst = [0.0, 0.0]; rows_same = [0, 0]
for c in rec.get("w6", []):
    key = c["key"]; P = ld(c["plain"]); fr = c["frame"]; cell = c["cell"]
    # ---- (P3), (P4) ----
    h = sha(HAND[key]) if os.path.exists(HAND[key]) else None; same = h == c["plainSha256"]; tot["p3"] += 1 if same else 0
    say(f"CELL {key}: (P3) the plain's sha {c['plainSha256'][:16]}; the still on hand {HAND[key]} sha {h[:16] if h else 'NOT FOUND'}: byte for byte the same: {yn(same)}")
    tot["p4b"] += 1 if c["back"]["theSameBytesAsThePlain"] else 0
    for o in c["outs"]: tot["p4n"] += 1; tot["p4l"] += 1 if o.get("theListIsBack") else 0
    say(f"  (P4) the plain still after is the plain's bytes: {yn(c['back']['theSameBytesAsThePlain'])}; outs {len(c['outs'])}: " + "; ".join(
        f"{o['what']}: triangles left out {o.get('leftOut')} of {o.get('trianglesOfTheList')}, draws of the head {o.get('drawsOfTheHead')}, the list back {yn(o.get('theListIsBack'))}, the hook back {yn(o.get('theHookIsBack'))}, error {o.get('error') or 'none'}, the whole still's bytes are the plain's: {yn(o.get('theSameBytesAsThePlain'))}" for o in c["outs"]))
    rd = c["read"]; say(f"  the read at the head's draw: draws of the head {rd.get('drawsOfTheHead')}, the hook back {yn(rd.get('theHookIsBack'))}, error {rd.get('error') or 'none'}; index count {rd.get('indexCount')}; viewport {rd.get('viewport')}; drawing buffer {rd.get('drawingBuffer')}")
    # ---- (P10): the state ----
    say(f"  (P10) the page's GL at the head's draw: {json.dumps(rd.get('gl'))}{' | error ' + rd['glError'] if rd.get('glError') else ''}")
    # ---- (P9): the camera ----
    cw = rd.get("cameraWorld"); eye = EYES[cell]
    if cw:
        d = float(np.linalg.norm(np.array(cw[12:15]) - eye)); tot["p9n"] += 1; tot["p9"] += 1 if d <= 0.0001 else 0
        say(f"  (P9) the camera's place at the head's draw {[round(float(x), 6) for x in cw[12:15]]}; the MADE eye {[round(float(x), 6) for x in eye]}; {d * 1000:.4f} mm apart")
    # ---- (P5), (P6), (P7): the px ----
    for PX, PY in c["px"]:
        pc, tri = OWN[(PX, PY)]; nb = [(yy, xx) for yy in (PY - 1, PY, PY + 1) for xx in (PX - 1, PX, PX + 1) if (yy, xx) != (PY, PX)]
        N0 = np.array([P[yy, xx] for yy, xx in nb]).astype(float); L0 = luma(N0); l0 = float(luma(P[PY, PX].astype(float)))
        say(f"  PX ({PX}, {PY}), its part {PN[pc]}, its triangle {tri}: the plain px {tuple(int(v) for v in P[PY, PX])}, luma {l0:.1f}; its 8 neighbours' luma {float(L0.min()):.1f} to {float(L0.max()):.1f}, mean {tuple(round(float(v), 1) for v in N0.mean(axis=0))}")
        for o in c["outs"]:
            if not o.get("file"): say(f"    {o['what']}: NO STILL ({o.get('error')})"); continue
            Q = ld(o["file"]); dif = np.abs(P - Q).max(axis=2) > 0; N = np.array([Q[yy, xx] for yy, xx in nb]).astype(float); L = luma(N); lq = float(luma(Q[PY, PX].astype(float)))
            own = (o["part"] == pc) if o["part"] is not None else (o["tri"] == tri); ch = bool(dif[PY, PX]); ins = bool(L.min() <= lq <= L.max())
            say(f"    {o['what']}{' (THE PX OWN)' if own else ''}: the px {tuple(int(v) for v in Q[PY, PX])}, differs from the plain: {yn(ch)} (by {tuple(int(v) for v in Q[PY, PX] - P[PY, PX])}); luma {lq:.1f}, its 8 neighbours' {float(L.min()):.1f} to {float(L.max()):.1f}: {'inside' if ins else 'OUTSIDE'}; "
                f"the px minus its neighbours' mean {tuple(round(float(v), 1) for v in Q[PY, PX] - N.mean(axis=0))}; of the 8 neighbours differing from the plain {sum(int(dif[yy, xx]) for yy, xx in nb)}; px of the whole still differing {int(dif.sum())}")
            if own and o["part"] is not None: tot["p5n"] += 1; tot["p5"] += 1 if ch else 0; tot["p7"] += 1 if ins else 0
            if own and o["tri"] is not None: tot["p6n"] += 1; tot["p6"] += 1 if ch else 0
    # ---- (P8) and the corners: the page's against the lay's ----
    setlay(fr); f, r, u = cam(eye)
    for t, cs in sorted(rd.get("tris", {}).items(), key=lambda x: int(x[0])):
        t = int(t); q, z = proj(eye, f, r, u, np.stack([A[t], B[t], C[t]])); dp = 0.0; dz = 0.0; rs = 0
        for k, cn in enumerate(cs):
            dp = max(dp, float(np.linalg.norm(np.array(cn["px"]) - q[k]))); dz = max(dz, abs(float(cn["depthMetres"]) - float(z[k])) * 1000); rs += 1 if int(cn["row"]) == int(TR[t, k]) else 0
        skin = KIND[t] == "skin"; ok = dp <= 0.01 and dz <= 0.01
        if skin and fr == 20: tot["p8n"] += 3; tot["p8"] += 3 if ok else sum(1 for k, cn in enumerate(cs) if float(np.linalg.norm(np.array(cn["px"]) - q[k])) <= 0.01 and abs(float(cn["depthMetres"]) - float(z[k])) * 1000 <= 0.01)
        worst[0] = max(worst[0], dp); worst[1] = max(worst[1], dz); rows_same[0] += rs; rows_same[1] += 3
        say(f"  triangle {t} ({KIND[t]}): the page's three corners against the lay's: greatest {dp:.5f} px and {dz:.5f} mm apart; rows the file's at {rs} of 3")
say(f"SUMS: (P3) plain stills byte for byte the stills on hand {tot['p3']} of {len(rec.get('w6', []))}; (P4) the still after is the plain's bytes {tot['p4b']} of {len(rec.get('w6', []))}, the list back {tot['p4l']} of {tot['p4n']}; "
    f"(P5) with the px's own part left out the px differs from the plain {tot['p5']} of {tot['p5n']}; (P6) with its named triangle alone left out {tot['p6']} of {tot['p6n']}; (P7) with the part left out the px's luma inside its neighbours' span {tot['p7']} of {tot['p5n']}; "
    f"(P8) frame 20's skin corners within 0.01 px and 0.01 mm of the lay's {tot['p8']} of {tot['p8n']}; all corners read: greatest {worst[0]:.5f} px, {worst[1]:.5f} mm, rows the file's {rows_same[0]} of {rows_same[1]}; (P9) the camera at the MADE eye to 0.0001 m {tot['p9']} of {tot['p9n']}")
