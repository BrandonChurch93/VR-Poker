#!/usr/bin/env python3
# result_b6697.py <draw dir> <r2.out of b6696> <RESULT_b6697.md to write> <the clock as read, e.g. "8:25 PM">
# By file, no page, no draw (B6719 (3)): writes the short result paper of R4 FROM the run's own print (print.json), the
# stills' bytes (sha256 summed again here and set against the print's) and, for the lay's numbers, r2.out. Every number
# of the paper is taken from those files by this reader; none is typed. It names no cause and moves no bar.
import hashlib, json, re, sys
from pathlib import Path

draw, r2path, out, clock = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]), sys.argv[4]
P = json.loads((draw / "print.json").read_text())
r2 = r2path.read_text()
bad = []
CAMS = ["c2_seat_r20", "c3_seat_l20", "c4_draws_seat"]
if list(P["cams"].keys()) != CAMS: bad.append(f"the cameras of the print: {list(P['cams'].keys())}")
L = []
w = L.append
w("# B6697 (3), B6706 (1): R4, the one page run by halves. The result. Text only, pushed on the lead's word B6719 (3)")
w("")
w(f"Written at {clock} MT, Dec 11 (the clock, read as this file was written), by result_b6697.py from out/print.json, the")
w("stills' bytes and b6696's out/r2.out: no number here is typed. MEASURED means read on the page in this one run, in")
w("this shell (software drawing), rough tier, Vince's rough head, frame 46 of night.first, line C6.21, seed 1987,")
w("1080 x 1080, 70 degrees. \"By sum\" means on the lay, not on the page. It names no cause: why paint shows at the six")
w("px stays UNKNOWN. No bar is moved; nothing here is called MET.")
w("")
w("## The run")
w("")
ff, inst, end = P["firstFrame"], P["instant"], P["atTheEnd"]
nst = sum(len(P["cams"][k]["stills"]) for k in CAMS)
back = sum(1 for k in CAMS for s in P["cams"][k]["stills"].values() if s["theHookIsBack"] is True)
w(f"- One process, {P['seconds']} s by the drawer (the stop 400 s). Frame 0 timed first: {ff['seconds']:.2f} s.")
w(f"- The instant: frame {inst['f']}, tick {inst['tick']}, jawOpen {inst['jaw']}, action \"{inst['action']}\", line {inst['lineId']}.")
w(f"- Stills: {nst} (at each of c2, c3, c4: the plain, ten halves, one of the named triangles alone). The head's own")
w(f"  onAfterRender back after the still: {back} of {nst}.")
w(f"- The head given by route: sha256 {P['asked']['headGiven']['sha256'][:16]}, {P['asked']['headGiven']['bytes']} bytes. The parts' own lists from the")
w(f"  page: upper teeth {len(P['lists']['tris']['1'])}, lower teeth {len(P['lists']['tris']['2'])}, lining {len(P['lists']['tris']['5'])} whole triangles.")
w(f"- The paints taken off the head at the end: the head's children {P['indexCheck']['childrenOfTheHeadBefore']} before, {end['childrenOfTheHeadAfter']} after.")
if P.get("error"): bad.append("the print holds an error: " + P["error"][:200])
w("")
w("## Which triangle shows at each px. MEASURED")
w("")
w("In half b every whole triangle of the camera's painted parts whose number holds bit b is painted in b6374's green;")
w("a triangle's number is its place in its part's own list as the page holds it, from 1. \"Moved\" is whether the px's")
w("bytes differ from the plain's in that half, half 0 first.")
w("")
w("| cell | px | part | plain | moved in the ten halves | number | triangle | its rows | values where it moves | b6374's painted px | alone in green | other px of the 7 x 7 that differ |")
w("|---|---|---|---|---|---|---|---|---|---|---|---|")
cells = []
for k in CAMS:
    for c in P["cams"][k]["cells"]:
        cells.append((k, c))
        n = c["named"]; a = c.get("alone")
        if not c["thePlainIsB6374sAtThePx"]: bad.append(f"cell {c['n']}: the plain is not b6374's at the px")
        w(f"| {c['n']} | {k[:2]} ({c['x']}, {c['y']}) | {c['part']} | {c['plain']} | {''.join(str(m) for m in c['moved'])} | {c['number']} | "
          f"{n['t'] if n else 'NAMES NO ONE: ' + str(c['namesNoOneTriangle'])} | {n['rows'] if n else '-'} | {', '.join(c['valuesWhereItMoves']) or 'none'} | {c['b6374sPaintedPx']} | "
          f"{(str(a['px']) + (', THE SAME BYTES' if a['theSameBytes'] else ', NOT the same')) if a else 'not drawn'} | {a['otherPxOfThe7x7ThatDiffer'] if a else '-'} |")
