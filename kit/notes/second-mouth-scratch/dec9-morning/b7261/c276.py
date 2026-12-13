# c276.py <limit> <label> show <file> <line> [<line> ...]
# c276.py <limit> <label> make <src file> <dst file under /tmp/l99> <subs json>
# show: the named lines of a file, whole, wrapped at 300 letters. Read only.
# make: a copy of <src> at <dst> with each {"old": ..., "new": ...} of the subs file put in; each old must stand exactly once in
#       the source, else nothing is written. <dst> must not stand yet and must lie under /tmp/l99. The source is not written.
# Nothing is run, nothing started, nothing deleted. It calls nothing MET.
import sys, json, hashlib, os
LIM = int(sys.argv[1]); LAB = sys.argv[2]; MODE = sys.argv[3]
out = []
def P(s): out.append(s)
def wrap(tag, s):
    for k in range(0, max(len(s), 1), 300):
        P('   %s%s' % (tag if k == 0 else ' ' * len(tag), s[k:k + 300]))
sha = lambda b: hashlib.sha256(b).hexdigest()[:12]
if MODE == 'show':
    F = sys.argv[4]; b = open(F, 'rb').read(); L = b.decode('utf8').split('\n')
    P('c276.py: label %s; show; %s: sha256 %s, %d lines.' % (LAB, F, sha(b), len(L) - (1 if L[-1] == '' else 0)))
    for n in sys.argv[5:]:
        n = int(n); wrap('%d: ' % n, L[n - 1])
elif MODE == 'make':
    SRC, DST, SUBS = sys.argv[4], sys.argv[5], sys.argv[6]
    b = open(SRC, 'rb').read(); t = b.decode('utf8'); subs = json.load(open(SUBS))
    P('c276.py: label %s; make; source %s: sha256 %s, %d bytes. Subs %s: sha256 %s, %d of them.' % (LAB, SRC, sha(b), len(b), SUBS, sha(open(SUBS, 'rb').read()), len(subs)))
    ok = os.path.abspath(DST).startswith('/tmp/l99/') and not os.path.exists(DST)
    if not ok: P('   %s stands already or lies outside /tmp/l99: NOTHING WRITTEN.' % DST)
    n = t
    for k, s in enumerate(subs):
        c = t.count(s['old'])
        P('   sub %d: the old stands %d time(s) in the source.' % (k + 1, c))
        if c != 1: ok = False
        n = n.replace(s['old'], s['new'])
    if ok:
        os.makedirs(os.path.dirname(DST), exist_ok=True)
        open(DST, 'wb').write(n.encode('utf8'))
        A = t.split('\n'); B = n.split('\n')
        P('WRITTEN %s: sha256 %s, %d bytes, %d lines (the source %d lines).' % (DST, sha(n.encode('utf8')), len(n.encode('utf8')), len(B) - 1, len(A) - 1))
        if len(A) == len(B):
            d = [i for i in range(len(A)) if A[i] != B[i]]
            P('LINES THAT DIFFER: %d: %s' % (len(d), ', '.join(str(i + 1) for i in d)))
            for i in d:
                wrap('%d was: ' % (i + 1), A[i]); wrap('%d is:  ' % (i + 1), B[i])
        else:
            P('The line count changed; lines not set side by side.')
    else:
        P('NOTHING WRITTEN.')
else:
    P('c276.py: mode %s unknown; nothing done.' % MODE)
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('By file only. The source not written. Nothing run, nothing started, nothing deleted. It calls nothing MET.')
full = '/tmp/l99/c276py.%s.full.txt' % LAB
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:400])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
