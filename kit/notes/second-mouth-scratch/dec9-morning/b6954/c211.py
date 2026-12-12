#!/usr/bin/env python3
# c211.py <base's log> <trial's log> <copy's log> <most numbers shown per line>  -- B6954 (4), third read of what the
# one draw read. READ ONLY, my three logs. No draw. Writes nothing. Meets nothing. Names no value.
#  S. the lines that begin "the page's still": paired IN THEIR ORDER (c210 paired by the words before the path and so
#     paired none of the three); the words after the path are shown so the pairing can be seen.
#  N. every paired line where the copy differs from the base's or the trial's: each number that differs, with the
#     words that stand before it in the copy's line, as copy / base / trial.
import sys, re
logs = [open(p, errors='replace').read().split('\n') for p in sys.argv[1:4]]; K = int(sys.argv[4])
def strip(s): return re.sub(r'the trial head /\S*?\.glb', 'HEAD', s)
def film(L): return [strip(s) for s in L if 'the trial head ' in s]
def key(s): return s.split('HEAD', 1)[0][-70:]
def after(s): return re.split(r'\d', s.split('HEAD', 1)[1], 1)[0].strip(' ),:')[:70]
F = [film(L) for L in logs]
num = re.compile(r'-?\d+(?:\.\d+)?')
def side(tag, s, b, t):
    ms = list(num.finditer(s)); ns = [m.group() for m in ms]; nb = num.findall(b); nt = num.findall(t)
    v = 'both' if s == b and s == t else 'the base\'s alone' if s == b else 'the trial\'s alone' if s == t else 'neither'
    if not (len(ns) == len(nb) == len(nt)):
        print('   [%s] the same as %s; the lines hold %d, %d, %d numbers (copy, base, trial); not set side by side' % (tag, v, len(ns), len(nb), len(nt))); return
    al = [q for q in range(len(ns)) if ns[q] != nb[q] or ns[q] != nt[q]]
    print('   [%s] the same as %s; of %d numbers %d differ from the base\'s, %d from the trial\'s' % (tag, v, len(ns), sum(ns[q] != nb[q] for q in al), sum(ns[q] != nt[q] for q in al)))
    for q in al[:K]:
        m = ms[q]; pre = s[max(0, m.start() - 62):m.start()].replace('\t', ' ')
        print('      ...%s >> %s / %s / %s' % (pre, ns[q], nb[q], nt[q]))
    if len(al) > K: print('      (%d more numbers that differ are left out; limit %d)' % (len(al) - K, K))
print('S. THE LINES OF THE STILL, paired in their order: base %d, trial %d, copy %d' % tuple(sum('the page\'s still' in key(x) for x in f) for f in F))
st = [[x for x in f if 'the page\'s still' in key(x)] for f in F]
for i in range(min(len(x) for x in st)):
    a = [after(x[i]) for x in st]
    print('   line %d of the still. The words after the path: copy "%s"; the same words on the base %s, on the trial %s' % (i + 1, a[2], 'YES' if a[0] == a[2] else 'NO ("%s")' % a[0], 'YES' if a[1] == a[2] else 'NO ("%s")' % a[1]))
    if a[0] == a[2] and a[1] == a[2]: side('still %d' % (i + 1), st[2][i], st[0][i], st[1][i])
print('N. THE OTHER PAIRED LINES WHERE THE COPY DIFFERS: each number that differs, the words before it, copy / base / trial')
for s in F[2]:
    k = key(s)
    if 'the page\'s still' in k: continue
    b = [x for x in F[0] if key(x) == k]; t = [x for x in F[1] if key(x) == k]
    if len(b) != 1 or len(t) != 1 or (s == b[0] and s == t[0]): continue
    side(k.strip()[-48:], s, b[0], t[0])
