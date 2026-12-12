#!/usr/bin/env python3
# c266.py <print limit> <what> <context> <root or file> [more roots or files]  -- B7225 (ASK 3): a read BY FILE of fit_mouth.py (mine).
#  No start, no load of the file, nothing run from it: its text alone is opened for reading and its lines printed.
#  <what> is either a regular expression (lines that match are printed with <context> lines about each), or, if it begins
#  with "@", a list of line ranges, as @1240-1310,1400-1420 (those lines are printed; <context> is not used).
#  Each root is walked for files named fit_mouth.py (.git and node_modules passed over); a file given is read as it is.
#  For each file found: its path, its lines, its sha256 (12), then the lines asked. Lines cut at 230 letters.
#  It changes nothing, deletes nothing, names no value and calls nothing MET.
import sys, os, re, hashlib
lim = int(sys.argv[1]); what = sys.argv[2]; ctx = int(sys.argv[3]); roots = sys.argv[4:]
out = []; P = out.append; files = []
for r in roots:
    if os.path.isfile(r): files.append(r); continue
    for dp, dn, fn in os.walk(r):
        dn[:] = [d for d in dn if d not in ('.git', 'node_modules')]
        if 'fit_mouth.py' in fn: files.append(os.path.join(dp, 'fit_mouth.py'))
P('c266.py: what %s, context %d; files named fit_mouth.py found under %s: %d' % (what, ctx, ', '.join(roots), len(files)))
seen = {}
for f in files:
    raw = open(f, 'rb').read(); sh = hashlib.sha256(raw).hexdigest()[:12]; ls = raw.decode('utf-8', 'replace').split('\n')
    if sh in seen: P('FILE %s: %d lines, sha256 %s: the very bytes of %s; not printed again.' % (f, len(ls), sh, seen[sh])); continue
    seen[sh] = f; P('FILE %s: %d lines, sha256 %s' % (f, len(ls), sh)); keep = set()
    if what.startswith('@'):
        for part in what[1:].split(','):
            a, b = part.split('-'); keep.update(range(int(a), int(b) + 1))
    else:
        rx = re.compile(what); hit = [i + 1 for i, l in enumerate(ls) if rx.search(l)]
        P('   lines that match: %d' % len(hit))
        for h in hit: keep.update(range(h - ctx, h + ctx + 1))
    last = None
    for n in sorted(k for k in keep if 1 <= k <= len(ls)):
        if last is not None and n != last + 1: P('   ...')
        P('   %5d: %s' % (n, ls[n - 1][:230])); last = n
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing loaded, nothing changed, nothing deleted. It names no value and calls nothing MET.')
tag = hashlib.sha256((what + '|' + '|'.join(roots)).encode()).hexdigest()[:6]
open('/tmp/l99/c266py.%s.full.txt' % tag, 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l)
print('(%d lines left out of %d; limit %d; the whole print in /tmp/l99/c266py.%s.full.txt)' % (max(0, len(out) - lim), len(out), lim, tag))