named = [(k, c) for k, c in cells if c["named"]]
one = [(k, c) for k, c in named if len(c["valuesWhereItMoves"]) == 1 and c["theMovedValueIsB6374sPainted"]]
same = [(k, c) for k, c in named if c.get("alone") and c["alone"]["theSameBytes"]]
others = [c["alone"]["otherPxOfThe7x7ThatDiffer"] for k, c in named if c.get("alone")]
w("")
w(f"At {len(one)} of {len(cells)} px the halves name one triangle (the px moves in some halves and holds one value wherever it")
w(f"moves, and that value is b6374's painted px). At {len(same)} of {len(named)} named, the triangle alone puts b6374's painted bytes at")
w("the px. Px of the whole still that differ from the plain in the still alone: " +
  "; ".join(f"{k[:2]} {P['cams'][k]['stills']['alone']['pxThatDifferFromThePlain']} ({len([1 for kk, c in named if kk == k])} triangle(s) painted)" for k in CAMS if "alone" in P["cams"][k]["stills"]) + ".")
w("")
w("## The same six in the lay. By sum, not measured on the page (near.json's and r2.out's numbers)")
w("")
w("| cell | triangle | px off the px's middle | least height, px | longest side, px | facing | corners' depth, m | nearest corner behind the skin at the px's middle, mm |")
w("|---|---|---|---|---|---|---|---|")
heights, mms = [], []
for k, c in named:
    t, lay = c["named"]["t"], c["named"]["inTheLaysNearSet"]
    m = re.search(rf"thin triangle {t}: .*?its nearest corner ([0-9.]+) mm behind the skin", r2)
    if lay: heights.append(lay["leastHeightPx"])
    if m: mms.append(float(m.group(1)))
    w(f"| {c['n']} | {t} | {lay['distPx'] if lay else 'NOT in the near set'} | {lay['leastHeightPx'] if lay else '-'} | {lay['longestSidePx'] if lay else '-'} | "
      f"{('yes' if lay['facing'] else 'no') if lay else '-'} | {lay['depthM'] if lay else '-'} | {m.group(1) if m else 'not in r2.out'} |")
w("")
w("## The hook, at half 0 of each camera. MEASURED, with one limit")
w("")
w("The limit: the reads are taken in onAfterRender, so after each object's draw call, not during it.")
w("")
n6 = True
for k in CAMS:
    H = P["cams"][k].get("hook", {})
    if "error" in H or not H: bad.append(f"{k}: the hook held nothing"); n6 = False; continue
    hs, ps, W = H["headState"], H["paintState"], H["weights"]
    seqs = [P["cams"][k]["stills"][f"half{b}"]["order"] for b in range(10)]
    aparts = [H["objectMatrixWorldApart"], H["objectModelViewApart"], H["uniformModelViewApart"], H["uniformProjectionApart"], H["uniformModelApart"]]
    src = H["sources"]
    ok = (H["callsOfTheHead"] == 1 and H["everyPaintAfterTheHeadsLastCall"] is True and H["theFramebufferIsTheHeads"] is True and H["stateTheSame"] is True
          and hs["depthTest"] is True and "LEQUAL" in str(hs["depthFunc"]) and hs["depthWrite"] is True and hs["blend"] is False and ps["blend"] is False
          and all(a == 0 for a in aparts) and W["greatestApart"] == 0 and W["heldByBoth"] == W["asked"]
          and src["headVertex"]["glPositionLines"] == ["gl_Position = projectionMatrix * mvPosition;"] == src["paintVertex"]["glPositionLines"])
    n6 = n6 and ok
    w(f"- {k}: the head called {H['callsOfTheHead']} time(s); every paint after it: {H['everyPaintAfterTheHeadsLastCall']}; the calls in order in the ten halves: "
      f"{json.dumps(seqs[0])} in {sum(1 for s in seqs if s == seqs[0])} of 10; the same framebuffer: {H['theFramebufferIsTheHeads']}; the state at the two the same: {H['stateTheSame']}.")
    w(f"  At the head's: depth test {hs['depthTest']}, {hs['depthFunc']}, depth write {hs['depthWrite']}, range {hs['depthRange']}, BLEND {hs['blend']}, cull {hs['cullFace']} {hs['cullFaceMode']}, front {hs['frontFace']},")
    w(f"  polygon offset {hs['polygonOffsetFill']}, alpha to coverage {hs['alphaToCoverage']}, sample coverage {hs['sampleCoverage']}, scissor {hs['scissorTest']}, stencil {hs['stencilTest']}, samples {hs['samples']}, depth bits {hs['depthBits']}.")
    w(f"  Paint against head, apart: objects' matrixWorld {aparts[0]}, modelViewMatrix {aparts[1]}; in the two programs modelViewMatrix {aparts[2]}, projectionMatrix {aparts[3]},")
    w(f"  modelMatrix {aparts[4]}; the head's program against its own object's modelViewMatrix {H['uniformModelViewAgainstTheObjects']:.3g}. Weights: {W['asked']} asked, {W['heldByBoth']} held by both")
    w(f"  programs, greatest apart {W['greatestApart']}, not 0: {W['not0InTheHeads']} in the head's, {W['not0InThePaints']} in the paint's. gl errors {H['glErrors']}.")
    w("  The programs as compiled: " + "; ".join(f"{n} {s['bytes']} bytes sha256 {s['sha256']}" for n, s in src.items()) + ".")
    w(f"  gl_Position lines: the head's {json.dumps(src['headVertex']['glPositionLines'])}, the paint's {json.dumps(src['paintVertex']['glPositionLines'])}.")
