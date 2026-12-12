#!/usr/bin/env python3
# c13read_b7101.py (B7101 (1), C13; WORDS_C13_b7101.md pushed first; pushed before the start). By file, no page, no draw. ONE run.
# It sets C13's print (out/print.json, as it came) beside C8's pushed print (b7058/out/print.json). Rows (Y0) to (Y3). It names no cause.
import json, os, re, glob, time, shutil
T0 = time.time(); R0_ = shutil.disk_usage("/").free // (1024 * 1024)
HERE = os.path.dirname(os.path.abspath(__file__)); TR = os.path.normpath(os.path.join(HERE, ".."))
say = lambda s: print("c13read_b7101.py | " + s)
row = lambda name, held, fore, came: print(f"({name}) {'HELD' if held else 'FELL'} | forecast: {fore} | came: {came}")
c = json.load(open(os.path.join(HERE, "out", "print.json")))["w6"][0]; c8 = json.load(open(os.path.join(TR, "b7058", "out", "print.json")))["w6"][0]
o = c["depthRead"]["out"]; o8 = c8["depthRead"]["out"]; d = o["depth"]; d8 = d8_ = o8["depth"]
D = "/dev/shm/mi/b7101/draw"; ex = open(os.path.join(HERE, "out", "exit")).read().strip() if os.path.exists(os.path.join(HERE, "out", "exit")) else "no exit file"
st = open(os.path.join(HERE, "out", "stage_d_draw.out"), encoding="utf-8", errors="replace").read()
m = re.search(r"the run: exit (\d+) .*?, (\d+) s", st); secs = int(m.group(2)) if m else -1
roots = [int(x) for x in re.findall(r"(?:before the page run|after the run)[^\n]*?root (\d+) MB", st)]
c5 = o.get("c5") or {}; c7 = o.get("c7") or {}; sb = o.get("stateBack") or {}
errs = {"before": o.get("errorBefore"), "atTheEnd": o.get("errorAtTheEnd"), "afterTheStateWasPutBack": o.get("errorAfterTheStateWasPutBack"), "c5AfterTheCounts": c5.get("errorAfterTheCounts"), "c5AfterTheFalls": c5.get("errorAfterTheFalls"), "c7AtTheEnd": c7.get("errorAtTheEnd")}
outs = c.get("outs") or []; w = outs[0] if outs else {}
row("Y0", ex == "0" and 240 <= secs <= 330 and sb.get("differ") == [] and all(v == 0 for v in errs.values()) and not o.get("error") and o.get("theHookIsBack") is True and o.get("theListIsBack") is True and w.get("theListIsBack") is True and len(roots) == 2 and abs(roots[0] - roots[1]) <= 2,
    "exit 0 in 240 to 330 s; 0 GL errors; the state, the hook and the list back; root the same before and after (within 2 MB)",
    f"exit {ex}; {secs} s; stills {len(glob.glob(D + '/*.png'))}; state differ {sb.get('differ')}, the same {sb.get('theSame')}; GL errors {errs}; the hook's error {o.get('error')}; C5's error {c5.get('error')}; C7's error {c7.get('error')}; the read's hook back {o.get('theHookIsBack')}, the read's list back {o.get('theListIsBack')}, the list was set {o.get('theListWasSet')}; the colour still's list back {w.get('theListIsBack')}, hook back {w.get('theHookIsBack')}, error {w.get('error')}; root {roots}; the read took {o.get('milliseconds')} ms in the head's draw; draws of the head at the read {o.get('drawsOfTheHead')}")
