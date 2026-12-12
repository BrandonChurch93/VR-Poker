#!/usr/bin/env python3
# gread_b6936.py (B6936 (3)): a reader, by file, no page. It reads out/print.json, out/exit and out/stage_d_draw.out of the one page start (as
# pushed at db630c738) and b6921's pushed print, and prints rows (H1) to (H7) of WORDS_b6936.md step 2, each with what was forecast and what
# came. It sets the sha256 the print holds for the GPU's arrays beside b6921's print by name itself (not by the drawer's own flag alone).
# It judges nothing past the rows and names no cause. Pushed before it runs.
import json, os, re, hashlib
here = os.path.dirname(os.path.abspath(__file__)); o = lambda n: os.path.join(here, "out", n)
J = json.load(open(o("print.json"))); K = json.load(open(os.path.join(here, "..", "b6921", "out", "print.json")))
print(f"gread_b6936.py | the print sha256 begins {hashlib.sha256(open(o('print.json'), 'rb').read()).hexdigest()[:16]}; cells {len(J['w6'])}")
c = J["w6"][0]; g = c["gpuRead"]; q = g["out"]; k = K["w6"][0]
row = lambda name, held, fore, came: print(f"({name}) {'HELD' if held else 'FELL'} | forecast: {fore} | came: {came}")
draw = open(o("stage_d_draw.out")).read(); m = re.search(r"the run: exit (\d+) .*?, (\d+) s\n", draw); f = re.search(r"files: (\d+), png (\d+), (\d+) MB", draw)
ex = open(o("exit")).read().strip(); secs = int(m.group(2))
row("H1", ex == "0" and m.group(1) == "0" and secs <= 322, "one start, exit 0, 258 s; bound 322 s", f"exit {ex}, {secs} s by the chain; the drawer's own clock {J.get('seconds')} s; error in the print: {J.get('error')}")
row("H2", f.group(2) == "6" and g["theSameBytesAsThePlain"] is True and q["draws"] == 1 and q["more"] == 0 and q["theHookIsBack"] is True and q["errors"] == [],
    "6 stills; the gpu still's bytes the plain's; draws of the head read 1; the hook back; errors 0",
    f"png {f.group(2)} (files {f.group(1)}, {f.group(3)} MB); the gpu still's bytes the plain's: {g['theSameBytesAsThePlain']}; draws read {q['draws']}, more {q['more']}; the hook back {q['theHookIsBack']}; errors {len(q['errors'])}")
p = q["point"]; s = q["pointSet"]; A = g["arrays"]; B = k["withRead"]["arrays"]; pos = A.get("position", {})
parts = [("size 3", p["size"] == 3), ("FLOAT", p["typeIsFLOAT"] is True), ("not normalized", p["normalized"] is False), ("stride 0", p["stride"] == 0), ("offset 0", p["offset"] == 0), ("89,268 bytes", p["bufferBytes"] == 89268),
         ("0 of 22,317 other", s["differ"] == 0 and s["set"] == 22317 and s["valuesOfTheBuffer"] == 22317), ("sha begins 28e73deff18e5753", str(pos.get("sha256", "")).startswith("28e73deff18e5753")), ("sha is b6921's", pos.get("sha256") == B["position"]["sha256"])]
row("H3", all(v for _, v in parts), "size 3, FLOAT, not normalized, stride 0, offset 0; 89,268 bytes; other than the geometry's 0 of 22,317; sha256 begins 28e73deff18e5753 (b6921's)",
    f"size {p['size']}, FLOAT {p['typeIsFLOAT']}, normalized {p['normalized']}, stride {p['stride']}, offset {p['offset']}; {p['bufferBytes']} bytes; other than the geometry's {s['differ']} of {s['set']}; sha256 begins {str(pos.get('sha256'))[:16]}; b6921's {B['position']['sha256'][:16]}")
