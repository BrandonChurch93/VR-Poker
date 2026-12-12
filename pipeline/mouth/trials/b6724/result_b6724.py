#!/usr/bin/env python3
# result_b6724.py <A|B> <draw dir> <b6374's print.json> <RESULT file to write> <the clock as read, e.g. "9:25 PM">
# By file, no page, no draw: writes the short result paper of read A (with read C) or of read B FROM the run's own
# print (print.json) and the stills' bytes (sha256 summed again here and set against the print's and, for the plain
# stills, against b6374's print). Every number of the paper is taken from those files by this reader; none is typed.
# It names no cause, moves no bar and calls nothing MET. NOT run before the lead's word.
import hashlib, json, sys
from pathlib import Path

kind, draw, oldpath, out, clock = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4]), sys.argv[5]
if kind not in ("A", "B"): sys.exit("the first argument is A or B")
P = json.loads((draw / "print.json").read_text())
OLD = {c["key"]: c["plainSha256"] for c in json.loads(oldpath.read_text())["cells"]}
CAMS = ["c2_seat_r20", "c3_seat_l20", "c4_draws_seat"]
bad, L = [], []
w = L.append
if list(P.get("cams", {}).keys()) != CAMS: bad.append(f"the cameras of the print: {list(P.get('cams', {}).keys())}")
if P.get("error"): bad.append("the print holds an error: " + P["error"][:300])
mm = lambda a, b: f"{(a - b) * 1000:.2f}"
title = "read A with read C riding on it (B6724 (3))" if kind == "A" else "read B (B6724 (7))"
w(f"# {title}. The result. Text only")
w("")
w(f"Written at {clock} MT, Dec 11 (the clock, read as this file was written), by result_b6724.py from the run's own")
w("print.json and the stills' bytes: no number here is typed. MEASURED means read on the page in this one run, in this")
w("shell (software drawing), rough tier, Vince's rough head, frame 46 of night.first, line C6.21, seed 1987, 1080 x 1080,")
w("70 degrees. \"The lay\" means by sum from the file, not on the page. The pane's depth is as built: nothing in this")
w("run sets it against a thing of known depth. It names no cause. No bar is moved; nothing here is called MET.")
w("")
w("## The run")
w("")
ff, inst = P.get("firstFrame", {}), P.get("instant", {})
stills = [(k, n, s) for k in CAMS for n, s in P["cams"].get(k, {}).get("stills", {}).items()]
back = sum(1 for _, _, s in stills if s["theHookIsBack"] is True)
w(f"- One process, {P['seconds']} s by the drawer (the stop 400 s). Frame 0 timed first: {ff.get('seconds', float('nan')):.2f} s.")
w(f"- The instant: frame {inst.get('f')}, tick {inst.get('tick')}, jawOpen {inst.get('jaw')}, action \"{inst.get('action')}\", line {inst.get('lineId')}.")
w(f"- Stills: {len(stills)}. The head's own onAfterRender back after the still: {back} of {len(stills)}.")
w(f"- The head given by route: sha256 {P['asked']['headGiven']['sha256'][:16]}, {P['asked']['headGiven']['bytes']} bytes.")
w(f"- Taken off at the end: children of the head and of the root {json.dumps(P.get('atTheEnd'))}; before {json.dumps(P.get('before'))}.")
w("")
w("## The gate: the plain stills against b6374's")
w("")
for k in CAMS:
    s = P["cams"][k]["stills"].get("plain")
    if not s: bad.append(f"{k}: no plain still"); continue
    now = hashlib.sha256(Path(s["file"]).read_bytes()).hexdigest()
    if now != s["sha256"]: bad.append(f"{k}: the plain still's bytes are not the print's")
    if now != OLD.get(k): bad.append(f"{k}: the plain still is not b6374's")
    w(f"- {k}: sha256 {now[:16]}; b6374's {str(OLD.get(k))[:16]}: {'the same' if now == OLD.get(k) else 'NOT THE SAME'}.")
