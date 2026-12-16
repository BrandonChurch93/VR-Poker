# A probe, not a gate (B8651, B8658): reads one world take and says, by count, whether its talk is timed from the
# sound's files, whether any line sounds over another, which lines the take's ends cut, where its gags and its hand
# fall, and what crosses each proposed cut. Exit 1 when a line is off its file's ticks, one line is over another,
# or a line is cut by the take's end (the lead's "no cut-off").
#   python3 takecheck.py TAKE.json [MANIFEST.json] [CUTFRAME,CUTFRAME,...]
import json, math, sys

take_file = sys.argv[1]
manifest_file = sys.argv[2] if len(sys.argv) > 2 else "public/audio/manifest.json"
cuts = [int(x) for x in sys.argv[3].split(",")] if len(sys.argv) > 3 and sys.argv[3] else []
t = json.load(open(take_file))
items = json.load(open(manifest_file))["items"]
hz = t["clock"]["tickHz"]; fps = t["clock"]["captureFps"]; per = hz // fps
start = t["startTick"]; ticks = t["ticks"]; end = start + ticks
sec = lambda night_tick: (night_tick - start) / hz

def file_ticks(line_id):
    it = items.get(line_id)
    s = it["pieces"][0].get("seconds") if it and it.get("kind") == "line" and it.get("pieces") else None
    return None if s is None else max(1, math.ceil(s * hz - 1e-9))

# every line the talk started, once, as the world held it
seen = {}
for _, sl in t["slices"]["talk"]:
    for e in sl.get("started", []) + sl.get("speaking", []):
        if isinstance(e, dict) and e.get("lineId"):  # every row with a line id, whatever the talk calls it (a line, a reply)
            seen[(e["lineId"], e["startTick"])] = e
lines = sorted(seen.values(), key=lambda e: e["startTick"])
# every line row the sound was told to play (what the mix lays down)
plays = [e for e in t["sound"] if e.get("kind") == "line" and e.get("action") == "play"]
print(f"TAKE {take_file}: preset {t['preset']}, seed {t['seed']}, start tick {start}, {ticks} ticks = {ticks/hz:.3f} s = {ticks//per} frames")
print(f"LINES: {len(lines)} in the talk's slices, {len(plays)} line rows in the sound")

on = off = nofile = 0; offs = []
for e in lines:
    f = file_ticks(e["lineId"]); w = e["endTick"] - e["startTick"]
    if f is None: nofile += 1
    elif e.get("cutTick") is None and abs(w - f) <= 1: on += 1
    elif e.get("cutTick") is not None: on += 1  # a line the talk itself cut short: counted apart below
    else: off += 1; offs.append(f"{e['lineId']} world {w} file {f}")
cutbytalk = [e["lineId"] for e in lines if e.get("cutTick") is not None]
print(f"LENGTHS: {on} of {len(lines)} last their file's ticks, {off} off their file, {nofile} with no file; cut by the talk: {cutbytalk or 'none'}")
if offs: print("  off:", "; ".join(offs[:6]), "..." if len(offs) > 6 else "")

# what is heard: each play row from its tick for its file's length (or to the talk's cut)
heard = []
for p in plays:
    f = file_ticks(p["id"])
    w = next((e for e in lines if e["lineId"] == p["id"] and e["startTick"] == p["tick"]), None)
    stop = p["tick"] + (f if f is not None else (w["endTick"] - w["startTick"] if w else 0))
    if w and f is not None and abs((w["endTick"] - w["startTick"]) - f) <= 1: stop = w["endTick"]  # the world's own rounding of the file's length
    if w and w.get("cutTick") is not None: stop = min(stop, w["cutTick"])
    heard.append((p["tick"], stop, p["id"], p.get("source", "?")))
heard.sort()
over = []
for i, a in enumerate(heard):
    for b in heard[i + 1:]:
        if b[0] >= a[1]: break
        o = min(a[1], b[1], end) - max(b[0], start)  # only what sounds inside the take
        if o > 0: over.append((o, a, b))
