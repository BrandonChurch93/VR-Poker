#!/usr/bin/env python3
"""SCRATCH t2_far4.py <glbio dir> <rough glb> <part glb> <far_keep dir> <points, comma> <near record.json>...
B6011 (5c), NOT MET line 4: b5995/t2_far.py run as it lies but for ONE line: the far eye lays the FILE NAMED (its rest points and the kept weights,
through the kept place of the mesh: t2_far.py's own "mine") in place of the records' posed points, since the file read (wr2) differs from the
records' file at point 6714. Its words, its rules and its prints are t2_far.py's. Nothing is written; no bar."""
import sys
s = open('/tmp/l17/b5995/t2_far.py').read(); a = "FAR[tick] = dict(px=px, W=Wd, "; assert s.count(a) == 1; exec(compile(s.replace(a, "FAR[tick] = dict(px=px, W=mine, "), 't2_far.py', 'exec'))