cells = [(k, c) for k in CAMS for c in P["cams"][k].get("cells", [])]
if len(cells) != 6: bad.append(f"the print holds {len(cells)} cells, not six")
w("")
if kind == "A":
    F = P.get("forecast", {})
    w("## Read A: the six px. MEASURED on the page; the lay's numbers beside them are by sum")
    w("")
    w("The px \"shows green\" when its bytes are not the pane's. Levels are view depths in m, as the pane was built.")
    w("")
    w("| cell | px | triangle | footprint under ALWAYS, px | cell's px in it | ALWAYS is b6697's alone bytes | green in the nine steps | nearest level with green | farthest level without | mm before the lay's nearest corner | mm before the lay's skin | other inner px not the pane's, most in a step |")
    w("|---|---|---|---|---|---|---|---|---|---|---|---|")
    for k, c in cells:
        g, n, sk, co = c["nearestLevelWithGreenM"], c["farthestLevelWithoutGreenM"], c["laysSkinM"], c["laysCornersM"]
        w(f"| {c['n']} | {k[:2]} ({c['x']}, {c['y']}) | {c['triangle']} | {c['footprintPx']} | {c['theCellsPxInTheFootprint']} | {c['alwaysIsTheLequalBytes']} | "
          f"{''.join('1' if z['theCellsPxIsNotThePanes'] else '0' for z in c['steps'])} | {g} | {n if n is not None else 'none reached'} | "
          f"{mm(co[0], g) if g is not None else '-'} | {mm(sk, g) if g is not None else '-'} | {max(z['otherInnerPxNotThePanes'] for z in c['steps'])} |")
    w("")
    w(f"The lay (by sum): " + "; ".join(f"cell {c['n']} skin {c['laysSkinM']}, corners {c['laysCornersM'][0]} to {c['laysCornersM'][1]} m" for _, c in cells) + ".")
    w(f"The px's bytes in the steps with green: {sorted({json.dumps(z['cellPx']) for _, c in cells for z in c['steps'] if z['theCellsPxIsNotThePanes']})}; "
      f"the panes' colours: {sorted({z['paneColour'] for _, c in cells for z in c['steps']})}.")
    w("")
    w("The forecast (WORDS_b6724.md), counted by the drawer and again here:")
    a1, a2, a3 = sum(1 for _, c in cells if c["a1"]), sum(1 for _, c in cells if c["a2"]), sum(1 for _, c in cells if c["a3"] is True)
    if (a1, a2, a3) != (F.get("a1"), F.get("a2"), F.get("a3")): bad.append("the forecast's counts here are not the print's")
    w(f"- (a1) footprint 4 to 30 px and the cell's px in it: {a1} of {len(cells)}; forecast 6 of 6: {'held' if a1 == 6 else 'did NOT hold'}.")
    w(f"- (a2) green with the pane 5 mm or more before the lay's nearest corner: {a2} of {len(cells)}; forecast 4 or more: {'held' if a2 >= 4 else 'did NOT hold'}.")
    w(f"- (a3) and no other inner px not the pane's at those levels: {a3} of {len(cells)}; forecast 4 or more: {'held' if a3 >= 4 else 'did NOT hold'}.")
    w("")
    w("## Read C: the gl calls of step 0, in order. MEASURED")
    w("")
    lists = {k: json.dumps(P["cams"][k].get("glCalls")) for k in CAMS}
    w(f"The three cameras' lists are the same, line for line: {len(set(lists.values())) == 1}. Lines: " + ", ".join(f"{k[:2]} {len(P['cams'][k].get('glCalls') or [])}" for k in CAMS) + ".")
    for k in CAMS:
        r = P["cams"][k].get("readC") or {}
        w(f"- {k}: the head's draw at line {r.get('headAt')}, the triangle's at {r.get('triangleAt')} (from 0); before the head {r.get('clearsBeforeTheHead')} clear(s), {r.get('bindFramebufferBeforeTheHead')} bindFramebuffer; "
          f"between them {json.dumps(r.get('between'))}: clears {r.get('clearsBetween')}, bindFramebuffer {r.get('bindFramebufferBetween')}; after the triangle {r.get('clearsAfter')} clear(s); wrapped {len(r.get('wrapped') or [])} calls, taken off: {r.get('wrapsTakenOff')}.")
    w("")
    w("The whole list of c2_seat_r20 (a clear's first argument is its mask; 16640 is COLOR|DEPTH, 17664 COLOR|DEPTH|STENCIL):")
    w("")
    for i, c in enumerate(P["cams"][CAMS[0]].get("glCalls") or []): w(f"{i}. {c[0]}({', '.join(json.dumps(v) for v in c[1])})")
    w("")
    w("Limits: the list is of the still with the pane in it, not of the plain still; the DRAW lines are written after each")
    w("draw call; a call not among the ten wrapped would not show; the lines are the page's calls, not the driver's.")
