#!/usr/bin/env python3
# pairs.py <log pair n> <log trial>: every row of the two gate logs side by side (passed/failed), and every printed
# line of a row (stdout) that differs between the two. Reads two files; writes nothing.
import re, sys
def rows(p):
    out = {}; seen = {}
    cur = None; said = {}
    for ln in open(p, errors='replace'):
        ln = ln.rstrip('\n')
        m = re.match(r'^stdout \| (.*)$', ln)
        if m: cur = m.group(1); continue
        if cur is not None:
            if ln.strip() == '': cur = None; continue
            said.setdefault(cur, []).append(ln)
    fails = set()
    for ln in open(p, errors='replace'):
        m = re.match(r'^ FAIL  (\|\w+\| .*)$', ln.rstrip('\n'))
        if m: fails.add(m.group(1))
    marks = {}
    file = None
    for ln in open(p, errors='replace'):
        ln = ln.rstrip('\n')
        m = re.match(r'^ (✓|❯|↓) (\|\w+\| \S+)', ln)
        if m: file = m.group(2); n = {}; continue
        m = re.match(r'^\s{3,}(✓|×|↓|⊘) (.*?)(\s+\d+ms)?$', ln)
        if m and file:
            k = (file, m.group(2).strip()); c = seen.get(k, 0); seen[k] = c + 1
            marks[(file, m.group(2).strip(), c)] = m.group(1)
    return said, fails, marks
a_said, a_f, a_m = rows(sys.argv[1]); b_said, b_f, b_m = rows(sys.argv[2])
print('rows marked: pair n', len(a_m), 'trial', len(b_m))
from collections import Counter
print('pair n', Counter(a_m.values()), 'trial', Counter(b_m.values()))
print('FAIL lines: pair n', len(a_f), 'trial', len(b_f))
print('red on the trial and not on pair n:'); [print('  ', x[:230]) for x in sorted(b_f - a_f)]
print('red on pair n and not on the trial:'); [print('  ', x[:230]) for x in sorted(a_f - b_f)]
print('rows whose mark differs:')
for k in sorted(set(a_m) | set(b_m)):
    if a_m.get(k) != b_m.get(k): print('  ', a_m.get(k), '->', b_m.get(k), k[0], '>', k[1][:160], '#%d' % k[2])
want = re.compile(sys.argv[3]) if len(sys.argv) > 3 else None
print('printed lines that differ (pair n / trial):')
num = re.compile(r'\d+ms\b')
for k in sorted(set(a_said) | set(b_said)):
    A = a_said.get(k, []); B = b_said.get(k, [])
    if A != B:
        if want and not want.search(k + ' '.join(A + B)): continue
        print('ROW', k[:200])
        for i in range(max(len(A), len(B))):
            x = A[i] if i < len(A) else '(none)'; y = B[i] if i < len(B) else '(none)'
            if x != y: print('   n:', x[:700]); print('   t:', y[:700])