ps = str(c.get("plainSha256")); ws = str(w.get("sha256")); rs = str(c["depthRead"].get("sha256")); bk = c.get("back") or {}
others = {k: (c.get(k) or {}).get("theSameBytesAsThePlain") for k in ("watchRead", "withRead", "gpuRead", "cornerRead", "back")}
row("Y1", ps.startswith("f36f01080fceefe5") and ws.startswith("a1b3b1f489d6757c") and rs == ws and w.get("leftOut") == 1 and o.get("leftOut") == 1 and bk.get("theSameBytesAsThePlain") is True,
    "the plain f36f01080fceefe5; the still with face 8765 left out a1b3b1f489d6757c (b6837's); the read still's bytes are that still's; left out 1 triangle; the back still has the plain's bytes",
    f"the plain {ps[:16]}; the still with the face left out {ws[:16]} (what: {w.get('what')}; left out {w.get('leftOut')}, kept {w.get('kept')} of {w.get('trianglesOfTheList')}); the read still {rs[:16]}, the same as that still {rs == ws}, the same as the plain {c['depthRead'].get('theSameBytesAsThePlain')}; at the read left out {o.get('leftOut')}, kept {o.get('kept')} of {o.get('trianglesOfTheList')}; the stills after, with the plain's bytes: {others}")
ok = rs == ws and o.get("leftOut") == 1
px = d["px"]; px8 = d8["px"]; bs = d["bySample"]; bs8 = d8["bySample"]; NS = len(bs); NP = len(px)
say(f"px read {NP} (the same list as C8's: {px == px8}); samples {NS}; the mask false at the read {d.get('theMaskWasFalse')}; read px 4 is {px[4]}, read px 22 is {px[22]} (window places, y up; in a still y is 1079 less that)")
say("sample places (x, y up): " + "; ".join(f"s{s + 1} ({bs[s].get('x')}, {bs[s].get('yUp')})" for s in range(NS)))
mv = []; same = 0
for s in range(NS):
    for i in range(NP):
        a = bs8[s]["metresBeforeTheEye"][i]; b = bs[s]["metresBeforeTheEye"][i]; e = bs8[s]["hi"][i] == bs[s]["hi"][i] and bs8[s]["lo"][i] == bs[s]["lo"][i]
        if e: same += 1
        else: mv.append((i, s, a, b))
for nm, i in (("(497, 527)", 4), ("(528, 556)", 22)):
    say(f"px {nm}, read px {i}: " + "; ".join(f"s{s + 1} C8 {bs8[s]['metresBeforeTheEye'][i]:.6f} m, C13 {bs[s]['metresBeforeTheEye'][i]:.6f} m, C13 less C8 {(bs[s]['metresBeforeTheEye'][i] - bs8[s]['metresBeforeTheEye'][i]) * 1000:+.3f} mm" for s in range(NS)))
say(f"samples of {NS * NP} whose stored number is not C8's: {len(mv)}: " + "; ".join(f"read px {i} {px[i]} s{s + 1}: {a:.6f} -> {b:.6f} m ({(b - a) * 1000:+.3f} mm)" for i, s, a, b in mv))
a2 = bs8[1]["metresBeforeTheEye"][4]; b2 = bs[1]["metresBeforeTheEye"][4]; a3 = bs8[2]["metresBeforeTheEye"][4]; b3 = bs[2]["metresBeforeTheEye"][4]
moved2 = abs(b2 - a2) * 1000 > 0.1; moved3 = abs(b3 - a3) * 1000 > 0.1
if ok:
    row("Y2", moved2, "s2 of px (497, 527) MOVES from 1.107732 m (by more than 0.1 mm)", f"C8 {a2:.6f} m, C13 {b2:.6f} m, {(b2 - a2) * 1000:+.3f} mm: {'MOVES' if moved2 else 'DOES NOT MOVE'}")
    rest = [(i, s) for i, s, a, b in mv if not (i == 4 and s in (1, 2))]
    row("Y3", moved3 and len(rest) == 0, "s3 of px (497, 527) moves too; the other 142 of 144 samples stand as C8 stored them (to the stored number)", f"s3: C8 {a3:.6f} m, C13 {b3:.6f} m, {(b3 - a3) * 1000:+.3f} mm, moves {moved3}; of the other 142 samples, not C8's stored number: {len(rest)} {rest[:12]}")
else:
    print("(Y2) NOT READ | the read still is not the still with the face left out, or the read left out no triangle: the list did not reach the read"); print("(Y3) NOT READ | the same")
say(f"{time.time() - T0:.1f} s; root {R0_} MB before, {shutil.disk_usage('/').free // (1024 * 1024)} MB after")