print("      (H3) part by part: " + "; ".join(f"{n}: {'held' if v else 'FELL'}" for n, v in parts))
print(f"      the point buffer, more: location {p['location']}, enabled {p['enabled']}, divisor {p['divisor']}, integer {p['integer']}, usage {p['usage']}; greatest difference {s['greatest']}; first {s['first']}; the geometry {q.get('geometry')}; the geometry is the one drawn: {q.get('theGeometryIsTheOneDrawn')}")
t = q["texture"]; ss = q["shapesSet"]; rows = ss["rows"]
row("H4", t["unit"] == 1 and t["layersRead"] == 68 and t["layersAsked"] == 68 and ss["differ"] == 0 and ss["set"] == 68 * 22317 and ss["wNot0"] == 0, "unit 1; layers read 68 of 68; x, y, z other than the shapes' arrays 0 of all (68 layers of 22,317 values each); w not 0: 0",
    f"unit {t['unit']}; size {t['size']}; bound {t['aTextureIsBound']}; layers read {t['layersRead']} of {t['layersAsked']}; not complete {t['notComplete']}; other {ss['differ']} of {ss['set']} (68 x 22,317 = {68 * 22317}); w not 0: {ss['wNot0']}; greatest difference {ss['greatest']}; first {ss['first']}")
print(f"      layers by the reader's own count: read {sum(1 for r in rows if r['read'])}, with 22,317 values {sum(1 for r in rows if r.get('values') == 22317)}, with a value other {sum(1 for r in rows if r.get('differ'))}, with a w not 0 {sum(1 for r in rows if r.get('wNot0'))}; weight not 0: {sum(1 for r in rows if abs(r['weight']) > 1e-9)}; the extension {q.get('extension')}; the pack state {q.get('pack')}")
sh = sorted(n for n in A if n.startswith("shape ")); old = sorted(n for n, v in B.items() if n.startswith("shape ") and v["kept"]); samesha = [n for n in sh if n in B and B[n].get("sha256") == A[n]["sha256"]]
row("H5", len(sh) == 22 and sh == old and len(samesha) == 22, "the 22 shapes whose weight is not 0: sha256 as b6921's print for 22 of 22", f"handed out {len(sh)}; the same names as b6921's kept: {sh == old} ({len(old)} there); sha256 the same {len(samesha)} of {len(sh)}; other: {[n for n in sh if n not in samesha]}")
sb = q["stateBack"]; row("H6", sb["differ"] == [] and q["errorAtTheEnd"] == 0 and q["errorAfterTheStateWasPutBack"] == 0, "bindings not back 0; GL errors 0", f"state read {sb['read']}, the same after {sb['theSame']}, differ {sb['differ']}; GL errors {q['errorAtTheEnd']} at the end, {q['errorAfterTheStateWasPutBack']} after the state was put back; {q['milliseconds']} ms in the head's draw")
d = c["depthRead"]["out"]["depth"]["bySample"]; e = k["depthRead"]["out"]["depth"]["bySample"]; four = [b["metresBeforeTheEye"][4] for b in d]; allsame = all(b["metresBeforeTheEye"] == a["metresBeforeTheEye"] for a, b in zip(e, d)) and len(d) == len(e)
row("H7", four == [1.129952, 1.131229, 1.128937, 1.108955], "the stored depth at the four samples: 1.129952, 1.131229, 1.128937, 1.108955 m", f"{four}; every px of every sample as b6921's print: {allsame}")
print(f"also: the with still's arrays here against b6921's by sha256: {sum(1 for n, v in c['withRead']['arrays'].items() if v['kept'] and v['sha256'] == B[n]['sha256'])} of {sum(1 for v in c['withRead']['arrays'].values() if v['kept'])} kept; the plain's sha256 begins {c['plainSha256'][:16]} (b6921's {k['plainSha256'][:16]}); the still after the plain's bytes: {c['back']['theSameBytesAsThePlain']}")
