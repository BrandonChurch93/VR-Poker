#!/usr/bin/env python3
# c210.py <base's log> <trial's log> <copy's log>  -- B6954 (4), second read of what the one draw read. READ ONLY, my
# three logs. No draw. Writes nothing. Meets nothing. Names no value.
#  E2. each FAIL block of the copy's log: the row's first words and the first line after it that gives the reason.
#  C2. the lines that name the film served, the path taken out EVERYWHERE (c209's part C took it out in brackets only),
#      paired by the words before the path, not by place: for each of the copy's lines, how many of its numbers differ
#      from the base's and from the trial's line, and the first numbers that differ, copy / base / trial.
import sys, re
logs = [open(p, errors='replace').read().split('\n') for p in sys.argv[1:4]]
C = logs[2]
print('E2. THE COPY\'S LOG, each FAIL block: the row, then its reason')
fl = [i for i, s in enumerate(C) if re.match(r'^\s*FAIL\s', s)]
for n, i in enumerate(fl):
    nm = C[i].split(' > ')[-1].strip()
    end = fl[n + 1] if n + 1 < len(fl) else min(len(C), i + 60)
    why = next((C[j].strip() for j in range(i + 1, end) if re.match(r'^\s*(AssertionError|Error|TypeError|TimeoutError|ReferenceError)\b', C[j]) or 'timed out' in C[j]), 'NO REASON LINE FOUND IN THE BLOCK')
    print('   %d. %s' % (n + 1, nm[:150])); print('      WHY: %s' % why[:330])
def strip(s): return re.sub(r'the trial head /\S*?\.glb', 'HEAD', s)
def film(L): return [strip(s) for s in L if 'the trial head ' in s]
def key(s): return s.split('HEAD', 1)[0][-70:]
F = [film(L) for L in logs]
num = re.compile(r'-?\d+(?:\.\d+)?')
print('C2. LINES THAT NAME THE FILM, the path taken out everywhere: base %d, trial %d, copy %d. Paired by the words before the path.' % tuple(len(f) for f in F))
tot = dict(both=0, base=0, trial=0, neither=0, nopair=0)
for i, s in enumerate(F[2]):
    k = key(s); b = [x for x in F[0] if key(x) == k]; t = [x for x in F[1] if key(x) == k]
    kk = k.strip()[-58:]
    if len(b) != 1 or len(t) != 1:
        tot['nopair'] += 1; print('   %2d. [%s] NO ONE LINE TO PAIR WITH (base %d, trial %d). It says: %s' % (i + 1, kk, len(b), len(t), s.split('HEAD', 1)[1][:230])); continue
    b = b[0]; t = t[0]
    v = 'both' if s == b and s == t else 'base' if s == b else 'trial' if s == t else 'neither'; tot[v] += 1
    ns, nb, nt = num.findall(s), num.findall(b), num.findall(t)
    if v == 'both': print('   %2d. [%s] the same as both' % (i + 1, kk)); continue
    if not (len(ns) == len(nb) == len(nt)):
        print('   %2d. [%s] the same as %s; the three lines hold %d, %d, %d numbers (copy, base, trial), so not set side by side here' % (i + 1, kk, v, len(ns), len(nb), len(nt))); continue
    db = [q for q in range(len(ns)) if ns[q] != nb[q]]; dt = [q for q in range(len(ns)) if ns[q] != nt[q]]; al = sorted(set(db) | set(dt))
    print('   %2d. [%s] the same as %s; of %d numbers %d differ from the base\'s, %d from the trial\'s. Copy/base/trial at the first %d: %s' % (i + 1, kk, v, len(ns), len(db), len(dt), min(7, len(al)), '; '.join('%s/%s/%s' % (ns[q], nb[q], nt[q]) for q in al[:7])))
print('   IN ALL: the same as both %(both)d; as the base\'s alone %(base)d; as the trial\'s alone %(trial)d; as neither %(neither)d; with no one line to pair %(nopair)d' % tot)
