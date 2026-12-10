#!/usr/bin/env python3
"""rerun_on.py <tool.py> <film head glb> <film seat rest png> <film close rest png> [the tool's own words...]
Runs ONE reading tool of mine UNCHANGED on the join's rest (B5938 (2)): each file the tool opens by one of the names below is given the join's
file in its place; nothing else of the tool is touched, no bar, no recipe. Run from the clone, under ulimit -v 3000000. At the end it prints
which names were given another file and how often, and every other .png, .json, .glb or .ts the tool opened (so a name I missed is seen).
 the bare rest's page read /tmp/vh/pw/restb.<tier>.json      -> /tmp/vh/pwj/restb.<tier>.json (the page's read on the tip's export)
 my bare film rest stills (drawB, seat and close)             -> the two film stills named on the line (D3 or D4)
 my bare rough rest stills (draw1_rough_placed)               -> D1's (rough as the tip stands)
 public/assets/men/vince-head.film.glb (the clone's)          -> the film head named on the line
 /tmp/vh/game/src/world/lights.ts                             -> the export's src/world/lights.ts
NOT changed and so to be read with care in the tool's print: numbers the tool carries in its own text for the bare rest (the line's row: film
366, rough 365; any px lists), and what it asks of git about my game tree."""
import sys, builtins, runpy, collections
tool, fhead, fseat, fclose = sys.argv[1:5]; J = "/tmp/vh/joinrest"
MAP = {"/tmp/vh/pw/restb.film.json": "/tmp/vh/pwj/restb.film.json", "/tmp/vh/pw/restb.rough.json": "/tmp/vh/pwj/restb.rough.json",
       "/tmp/vh/lower4/drawB/vince_film_seat_rest.png": fseat, "/tmp/vh/lower4/drawB/vince_film_close_rest.png": fclose,
       "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png": J + "/D1_rough/vince_rough_seat_rest.png", "/tmp/vh/normals/draw1_rough_placed/vince_rough_close_rest.png": J + "/D1_rough/vince_rough_close_rest.png",
       "public/assets/men/vince-head.film.glb": fhead, "/tmp/vh/game/src/world/lights.ts": "/tmp/vh/tip/src/world/lights.ts"}
for v in MAP.values(): assert "references/approved" not in v
used = collections.Counter(); other = collections.Counter(); _open = builtins.open
def op(f, *a, **k):
    if isinstance(f, str):
        if f in MAP: used[f] += 1; f = MAP[f]
        elif f.rsplit(".", 1)[-1] in ("png", "json", "glb", "ts"): other[f] += 1
    return _open(f, *a, **k)
builtins.open = op
print("rerun_on: %s | film head %s | film stills %s, %s" % (tool, fhead, fseat, fclose), flush=True)
sys.argv = [tool] + sys.argv[5:]; ec = 0
try: runpy.run_path(tool, run_name="__main__")
except SystemExit as e: ec = e.code if isinstance(e.code, int) else (0 if e.code is None else 1)
finally:
    print("rerun_on: names given the join's file: %s" % "; ".join("%s x%d" % (k, v) for k, v in sorted(used.items())))
    print("rerun_on: names of MAP never opened: %s" % [k for k in MAP if k not in used]); print("rerun_on: other files opened: %s" % "; ".join("%s x%d" % (k, v) for k, v in sorted(other.items())))
sys.exit(ec)
