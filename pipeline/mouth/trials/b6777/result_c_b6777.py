#!/usr/bin/env python3
"""B6777 (2): by file, no page, no draw. Sets b6374's reader's counts at the named frames beside the forecast of
WORDS_C_b6777.md (the same table stands below) and says HELD or FELL for each. Pushed with the words, before the run.

  python3 -B result_c_b6777.py PRINT.json READER.out STAGE_DRAW.out            prints "result_c_b6777.py | <key> | <string>"
  python3 -B result_c_b6777.py PRINT.json READER.out STAGE_DRAW.out --paper F  also says whether the paper holds each string

Ends 1 if a NOTE was printed or the paper does not hold a string. A forecast that FELL does not end it 1: it is said.
"""
import json
import os
import re
import sys

ME = "result_c_b6777.py"
HERE = os.path.dirname(os.path.abspath(__file__))
KPRINT = os.path.join(HERE, "../b6754/out/k/print.json")
FRAMES = [15, 9, 20]
CAMS = ["c1_seat", "c2_seat_r20", "c3_seat_l20", "c4_draws_seat"]
# frame: {cam: (forecast, band low, band high)}
FORECAST = {
    15: {"c1_seat": (0, 0, 2), "c2_seat_r20": (9, 4, 18), "c3_seat_l20": (12, 6, 24), "c4_draws_seat": (3, 1, 6)},
    9: {"c1_seat": (0, 0, 2), "c2_seat_r20": (6, 2, 14), "c3_seat_l20": (8, 3, 18), "c4_draws_seat": (2, 0, 5)},
    20: {"c1_seat": (0, 0, 2), "c2_seat_r20": (4, 0, 10), "c3_seat_l20": (5, 0, 12), "c4_draws_seat": (1, 0, 4)},
}
out, notes = [], 0


def give(key, text):
    out.append((key, text))
    print(f"{ME} | {key} | {text}")


def note(text):
    global notes
    notes += 1
    print(f"{ME} | NOTE | {text}")


P, RD, ST = sys.argv[1], sys.argv[2], sys.argv[3]
J = json.load(open(P))
K = json.load(open(KPRINT))

# ---- the run ----
for l in open(ST, encoding="utf-8").read().splitlines():
    if l.startswith("the run: exit") or l.startswith("files: ") or " before the ONE page run" in l or " after the run: " in l:
        give("run." + str(sum(1 for k, _ in out if k.startswith("run.")) + 1), l.strip()[:600])
give("r.print", f"the drawer's print: {J.get('seconds')} s; cells {len(J.get('cells', []))} of 12; the error it holds: "
     f"{(J.get('error') or 'none')[:300]}")
give("r.checks", "the drawer's own checks: " + json.dumps(J.get("checks"), sort_keys=True))
give("r.first", "frame 0 timed first: " + json.dumps(J.get("firstFrame"), sort_keys=True))
scan, kscan = J.get("scan") or [], K["scan"]
same = sum(1 for a, b in zip(scan, kscan) if a["f"] == b["f"] and a["jaw"] == b["jaw"] and a["action"] == b["action"])
inst = J.get("instant") or {}
give("r.scan", f"the scan: {len(scan)} frames; the same frame, action and jawOpen as read K's at {same} of {len(kscan)}; "
     f"the instant by b6374's rule: frame {inst.get('f')}, jawOpen {inst.get('jaw')}")
for fr in J.get("frames") or []:
    give(f"r.f{fr['f']}", f"frame {fr['f']} as the page gave it: action {fr['at'].get('action')}, tick {fr['at'].get('worldTick')}, "
         f"line {fr['at'].get('lineId')}, jawOpen in the scan {fr['scan'].get('jaw')}")
cells = {c["key"]: c for c in J.get("cells", [])}
held_arr = sum(1 for c in cells.values() if c.get("paintsHoldTheHeadsOwnWeightsArray"))
held_w = sum(1 for c in cells.values() if c.get("weightsAfterTheLastPaintTheSame"))
give("r.paints", f"after the cell each paint holds the head's own weights array: {held_arr} of {len(cells)}; the paint left "
     f"the weights as they were: {held_w} of {len(cells)}")
for f in FRAMES:
    ws = [json.dumps(cells[f"f{f}_{c}"]["weightsAfterThePlain"], sort_keys=True) for c in CAMS if f"f{f}_{c}" in cells]
    if ws:
        w = json.loads(ws[0])
        give(f"r.w{f}", f"frame {f}: weights not 0 after the plain still {len(w)}, jawOpen {w.get('jawOpen')}; the same in "
             f"{sum(1 for x in ws if x == ws[0])} of {len(ws)} cells of the frame")

