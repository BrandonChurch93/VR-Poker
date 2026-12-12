#!/usr/bin/env python3
# c272.py <print limit> <label> <needle> <ends, as .ts,.json or *> <root> [more roots]  -- B7239 (ASK 2 and ASK 3): a search BY FILE.
#  No start, nothing loaded, nothing run: each text file under the roots is opened for reading and the lines that hold <needle>
#  are printed, each with its path and line number and up to 260 letters about the needle's first place in the line.
#  Passed over and never opened: .git, node_modules, any folder named approved (references/approved is not handed to this tool),
#  files over 12 MB, and files that are not text (a zero byte in the first 4,096). Files whose bytes are the very same as one
#  already searched (by sha256) are named and not printed again.
#  It changes nothing, deletes nothing, names no value and calls nothing MET.
import sys, os, hashlib
lim = int(sys.argv[1]); label = sys.argv[2]; needle = sys.argv[3]; ends = sys.argv[4]; roots = sys.argv[5:]
ok_end = (lambda f: True) if ends == '*' else (lambda f: f.endswith(tuple(ends.split(','))))
out = []; P = out.append; seen = {}; nfiles = 0; nhit = 0; twins = 0
nb = needle.encode()
for r in roots:
    for dp, dn, fn in os.walk(r):
        dn[:] = sorted(d for d in dn if d not in ('.git', 'node_modules', 'approved'))
        for f in sorted(fn):
            p = os.path.join(dp, f)
            if not ok_end(f) or os.path.islink(p): continue
            try:
                if os.path.getsize(p) > 12 * 1024 * 1024: continue
                raw = open(p, 'rb').read()
            except Exception: continue
            if b'\0' in raw[:4096]: continue
            nfiles += 1
            if nb not in raw: continue
            sh = hashlib.sha256(raw).hexdigest()[:12]
            if sh in seen: twins += 1; P('FILE %s: the very bytes of %s; not printed again.' % (p, seen[sh])); continue
            seen[sh] = p; ls = raw.decode('utf-8', 'replace').split('\n'); hits = [(i + 1, l) for i, l in enumerate(ls) if needle in l]
            P('FILE %s: %d lines, sha256 %s; lines that hold it: %d' % (p, len(ls), sh, len(hits)))
            for n, l in hits[:12]:
                k = l.find(needle); a = max(0, k - 110); nhit += 1
                P('   %5d: %s%s%s' % (n, '...' if a else '', l[a:a + 260], '...' if a + 260 < len(l) else ''))
            if len(hits) > 12: P('   (%d more lines of this file not printed)' % (len(hits) - 12))
P('c272.py: label %s; needle %s; ends %s; roots %s. Text files opened %d; files that hold it %d (and %d more with the very bytes of one of them); lines printed %d.' % (label, needle, ends, ', '.join(roots), nfiles, len(seen), twins, nhit))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing loaded, nothing changed, nothing deleted. It names no value and calls nothing MET.')
open('/tmp/l99/c272py.%s.full.txt' % label, 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:400])
print('(%d lines left out of %d; limit %d; the whole print in /tmp/l99/c272py.%s.full.txt)' % (max(0, len(out) - lim), len(out), lim, label))
