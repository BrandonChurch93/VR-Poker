#!/usr/bin/env python3
# read_b7138.py (B7138 (2); WORDS_b7138.md pushed first): by file, no page. From /dev/shm/mi/b7138/draw: the stored depth at px (472, 535), frame 20,
# c1, samples 1 to 4, with faces 9586 and 9690 left out together and with none; the px of the read still that differ from the plain; the head's
# list read back; the still after. Rows (G0) to (G4). It names no cause.
import re, json, hashlib, numpy as np
from PIL import Image
S = "/dev/shm/mi/b7138"; O = f"{S}/draw"; p = json.load(open(f"{O}/print.json")); w = p["w6"][0]; ex = open(f"{O}/exit").read().strip()
wall = int(re.search(r"the run: exit \d+ .*, (\d+) s", open(f"{S}/stage_d_draw.out").read()).group(1))
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()[:16]
print(f"the run: exit {ex}; the cell {w['key']}, px {w['px']}; the plan {json.dumps(p.get('plan'))}; outs {len(w['outs'])}; left {p.get('left')}")
row("G0", ex == "0" and 264 <= wall <= 290, "exit 0, 264 to 290 s", f"exit {ex}, {wall} s by the chain's wall, {p.get('seconds')} s by the drawer's own clock")
def four(out):
    dp = out.get("depth") or {}; return [dp["bySample"][s]["metresBeforeTheEye"][4] for s in range(4)] if dp.get("bySample") else None
reads = [("9586,9690", w["depthRead"]["out"], w["depthRead"].get("theSameBytesAsThePlain"))] + [(",".join(str(t) for t in o["leftOutOfTheRead"]) or "none", o["out"], o.get("theSameBytesAsThePlain")) for o in w["outs"] if "leftOutOfTheRead" in o]
got = {}
for name, out, same in reads:
    got[name] = four(out); print(f"   the depth read with [{name}] left out: samples 1 to 4, metres before the eye: {got[name]}; left out {out.get('leftOut')}, kept {out.get('kept')} of {out.get('trianglesOfTheList')}; the list set {out.get('theListWasSet')}, back {out.get('theListIsBack')}; draws of the head {out.get('drawsOfTheHead')}; the hook back {out.get('theHookIsBack')}; its still's bytes are the plain's: {same}; the read's px (window, y up) {((out.get('depth') or {}).get('px') or [None] * 5)[4]}; error {out.get('error') or out.get('restoreError') or 'none'}")
old = [1.129952, 1.131229, 1.128937, 1.108955]; n = got.get("none"); bo = got.get("9586,9690")
row("G1", n == old and sha(w["plain"]) == "956c76b810ee62ef", "with none out: 1.129952, 1.131229, 1.128937, 1.108955 m; the plain's bytes are B7118's (956c76b810ee62ef)", f"{n}; the plain {sha(w['plain'])}")
row("G2", bo is not None and n is not None and bo == n, "with both out sample 4 does NOT move and samples 1 to 3 do not move", f"with both out {bo}; mm from the read with none, samples 1 to 4: {[round((a - b) * 1000, 3) for a, b in zip(bo, n)] if bo and n else None}")
A = np.asarray(Image.open(w["plain"]).convert("RGB")).astype(int); x, y = w["px"][0]; rf = w["depthRead"].get("file"); B = np.asarray(Image.open(rf).convert("RGB")).astype(int); D = (A != B).any(axis=2); dy, dx = np.where(D)
row("G3", int(D.sum()) == 0, "with both out 0 px of 1,166,400 differ from the plain; (472, 535) stays 109, 73, 61", f"the read still {rf.split('/')[-1]} (sha256 {sha(rf)}; the plain {sha(w['plain'])}): px that differ {int(D.sum())} of {D.size}: {[(int(a), int(b), A[b, a].tolist(), B[b, a].tolist()) for b, a in zip(dy, dx)][:12]}; at ({x}, {y}): plain {A[y, x].tolist()}, with both out {B[y, x].tolist()}")
lr = [(o["what"], o["listRead"]) for o in w["outs"] if "listRead" in o]
for what, l in lr: print(f"   {what}: {json.dumps(l)}")
o0 = reads[0][1]
row("G4", o0.get("leftOut") == 2 and o0.get("kept") == 12644 and o0.get("trianglesOfTheList") == 12646 and o0.get("theListWasSet") is True and all(o.get("theListIsBack") is True for _, o, _ in reads) and len(lr) == 3 and all(l == lr[0][1] for _, l in lr) and lr[0][1].get("triangles") == 12646 and w["back"].get("sha256") == w["plainSha256"],
    "2 left out, 12,644 kept of 12,646; the list set, then back; its count and sum the same at the three read-backs; the still after has the plain's bytes", f"left out {o0.get('leftOut')}, kept {o0.get('kept')} of {o0.get('trianglesOfTheList')}; set {o0.get('theListWasSet')}; back {[o.get('theListIsBack') for _, o, _ in reads]}; read-backs {len(lr)}, all the same {all(l == lr[0][1] for _, l in lr) if lr else None}; the still after {str(w['back'].get('sha256'))[:16]}, the plain {w['plainSha256'][:16]}")
