#!/usr/bin/env python3
# c108read.py: prints the c108 side print of a kept log, one row of px a line. Makes nothing, draws nothing, changes no file.
# use: c108read.py <log>
import re, sys

txt = open(sys.argv[1]).read().split('\n')
hit = [l for l in txt if 'SCRATCH c108' in l]
print("the c108 print lines in %s: %d" % (sys.argv[1].split('/')[-1], len(hit)))
for l in hit[:1]:
    body = l.split("by the parts' picture): ", 1)[-1]
    for side in body.split(" | "):
        head, _, rws = side.partition("): ")
        print("  " + head + ")")
        beyond = {}
        for r in rws.split("; y "):
            r = r if r.startswith("y ") else "y " + r
            print("     " + r)
            b = r.split("beyond the dark to x", 1)
            if len(b) == 2:
                for nm, xa, xb in re.findall(r'([a-z ]+?) x (\d+) to (\d+) \(Lum', b[1].split(": ", 1)[-1]):
                    beyond[nm.strip(", ")] = beyond.get(nm.strip(", "), 0) + int(xb) - int(xa) + 1
        if beyond:
            print("     beyond the dark, px by name: " + ", ".join("%s %d" % (k, v) for k, v in sorted(beyond.items(), key=lambda t: -t[1])))
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