# ---- the reader's counts ----
got, cur = {}, None
for l in open(RD, encoding="utf-8").read().splitlines():
    m = re.match(r"(f(\d+)_(c\d_\w+)) \| .*\| px a part: (.*) \| px that pass in two parts' stills (\d+) \| groups (\d+)$", l)
    if m:
        cur = (int(m.group(2)), m.group(3))
        got[cur] = {"parts": m.group(4), "two": int(m.group(5)), "groups": int(m.group(6)), "apart": None}
        continue
    if cur is None:
        continue
    if "no px of parts 1 to 5" in l:
        got[cur].update(apart=0, opening=0, none=True)
    m = re.search(r"the opening: (\d+) px, box x (\d+) to (\d+), y (\d+) to (\d+) \| px of parts 1 to 5 apart from it: (\d+) in (\d+) groups; by part (\{.*\})", l)
    if m:
        got[cur].update(opening=int(m.group(1)), box=f"x {m.group(2)} to {m.group(3)}, y {m.group(4)} to {m.group(5)}",
                        apart=int(m.group(6)), bypart=m.group(8))
    m = re.search(r"px of \[0, 0, 0\] (\d+); px under luma 12 (\d+)", l)
    if m:
        got[cur].update(black=int(m.group(1)), dark=int(m.group(2)))

inband = drawn = 0
for f in FRAMES:
    for c in CAMS:
        fc, lo, hi = FORECAST[f][c]
        g = got.get((f, c))
        short = c.split("_")[0]
        if not g or g["apart"] is None:
            give(f"c.{f}.{short}", f"frame {f}, {short}: NOT DRAWN or not read (forecast {fc}, band {lo} to {hi})")
            continue
        drawn += 1
        ok = lo <= g["apart"] <= hi
        inband += 1 if ok else 0
        give(f"c.{f}.{short}", f"frame {f}, {short}: px of parts 1 to 5 apart from the opening {g['apart']} (forecast {fc}, band {lo} to "
             f"{hi}: {'HELD' if ok else 'FELL'}); the opening {g.get('opening')} px, box {g.get('box', 'none')}; by part "
             f"{g.get('bypart', '{}')}; px a part: {g['parts']}; px of [0, 0, 0] {g.get('black', 'not printed')}; px under luma 12 "
             f"{g.get('dark', 'not printed')}")
give("t.band", f"counts in their band: {inband} of {drawn} read (12 forecast)")
for f in FRAMES:
    row = [got.get((f, c), {}).get("apart") for c in CAMS]
    give(f"t.{f}", f"frame {f}: c1 {row[0]}, c2 {row[1]}, c3 {row[2]}, c4 {row[3]}")
c1 = [got.get((f, "c1_seat"), {}).get("apart") for f in FRAMES]
give("f1", f"(F1) c1 0 at all three frames: {'HELD' if all(v == 0 for v in c1) else ('NOT READ' if any(v is None for v in c1) else 'FELL')} ({c1})")
some = [None if any(got.get((f, c), {}).get("apart") is None for c in CAMS[1:]) else any(got[(f, c)]["apart"] > 0 for c in CAMS[1:]) for f in FRAMES]
give("f2", f"(F2) more than 0 at one or more of c2, c3, c4 at each frame: {'NOT READ' if any(v is None for v in some) else ('HELD' if all(some) else 'FELL')} ({some})")
give("f3", f"(F3) the scan as K's at 53 of 53 and the instant frame 46: {'HELD' if same == 53 and len(scan) == 53 and inst.get('f') == 46 else 'FELL'}")
give("f4", f"(F4) the paints hold the head's own weights array 12 of 12 and left the weights 12 of 12: {'HELD' if held_arr == 12 and held_w == 12 else 'FELL'}")
if drawn != 12:
    note(f"cells read: {drawn} of 12")

bad = 0
if "--paper" in sys.argv:
    paper = " ".join(open(sys.argv[sys.argv.index("--paper") + 1], encoding="utf-8").read().split())
    for key, text in out:
        ok = " ".join(text.split()) in paper
        bad += 0 if ok else 1
        print(f"{ME} | {'OK ' if ok else 'NOT'} | the paper holds {key} as printed: {ok}")
    print(f"{ME} | strings the paper does not hold as printed: {bad} of {len(out)}; notes: {notes}")
else:
    print(f"{ME} | strings given: {len(out)}; notes: {notes}")
sys.exit(1 if bad or notes else 0)
