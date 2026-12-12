#!/usr/bin/env python3
# read3_b7118.py (B7118 (3); WORDS_b7118.md pushed first): by file, no page. From /dev/shm/mi/b7118c/draw/print.json: the stored depth at
# px (472, 535), frame 20, c1, samples 1 to 4, with face 9586 left out, with 9690 left out, with none. Rows (C0) to (C4). It names no cause.
import re, json, numpy as np
from PIL import Image
O = "/dev/shm/mi/b7118c/draw"; p = json.load(open(f"{O}/print.json")); w = p["w6"][0]; ex = open(f"{O}/exit").read().strip()
wall = int(re.search(r"the run: exit \d+ .*, (\d+) s", open("/dev/shm/mi/b7118c/stage_d_draw.out").read()).group(1))   # the chain's own wall; the forecast's clock
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
print(f"the run: exit {ex}; seconds {p.get('seconds')}; the cell {w['key']}, px {w['px']}; outs {len(w['outs'])}; left {p.get('left')}")
row("C0", ex == "0" and 264 <= wall <= 290, "exit 0, 264 to 290 s", f"exit {ex}, {wall} s by the chain's wall, {p.get('seconds')} s by the drawer's own clock")
def four(out):
    dp = out.get("depth") or {}; return [dp["bySample"][s]["metresBeforeTheEye"][4] for s in range(4)] if dp.get("bySample") else None
reads = [("9586", w["depthRead"]["out"], w["depthRead"].get("theSameBytesAsThePlain"))] + [(",".join(str(t) for t in o["leftOutOfTheRead"]) or "none", o["out"], o.get("theSameBytesAsThePlain")) for o in w["outs"] if "leftOutOfTheRead" in o]
got = {}
for name, out, same in reads:
    got[name] = four(out); print(f"   the depth read with [{name}] left out: samples 1 to 4, metres before the eye: {got[name]}; left out {out.get('leftOut')}, kept {out.get('kept')} of {out.get('trianglesOfTheList')}; the list set {out.get('theListWasSet')}, back {out.get('theListIsBack')}; draws of the head {out.get('drawsOfTheHead')}; the hook back {out.get('theHookIsBack')}; its still's bytes are the plain's: {same}; the read's px (window, y up) {((out.get('depth') or {}).get('px') or [None] * 5)[4]}; error {out.get('error') or out.get('restoreError') or 'none'}")
old = [1.129952, 1.131229, 1.128937, 1.108955]; n = got.get("none")
row("C1", n == old, "with none left out: 1.129952, 1.131229, 1.128937, 1.108955 m", f"{n}")
mv = {k: (v is not None and n is not None and abs(v[3] - n[3]) > 1e-6) for k, v in got.items() if k != "none"}; back = {k: (v is not None and 1.125 <= v[3] <= 1.135) for k, v in got.items() if k != "none"}
st = {k: (v is not None and n is not None and v[:3] == n[:3]) for k, v in got.items() if k != "none"}
row("C2", sum(back.values()) == 1 and all(st.values()), "with 9586 OR 9690 left out (one, not both) sample 4 moves back to 1.125..1.135 m; samples 1 to 3 do not move", f"sample 4 moved: {mv}; to within 1.125..1.135 m: {back}; samples 1 to 3 the same as with none: {st}; sample 4 by read, mm from the read with none: " + str({k: (round((v[3] - n[3]) * 1000, 3) if v and n else None) for k, v in got.items()}))
row("C3", all(o.get("theListIsBack") is True for _, o, _ in reads) and len(reads) == 3 and w["back"].get("sha256") == w["plainSha256"], "theListIsBack true three times; the still after has the plain's bytes", f"{[o.get('theListIsBack') for _, o, _ in reads]}; the back {str(w['back'].get('sha256'))[:16]}, the plain {w['plainSha256'][:16]}")
A = np.asarray(Image.open(w["plain"]).convert("RGB")).astype(int); x, y = w["px"][0]; ch = {}
for o in w["outs"]:
    if o.get("tri") is not None and o.get("file"):
        B = np.asarray(Image.open(o["file"]).convert("RGB")).astype(int); D = (A != B).any(axis=2); dy, dx = np.where(D)
        ch[str(o["tri"])] = bool(D[y, x]); print(f"   the colour still with face {o['tri']} alone left out: px that differ from the plain {int(D.sum())}: {[(int(a), int(b), A[b, a].tolist(), B[b, a].tolist()) for b, a in zip(dy, dx)][:8]}; at ({x}, {y}): plain {A[y, x].tolist()}, with it out {B[y, x].tolist()}")
named = [k for k, v in back.items() if v]
row("C4", len(named) == 1 and ch.get(named[0]) is True and all(not v for k, v in ch.items() if k != named[0]), "the colour still of the face named by (C2) changes px (472, 535); the other's does not", f"px (472, 535) changed with the face alone out: {ch}; the face named by (C2): {named}")
