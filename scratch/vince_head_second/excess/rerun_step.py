#!/usr/bin/env python3
"""rerun_step.py <tool.py> <film head glb> <the step's film folder> <the step's rough folder> [the tool's own words...]
rerun_on.py as pushed (1c3ef28c), with ONE change: the files given in place of the bare rest's are a ladder step's own (B5946 (2)), named on the line:
 /tmp/vh/pw/restb.<tier>.json -> <the step's tier folder>/restb.<tier>.json (that step's page read); my bare film stills -> the step's film stills;
 my bare rough stills -> the step's rough stills; the clone's film head -> the one named; the game tree's lights.ts -> the export's.
Run from the clone, under ulimit -v 3000000. Prints which names were given another file and every other .png, .json, .glb, .ts opened."""
import sys, builtins, runpy, collections
tool, fhead, SF, SR = sys.argv[1:5]
MAP = {"/tmp/vh/pw/restb.film.json": SF + "/restb.film.json", "/tmp/vh/pw/restb.rough.json": SR + "/restb.rough.json",
       "/tmp/vh/lower4/drawB/vince_film_seat_rest.png": SF + "/vince_film_seat_rest.png", "/tmp/vh/lower4/drawB/vince_film_close_rest.png": SF + "/vince_film_close_rest.png",
       "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png": SR + "/vince_rough_seat_rest.png", "/tmp/vh/normals/draw1_rough_placed/vince_rough_close_rest.png": SR + "/vince_rough_close_rest.png",
       "public/assets/men/vince-head.film.glb": fhead, "/tmp/vh/game/src/world/lights.ts": "/tmp/vh/tip/src/world/lights.ts"}
for v in MAP.values(): assert "references/approved" not in v
used = collections.Counter(); other = collections.Counter(); _open = builtins.open
def op(f, *a, **k):
    if isinstance(f, str):
        if f in MAP: used[f] += 1; f = MAP[f]
        elif f.rsplit(".", 1)[-1] in ("png", "json", "glb", "ts"): other[f] += 1
    return _open(f, *a, **k)
builtins.open = op
print("rerun_step: %s | film head %s | step folders %s, %s" % (tool, fhead, SF, SR), flush=True)
sys.argv = [tool] + sys.argv[5:]; ec = 0
try: runpy.run_path(tool, run_name="__main__")
except SystemExit as e: ec = e.code if isinstance(e.code, int) else (0 if e.code is None else 1)
finally:
    print("rerun_step: names given the step's file: %s" % "; ".join("%s x%d" % (k, v) for k, v in sorted(used.items())))
    print("rerun_step: names of MAP never opened: %s" % [k for k in MAP if k not in used]); print("rerun_step: other files opened: %s" % "; ".join("%s x%d" % (k, v) for k, v in sorted(other.items())))
sys.exit(ec)
