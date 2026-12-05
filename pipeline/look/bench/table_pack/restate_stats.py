#!/usr/bin/env python3
"""B967: restates sizeBytes and sizeMb of a table stats file from the file on disk, by the build scripts' own words
(build_table.py 910-911, build_props.py 1695-1696: os.path.getsize, round(bytes / (1024 * 1024), 3)). No other field
is read or written. Usage: restate_stats.py <file.glb> <file.stats.json>"""
import json, os, re, sys
glb, stats = sys.argv[1], sys.argv[2]
assert not glb.endswith(".film.glb"), "no film file"
size = os.path.getsize(glb)
text = open(stats).read()
was = json.loads(text)
new, a = re.subn(r'"sizeBytes": \d+', '"sizeBytes": %d' % size, text)
new, b = re.subn(r'"sizeMb": [\d.]+', '"sizeMb": %s' % json.dumps(round(size / (1024 * 1024), 3)), new)
assert a == 1 and b == 1
open(stats, "w").write(new)
now = json.loads(new)
assert {k: v for k, v in now.items() if k not in ("sizeBytes", "sizeMb")} == {k: v for k, v in was.items() if k not in ("sizeBytes", "sizeMb")}
print(json.dumps({"stats": stats, "sizeBytes": [was["sizeBytes"], now["sizeBytes"]], "sizeMb": [was["sizeMb"], now["sizeMb"]]}))
