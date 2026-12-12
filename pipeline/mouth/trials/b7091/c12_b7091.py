#!/usr/bin/env python3
# c12_b7091.py (B7091 (2), C12; WORDS_b7091.md pushed first; pushed before it runs). By file, no page, no draw. ONE run. Rows (X0) to (X4). It names no cause.
import json, os, time, shutil, hashlib, numpy as np
from PIL import Image
T0 = time.time(); R0_ = shutil.disk_usage("/").free // (1024 * 1024)
HERE = os.path.dirname(os.path.abspath(__file__)); TR = os.path.normpath(os.path.join(HERE, ".."))
say = lambda s: print("c12_b7091.py | " + s)
row = lambda name, held, fore, came: print(f"({name}) {'HELD' if held else 'FELL'} | forecast: {fore} | came: {came}")
# (a) the two named prints
hold = 0
for p in ("b6803/out/d/print.json", "b6889/out/print.json"):
    d = json.load(open(os.path.join(TR, p))); plan = d.get("plan"); w6 = d.get("w6") or []; cells = d.get("cells") or []
    f46 = [c.get("key") for c in w6 + cells if c.get("frame") == 46 and "c3" in str(c.get("cell"))]
    has = any(c.get("frame") == 46 and "c3" in str(c.get("cell")) and any(k in c for k in ("depthRead", "outs")) and any(list(px) in ([497, 527], [528, 556]) for px in (c.get("px") or [])) for c in w6)
    hold += int(has); say(f"{p}: plan {json.dumps(plan)[:200]}; w6 entries {[(c.get('key'), c.get('px')) for c in w6]}; cells at frame 46, c3: {f46}; keys of such a cell that name a face left out: {sorted(k for c in cells if c.get('frame') == 46 and 'c3' in str(c.get('cell')) for k in c if 'tri' in k.lower())}; a read of these px at frame 46, c3: {has}")
row("X1", hold == 0, "the two named prints hold no read at frame 46, c3 of these px: 0 of 2", f"{hold} of 2")
# (b) b6837's kept stills
D = "/dev/shm/mi/b6837/draw"; names = ["plain", "nopart5", "nopart2", "notri8765", "notri8772", "notri11358", "back"]; IM = {}; SH = {}
for n in names:
    f = f"{D}/f46_c3_seat_l20.{n}.png"; raw = open(f, "rb").read(); SH[n] = hashlib.sha256(raw).hexdigest(); IM[n] = np.asarray(Image.open(f).convert("RGB")).astype(int)
c8 = json.load(open(os.path.join(TR, "b7058", "out", "print.json")))["w6"][0]["plainSha256"]
say(f"b6837's stills at frame 46, c3 ({D}, unpushed): " + "; ".join(f"{n} {IM[n].shape[1]}x{IM[n].shape[0]} sha {SH[n][:16]}" for n in names)); say(f"C8's plain's sha256 begins {c8[:16]}")
row("X2", SH["plain"] == c8 and SH["back"] == SH["plain"], "b6837's plain still is C8's plain (f36f01080fceefe5); its back still has the plain's bytes", f"the plain {SH['plain'][:16]}, C8's {c8[:16]}, the same {SH['plain'] == c8}; the back the same as the plain {SH['back'] == SH['plain']}")
PX = [("(497, 527)", 497, 527), ("(528, 556)", 528, 556)]
for n in names[1:]:
    df = np.abs(IM[n] - IM["plain"]).max(2); ys, xs = np.nonzero(df)
    say(f"  {n}: px of the whole still not the plain's {int((df > 0).sum())}" + (f", in x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}; greatest step {int(df.max())} of 255" if len(xs) else ""))
for nm, x, y in PX:
    say(f"px {nm}: " + "; ".join(f"{n} {IM[n][y, x].tolist()}" for n in names))
    say(f"  its 8 neighbours, px not the plain's of 9 (the px and the 8): " + "; ".join(f"{n} {int((np.abs(IM[n][y - 1:y + 2, x - 1:x + 2] - IM['plain'][y - 1:y + 2, x - 1:x + 2]).max(2) > 0).sum())}" for n in names[1:]))
dif = lambda n, x, y: bool((IM[n][y, x] != IM["plain"][y, x]).any())
x3 = [dif("notri8765", 497, 527), dif("notri11358", 528, 556)]; x4 = [not dif("notri8765", 528, 556), not dif("notri11358", 497, 527)]
row("X3", all(x3), "with face 8765 left out px (497, 527) is not the plain's colour, and with face 11358 left out px (528, 556) is not the plain's: 2 of 2", f"{sum(x3)} of 2: (497, 527) plain {IM['plain'][527, 497].tolist()} -> {IM['notri8765'][527, 497].tolist()}; (528, 556) plain {IM['plain'][556, 528].tolist()} -> {IM['notri11358'][556, 528].tolist()}")
row("X4", all(x4), "with face 8765 left out px (528, 556) is the plain's, with face 11358 left out px (497, 527) is the plain's: 2 of 2", f"{sum(x4)} of 2")
secs_ = time.time() - T0; R1_ = shutil.disk_usage("/").free // (1024 * 1024)
row("X0", secs_ < 60 and R0_ == R1_, "exit 0 in under 60 s; root the same before and after", f"{secs_:.1f} s by this tool's clock to this line; root {R0_} MB before, {R1_} MB after; the exit is in out/c12.exit")