whole_under = [(o, a, b) for o, a, b in over if b[1] <= a[1]]
print(f"ONE OVER ANOTHER (by the files' lengths): {len(over)} pairs, {len(whole_under)} with a line wholly under another")
for o, a, b in sorted(over, reverse=True)[:6]:
    print(f"  {o} ticks ({o/hz:.2f} s): {b[2]} {sec(b[0]):.2f} to {sec(b[1]):.2f} s under {a[2]} {sec(a[0]):.2f} to {sec(a[1]):.2f} s")
cut_end = [h for h in heard if h[1] > end]
cut_start = [h for h in heard if h[0] < start and h[1] > start]
print(f"CUT BY THE TAKE'S END: {len(cut_end)}" + "".join(f"  {h[2]} {sec(h[0]):.2f} s, needs {(h[1]-end)/hz:.2f} s more" for h in cut_end))
print(f"BEGUN BEFORE THE TAKE: {len(cut_start)}" + "".join(f"  {h[2]} ends {sec(h[1]):.2f} s" for h in cut_start))
inside = [h for h in heard if h[1] > start]
gaps = sorted(((inside[i + 1][0] - max(x[1] for x in inside[: i + 1])) / hz, sec(max(x[1] for x in inside[: i + 1]))) for i in range(len(inside) - 1))
print(f"LONGEST REST WITH NO LINE: {gaps[-1][0]:.2f} s from {gaps[-1][1]:.2f} s; next {gaps[-2][0]:.2f} s from {gaps[-2][1]:.2f} s")
last = max(inside, key=lambda h: h[1])
print(f"LAST LINE: {last[2]} {sec(last[0]):.2f} to {sec(last[1]):.2f} s; the take ends {ticks/hz:.2f} s")

# the gags and the hand, by the take's own sound rows and disturbances
want = ("lighter", "peanut", "ext.", "shop.", "card", "buy", "pour", "chip.push", "frost")
rows = [(e["tick"] - start, e["id"]) for e in t["sound"] if e.get("action") == "play" and e.get("kind") != "line" and e["tick"] >= start and any(k in e["id"] for k in want)]
names = {}
for tk, i in rows: names.setdefault(i, []).append(tk)
print("GAG SOUNDS (take ticks): " + "; ".join(f"{k} {v[0]}" + (f"..{v[-1]} x{len(v)}" if len(v) > 1 else "") for k, v in sorted(names.items(), key=lambda kv: kv[1][0])))
print("DISTURBANCES (take ticks): " + ", ".join(f"{d['what']} {d['tick']}" for d in t.get("disturbances", [])))

# the player's dollars not in the pot: the house card is drawn again on the tick they change
chg = []; prev = None
for tk, sl in t["slices"]["game"]:
    seats = (sl.get("view") or {}).get("seats") or {}
    pl = next((v for k, v in seats.items() if not v.get("isMan")), None)
    if pl is None: continue
    d = pl.get("dollars")
    if prev is not None and d != prev: chg.append((tk, prev, d))
    prev = d
print("PLAYER'S DOLLARS CHANGE (take tick, from, to): " + ", ".join(f"{a} {b}>{c}" for a, b, c in chg))

# what crosses each cut (a cut is a frame; the sound is one mix of the whole, so a line across a cut is not a fault)
for c in cuts:
    tk = start + c * per
    lc = [h[2] for h in heard if h[0] < tk < h[1]]
    sc = [e["id"] for e in t["sound"] if e.get("action") == "play" and e.get("kind") != "line" and not e.get("loop") and tk - 2 * hz < e["tick"] < tk]
    print(f"CUT frame {c} (take tick {c*per}, {c/fps:.2f} s): on a piece of 15 frames {'yes' if c % 15 == 0 else 'NO'}; lines sounding across it {lc or 'none'}; sounds begun in the 2 s before {len(sc)} {sorted(set(sc))[:6]}")

bad = off + len(whole_under) + len(over) + len(cut_end)
print(("FAIL" if bad else "PASS") + f": {off} lines off their files, {len(over)} one over another, {len(cut_end)} cut by the take's end")
sys.exit(1 if bad else 0)
