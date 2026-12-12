#!/usr/bin/env python3
# pread_b7019.py (B7019 (2); WORDS_b7019.md pushed first; pushed before it runs). By file, no page: it reads the print of the ONE start of C7
# (/dev/shm/mi/b7019/draw/print.json, its exit, the stage's print) and b6984's pushed print, and prints rows (Q1) to (Q6) of the words'
# forecast, each HELD or FELL, with the numbers. It names no cause.
import json, os, re, glob, sys
here = os.path.dirname(os.path.abspath(__file__)); S = "/dev/shm/mi/b7019"; D = S + "/draw"
p = json.load(open(D + "/print.json")); old = json.load(open(os.path.join(here, "..", "b6984", "out", "print.json")))
c = p["w6"][0]; o = c["depthRead"]["out"]; c7 = o.get("c7") or {}; c5 = o.get("c5") or {}; oo = old["w6"][0]["depthRead"]["out"]
def row(name, ok, forecast, came): print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {forecast} | came: {came}")
# (Q1)
ex = open(D + "/exit").read().strip(); st = open(S + "/stage_d_draw.out", encoding="utf-8", errors="replace").read()
m = re.search(r"the run: exit (\d+) .*?, (\d+) s", st); secs = int(m.group(2)) if m else -1
roots = [int(x) for x in re.findall(r"(?:before the page run|after the run)[^\n]*?root (\d+) MB", st)]
pngs = len(glob.glob(D + "/*.png")); same = [k for k in ("depthRead", "watchRead", "withRead", "gpuRead", "cornerRead", "back") if c[k].get("theSameBytesAsThePlain") is True]
errs = {"before": o.get("errorBefore"), "atTheEnd": o.get("errorAtTheEnd"), "afterTheStateWasPutBack": o.get("errorAfterTheStateWasPutBack"), "c5AfterTheCounts": c5.get("errorAfterTheCounts"), "c5AfterTheFalls": c5.get("errorAfterTheFalls"), "c7AtTheEnd": c7.get("errorAtTheEnd")}
sb = o.get("stateBack") or {}
row("Q1", ex == "0" and 0 <= secs <= 330 and pngs == 7 and len(same) == 6 and sb.get("differ") == [] and all(v == 0 for v in errs.values()) and not o.get("error") and not c5.get("error") and not c7.get("error") and len(roots) == 2 and roots[0] == roots[1],
    "exit 0; 272 s, bound 330 s; 7 stills, each the plain's bytes; state put back; GL errors 0; root the same",
    f"exit {ex}; {secs} s; {pngs} stills, {len(same)} of 6 after the plain with the plain's bytes; state read {sb.get('read')}, the same {sb.get('theSame')}, differ {sb.get('differ')}; GL errors {errs}; the hook's error {o.get('error')}; C5's error {c5.get('error')}; C7's error {c7.get('error')}; root {roots}; the read took {o.get('milliseconds')} ms in the head's draw (b6984: {oo.get('milliseconds')})")
dr = {d["name"]: d for d in (c7.get("draws") or [])}
if len(dr) != 4: print(f"C7's block left {len(dr)} draws, not 4; rows (Q2) to (Q5) NOT READ; its error: {c7.get('error')}"); sys.exit(1)
z0 = c7["z0"]; print(f"C7: px {c7['px']}, z0 {z0}, {c7['zIs']}; the mask false at the end {c7.get('theMaskWasFalseAtTheEnd')}; each draw's GL error {[d.get('errorAfter') for d in dr.values()]}; the mask false at each read {[d.get('theMaskWasFalseAtTheRead') for d in dr.values()]}")
for d in dr.values(): print(f"  draw {d['name']}: corners {d['corners']}, gx {d['gx']}, gy {d['gy']}, cover {d['cover']} (raw {d['coverRaw']}); by sample (x, y up): " + "; ".join(f"({s['x']}, {s['yUp']}) lo {s['lo']:.9f} hi {s['hi']:.9f} steps {s['steps']}" for s in d["read"]))
# (Q2), (Q3): the place the depth names, from lo and from hi, beside the place of cover and the mirrored place
def place(d, g): return [((s["lo"] - z0) / g, (s["hi"] - z0) / g) for s in d["read"]]
for name, key, g, what in (("Q2", "x", 0.125, "x"), ("Q3", "y", 0.125, "yUp")):
    d = dr[key]; pl = place(d, g); own = [s[what] for s in d["read"]]; far = [max(abs(a - w), abs(b - w)) for (a, b), w in zip(pl, own)]; mir = [max(abs(a - (1 - w)), abs(b - (1 - w))) for (a, b), w in zip(pl, own)]
    row(name, d["cover"] == 4 and all(f < 0.001 for f in far), f"draw {key}: cover 4 of 4; (depth - 0.25) / 0.125 is the {'x' if what == 'x' else 'y up'} of the sample's place of cover within 0.001 px, 4 of 4",
        f"cover {d['cover']}; the place by lo and hi: {[(round(a, 6), round(b, 6)) for a, b in pl]}; of cover: {own}; apart at most {[round(f, 7) for f in far]} px, {sum(f < 0.001 for f in far)} of 4 within 0.001; from the mirrored place {[round(f, 4) for f in mir]} px; from the px's middle (0.5) {[round(abs(b - 0.5), 4) for a, b in pl]} px")
# (Q4)
d = dr["both"]; want = [z0 + 0.125 * s["x"] + 0.03125 * s["yUp"] for s in d["read"]]; far = [max(abs(s["lo"] - w), abs(s["hi"] - w)) for s, w in zip(d["read"], want)]
row("Q4", d["cover"] == 4 and all(f < 0.000002 for f in far), "draw both: depth is 0.25 + 0.125 x + 0.03125 y up of the place of cover, within 0.000002, 4 of 4", f"cover {d['cover']}; wanted {want}; hi {[s['hi'] for s in d['read']]}; apart at most {[float(f'{f:.3g}') for f in far]}, {sum(f < 0.000002 for f in far)} of 4 within")
# (Q5)
d = dr["edge"]; pl = place(d, 0.125); inx = [s["x"] > 0.5 for s in d["read"]]; ok = d["cover"] == 2
for (a, b), s, i in zip(pl, d["read"], inx): ok = ok and ((max(abs(a - s["x"]), abs(b - s["x"])) < 0.001) if i else s["hi"] == 1)
row("Q5", ok, "draw edge: cover 2 of 4, the samples at x 0.875 and 0.625; each gives its own x within 0.001 px; the other two read 1", f"cover {d['cover']}; by sample (x; inside by x > 0.5; lo; hi; the place by hi): {[(s['x'], i, s['lo'], s['hi'], round(b, 6)) for (a, b), s, i in zip(pl, d['read'], inx)]}")
# (Q6)
by = o["depth"]["bySample"]; ob = oo["depth"]["bySample"]; n = sum(1 for s, t in zip(by, ob) for a, b in zip(s["hi"], t["hi"]) if a == b); tot = sum(len(s["hi"]) for s in by)
row("Q6", n == 72 and tot == 72, "the halving of the page's depth gives b6984's numbers again: 72 of 72 the same hi", f"{n} of {tot} the same hi; C5's counts the same as b6984's: {c5.get('counts') == (oo.get('c5') or {}).get('counts')}; the small buffer's places the same as the page's table: {o['pages'].get('theSameTableAsTheSmallBuffers')}; the control 4a: written {o['small']['control']['written']}, read hi {[r['hi'] for r in o['small']['control']['read']]}")
print(f"the GL: {c.get('read', {}).get('gl', {}).get('unmasked')}")
