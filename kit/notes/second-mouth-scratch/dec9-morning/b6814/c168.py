#!/usr/bin/env python3
# c168.py <print limit> <film glb> [<film glb> ...]  -- B6828: which extras each head file carries that the faces' code
# reads for the six eye weights: blinkShutAt and eyeTurnDegrees (STATED by the faces' owner through the lead: head.ts line
# 163, face.ts line 276, live.ts lines 595 to 603 and 755 to 763). By file: the glb's JSON alone, every "extras" at any
# depth. Writes nothing. It meets nothing.
import sys, json, struct, hashlib
lim = int(sys.argv[1]); lines = []
def walk(o, path, found):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ('blinkShutAt', 'eyeTurnDegrees'): found.append((path + '.' + k, json.dumps(v, sort_keys=True)))
            walk(v, path + '.' + k, found)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            nm = v.get('name') if isinstance(v, dict) else None
            walk(v, '%s[%d%s]' % (path, i, ' ' + nm if nm else ''), found)
res = {}
for f in sys.argv[2:]:
    raw = open(f, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); found = []; walk(J, '', found)
    res[f] = found
    lines.append('%s (sha256 %s): keys blinkShutAt or eyeTurnDegrees found %d%s' % (f, hashlib.sha256(raw).hexdigest()[:8], len(found), '' if found else ': the file leaves both out'))
    for p, v in found: lines.append('  %s = %s' % (p[-110:], v[:110]))
fs = sys.argv[2:]
if len(fs) == 2: lines.append('the two files carry the same keys with the same values: %s' % ('YES' if sorted(v for p, v in res[fs[0]]) == sorted(v for p, v in res[fs[1]]) and sorted(p for p, v in res[fs[0]]) == sorted(p for p, v in res[fs[1]]) else 'NO'))
lines.append('far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
for s in lines[:lim]: print(s[:240])
print('(%d lines left out of %d)' % (max(0, len(lines) - lim), len(lines)))
