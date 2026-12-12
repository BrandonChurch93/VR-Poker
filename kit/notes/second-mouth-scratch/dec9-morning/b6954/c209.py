#!/usr/bin/env python3
# c209.py <base's log> <trial's log> <copy's log>  -- B6954 (4): what the one draw read, by my own list, READ ONLY from
# my three logs. No draw. Writes nothing (it prints; c209.sh keeps the print). Meets nothing. Names no value.
#  B. the rows with a mark, row by row: mark and ms on the base, the trial and the copy, and the row's first words.
#  C. the lines that name the film served ("the trial head <path>"): each of the copy's against the base's and the
#     trial's line of the same place, the path taken out: the same as both, as the base's alone, as the trial's alone,
#     or as neither; and for those not the same as the base's, the first place where the two texts part.
#  D. lines of the copy's log that speak of far dots.
import sys, re
names = ['base', 'trial', 'copy']; logs = [open(p, errors='replace').read().split('\n') for p in sys.argv[1:4]]
rowre = re.compile(r'^\s*([✓×])\s+(.*?)\s+(\d+) ?ms$')
def rows(L):
    o = []
    for s in L:
        m = rowre.match(s)
        if m: o.append((m.group(1), int(m.group(3)), m.group(2)))
    return o
R = [rows(L) for L in logs]
print('B. ROWS WITH A MARK: base %d, trial %d, copy %d. Row by row: mark and ms on base | trial | copy, then the row\'s words after the last ">"' % tuple(len(r) for r in R))
for i in range(max(len(r) for r in R)):
    c = [('%s %d' % (r[i][0], r[i][1])) if i < len(r) else 'NO LINE' for r in R]
    nm = [r[i][2].split(' > ')[-1] for r in R if i < len(r)]
    same_name = len(set(nm)) == 1; marks = set(x.split(' ')[0] for x in c)
    print('   row %2d: %-9s | %-9s | %-9s %s%s %s' % (i + 1, c[0], c[1], c[2], '' if same_name else '(THE ROWS\' WORDS DIFFER) ', 'MARKS DIFFER' if len(marks) > 1 else 'marks the same', nm[-1][:96]))
def filmlines(L):
    return [re.sub(r'\(the trial head [^)]*\)', '(HEAD)', s) for s in L if 'the trial head ' in s]
F = [filmlines(L) for L in logs]
print('C. LINES THAT NAME THE FILM SERVED: base %d, trial %d, copy %d. The copy\'s, each against the line of the same place, the path taken out:' % tuple(len(f) for f in F))
cnt = dict(both=0, base=0, trial=0, neither=0); det = []
for i, s in enumerate(F[2]):
    b = F[0][i] if i < len(F[0]) else None; t = F[1][i] if i < len(F[1]) else None
    k = 'both' if s == b and s == t else 'base' if s == b else 'trial' if s == t else 'neither'; cnt[k] += 1
    if s != b and b is not None:
        j = next((q for q in range(min(len(s), len(b))) if s[q] != b[q]), min(len(s), len(b)))
        a0 = max(0, j - 70)
        det.append('   line %2d of 16 (as %s): parts from the base\'s at letter %d of %d.\n      copy: ...%s\n      base: ...%s%s' % (i + 1, k if k != 'neither' else 'neither', j, len(s), s[a0:j + 95], b[a0:j + 95], ('\n      trial: ...%s' % t[a0:j + 95]) if (t is not None and k == 'neither') else ''))
print('   the same as both: %(both)d; as the base\'s alone: %(base)d; as the trial\'s alone: %(trial)d; as neither: %(neither)d' % cnt)
for d in det: print(d)
far = [s for s in logs[2] if re.search(r'far.?dot', s, re.I)]
print('D. LINES OF THE COPY\'S LOG THAT SPEAK OF FAR DOTS: %d%s' % (len(far), (': ' + far[0][:150]) if far else ''))
pr = [s.split('] film probe ', 1)[1] for s in logs[2] if '] film probe ' in s]
print('   probe lines in the copy\'s log: %d (base %d, trial %d); the first 24 letters of its "p3 block first": %s (base %s, trial %s)' % (len(pr), sum('] film probe ' in s for s in logs[0]), sum('] film probe ' in s for s in logs[1]),
      next((s[16:40] for s in pr if s.startswith('p3 block first: ')), 'NONE'), next((s.split('] film probe ', 1)[1][16:40] for s in logs[0] if '] film probe p3 block first: ' in s), 'NONE'), next((s.split('] film probe ', 1)[1][16:40] for s in logs[1] if '] film probe p3 block first: ' in s), 'NONE')))