else:
    F = P.get("forecast", {})
    w("## Read B: the six px. MEASURED on the page; the lay's numbers beside them are by sum")
    w("")
    w("The px MOVES when its bytes are not the plain still's; it holds the WHOLE colour when it has moved and its bytes are")
    w("the most met colour of the pane's 49 inner px, met at 25 or more. Levels are view depths in m, as the pane was built.")
    w("")
    w("| cell | px | moved in the eight steps | bracketed | the farthest sample between, m | that is, mm behind the lay's skin at the px's middle | the lay's five places, m | at 4, 2, 1 mm before | farthest level with the whole colour | nearest level without | read A's nearest level with green |")
    w("|---|---|---|---|---|---|---|---|---|---|---|")
    for k, c in cells:
        five, br = c["laysSkinFiveM"], c["theFarthestSampleBetweenM"]
        fx = ", ".join("whole" if z["whole"] else ("moved, not whole" if z["moved"] else "not moved") for z in c["fixed"])
        w(f"| {c['n']} | {k[:2]} ({c['x']}, {c['y']}) | {''.join('1' if z['moved'] else '0' for z in c['steps'])} | {c['bracketed']} | {br[0]} to {br[1]} | "
          f"{mm(br[0], five[0])} to {mm(br[1], five[0])} | {min(five)} to {max(five)} | {fx} | {c['farthestLevelWithTheWholeColourM']} | {c['nearestLevelWithoutTheWholeColourM']} | "
          f"{(c.get('readA') or {}).get('nearestLevelWithGreenM')} |")
    w("")
    w("The forecast (WORDS_B_b6724.md, as NEXT_b6719.md wrote it before read A), counted by the drawer and again here:")
    b1 = sum(1 for _, c in cells if c["bracketed"] and c["theFarthestSampleBetweenM"][0] >= min(c["laysSkinFiveM"]) - 0.001 - 5e-7 and c["theFarthestSampleBetweenM"][1] <= max(c["laysSkinFiveM"]) + 0.001 + 5e-7)
    b2 = sum(1 for _, c in cells if any(z["mmBefore"] == 4 and z["whole"] for z in c["fixed"]))
    if b1 != F.get("b1") or sum(1 for _, c in cells if c["b1"]) != F.get("b1"): bad.append(f"(b1) here {b1}, by the cells' own {sum(1 for _, c in cells if c['b1'])}, the print's {F.get('b1')}")
    if b2 != F.get("b2"): bad.append(f"(b2) here {b2}, the print's {F.get('b2')}")
    w(f"- (b1) the farthest sample bracketed within 1.0 mm of the lay's five places: {F.get('b1')} of {len(cells)}; forecast 5 or more: {'held' if (F.get('b1') or 0) >= 5 else 'did NOT hold'}.")
    w(f"- (b2) the whole colour with the pane 4 mm before the lay's skin: {F.get('b2')} of {len(cells)}; forecast 6 of 6: {'held' if F.get('b2') == 6 else 'did NOT hold'}.")
    w("")
    w("Limits: the pane is tested against the depth store as it stands when the pane is drawn, taken to be the head's; a px")
    w("may move by one sample alone; if the pane's depth and the lay's skin agree each rests on the other's being right.")
w("")
w("## The stills' sha256 (summed again here; each is the print's unless said)")
w("")
for k, n, s in stills:
    p = Path(s["file"])
    if not p.exists(): bad.append(f"{k} {n}: the still is not there"); continue
    now = hashlib.sha256(p.read_bytes()).hexdigest()
    if now != s["sha256"]: bad.append(f"{k} {n}: the still's bytes are not the print's")
    w(f"- {p.name} {now}")
w("")
if bad:
    w("## WHAT DID NOT AGREE"); w("")
    for b in bad: w(f"- {b}")
    w("")
out.write_text("\n".join(L) + "\n")
print(f"result_b6724.py | read {kind}: {len(L)} lines written to {out}; stills {len(stills)}; what did not agree: {len(bad)} {bad[:6]}")
sys.exit(1 if bad else 0)