w("")
w("The four sources are in out/ as the page gave them (the first camera's; the sha256 above are the same at all three")
w("where the lines above say so). No preprocessor was run on them: which of their lines are live is NOT read here.")
w("")
w("## The forecast of WORDS_b6697.md (a forecast, not a bar)")
w("")
hf = lambda b: "HELD" if b else "FELL"
want = [9462, 8765, 8772, 11358, 12459, 11663]
got = [c["named"]["t"] if c["named"] else None for k, c in cells]
w(f"- (n1) one triangle named at 5 or more of the six: {hf(len(one) >= 5)}, {len(one)} of {len(cells)}.")
w(f"- (n2) alone gives b6374's bytes at 4 or more of those named: {hf(len(same) >= 4)}, {len(same)} of {len(named)}.")
w(f"- (n3) corners 5 mm or more behind the skin, by sum: {hf(len(mms) == len(named) and min(mms) >= 5)}, the nearest corner {min(mms)} to {max(mms)} mm ({len(mms)} of {len(named)} in r2.out).")
w(f"- (n4) 4 or more of those named thin (under 0.5 px), by sum: {hf(sum(1 for h in heights if h < 0.5) >= 4)}, {sum(1 for h in heights if h < 0.5)} of {len(named)} ({min(heights)} to {max(heights)} px).")
w(f"- (n5) no other px of the 7 x 7 differs: {hf(all(o == 0 for o in others))}, the counts {others}.")
w(f"- (n6) order, state, framebuffer, matrices, weights, gl_Position: {hf(n6)}, with the limit said above.")
w(f"- (n7) frame 0 between 8 and 20 s, the run between 330 and 375 s: {hf(8 <= ff['seconds'] <= 20 and 330 <= P['seconds'] <= 375)} ({ff['seconds']:.2f} s; {P['seconds']} s).")
w(f"- The six triangles forecast {want}: {sum(1 for a, b in zip(want, got) if a == b)} of 6 as forecast; named {got}.")
w("")
w("## The stills: sha256 of all " + str(nst))
w("")
w("The three plain and the three alone go by commit on stills/mouth1 (1080 x 1080, no scale, no filter). The 30 halves")
w("stay under /dev/shm/mi/b6697/draw until the lead rules.")
w("")
for k in CAMS:
    for name, s in P["cams"][k]["stills"].items():
        f = draw / f"{k}.{name}.png"
        h = hashlib.sha256(f.read_bytes()).hexdigest() if f.exists() else None
        if h != s["sha256"]: bad.append(f"{f.name}: the file's sha256 is not the print's")
        w(f"- {k}.{name}.png {s['sha256']} ({f.stat().st_size if f.exists() else 'no file'} B)")
w("")
w("## NOT read, NOT done")
w("")
w("- A clear of the store between the head's draw and the paint's: not read by itself (row 2 stays open for it).")
w("- The lay's depth at the six px against the page's: not tested (row 9 narrowed, not closed).")
w("- Row 10 (the rasteriser's own depth across a thin triangle): NOT ruled out. No cause is named.")
w("- c2 (504, 545) and c4 (540, 566) have no pane of the skin alone.")
w("- NOT MET, unchanged: (D6) in c2, c3, c4; (D7) in c1 to c4; and the rows named in the reports.")
out.write_text("\n".join(L) + "\n")
print(f"result_b6697.py | written: {out} ({len(L)} lines); cells {len(cells)}, named {len(named)}; stills {nst}; hook back {back}; forecast n6 {hf(n6)}")
for b in bad: print("result_b6697.py | NOT AS THE PRINT: " + b)
print(f"result_b6697.py | things not as the print: {len(bad)}")
sys.exit(1 if bad else 0)
