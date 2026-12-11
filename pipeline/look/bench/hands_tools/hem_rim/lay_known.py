# lay_known.py: where hem_rows_g.py as it stands (file not touched) puts the hem's lay on six held stills whose hem did not move, against
# the lay it finds on the standing still; by the old tool (HEM_ZERO unset) and the one rule (HEM_ZERO=sub). 16 lines a tier (lines400.txt).
# The lay is the tool's own, saved by its HEM_FIT_DIR / HEM_FIT_MODE=save; the last 3 px by its own lay and by the standing still's kept lay.
import subprocess, sys, os, re, shutil
import numpy as np
TOOL = '/tmp/wp/thr2/hem_rows_g.py'; K = '/tmp/wp/lay/k'; W = '225'
LN = [l.strip().split('|') for l in open('/tmp/wp/thr2/lines400.txt') if '|' in l]
def run(f, tag, tool, mode, d):
    env = dict(os.environ, HEM_FIT_DIR=d, PYTHONDONTWRITEBYTECODE='1')
    if mode: env['HEM_FIT_MODE'] = 'save'
    if tool == 'one rule': env['HEM_ZERO'] = 'sub'
    else: env.pop('HEM_ZERO', None)
    args = ['%s|x %s_%s|%s|%s' % (f, tag, n.replace(', ', '_'), p, W) for n, p in LN]
    o = subprocess.run([sys.executable, TOOL] + args, capture_output=True, text=True, env=env)
    r = {}
    for l in o.stdout.split('\n'):
        m = re.match(r'x (\S+): .*last 3 px ([\d.]+);', l)
        if m: r[m.group(1)] = float(m.group(2))
    assert len(r) == len(LN), o.stderr[-300:]
    return r
res = {}
for tool in ('old tool', 'one rule'):
    for tier in ('rough', 'film'):
        tg = '%s_%s' % (tool.replace(' ', ''), tier); d0 = '%s/%s_stand' % (K, tg); os.makedirs(d0, exist_ok=True)
        st = '/tmp/wp/thr2/of_%s/as_it_stands.png' % tier
        own0 = run(st, tg, tool, True, d0); kept0 = run(st, tg, tool, False, d0)
        res[(tool, tier, 'control')] = max(abs(own0[k] - kept0[k]) for k in own0)
        for still in ('turn', 'shade', 'both'):
            f = '/tmp/wp/thr2/oh_%s/%s.png' % (tier, still); d1 = '%s/%s_%s' % (K, tg, still); os.makedirs(d1, exist_ok=True)
            own = run(f, tg, tool, True, d1); kept = run(f, tg, tool, False, d0)
            for n, p in LN:
                key = '%s_%s' % (tg, n.replace(', ', '_')); a = np.load('%s/%s.npy' % (d0, key)); b = np.load('%s/%s.npy' % (d1, key)); dd = b - a
                res[(tool, tier, still, n)] = (float(dd.mean()), float(np.abs(dd).max()), own[key], kept[key], own0[key])
for tool in ('old tool', 'one rule'):
    for tier in ('rough', 'film'): print('control, %s, %s: the kept lay on its own still, last 3 px off by %.3f at most over 16 lines' % (tool, tier, res[(tool, tier, 'control')]))
print()
for still in ('turn', 'shade', 'both'):
    for tier in ('rough', 'film'):
        for n, p in LN:
            a = res[('old tool', tier, still, n)]; b = res[('one rule', tier, still, n)]
            print('%-5s off | %-5s %-13s | old tool: lay %+6.2f px at the mean (%5.2f at most); last 3 px own lay %.3f, kept lay %.3f (standing %.3f) | one rule: lay %+6.2f (%5.2f); last 3 px %.3f, %.3f (standing %.3f)' % (still, tier, n, a[0], a[1], a[2], a[3], a[4], b[0], b[1], b[2], b[3], b[4]))
    print()
print('COUNTS (stretches alone: 12 a still and tool; whole lines: 4)')
for still in ('turn', 'shade', 'both'):
    for tool in ('old tool', 'one rule'):
        S = [res[(tool, t, still, n)] for t in ('rough', 'film') for n, p in LN if 'whole' not in n]; Wh = [res[(tool, t, still, n)] for t in ('rough', 'film') for n, p in LN if 'whole' in n]
        m = np.array([s[0] for s in S]); l3 = np.array([s[2] - s[3] for s in S])
        print('%-5s off, %s: stretches: lay at the mean %+.2f to %+.2f px; within 0.45 px on %d of 12; within 1.0 on %d; off by 3 to 8 toward the cuff on %d; over 1 px on %d (toward the cuff %d, the other way %d) | last 3 px own less kept %+.3f to %+.3f; within 0.05 on %d; +0.15 to +0.45 on %d | whole lines: lay %s; last 3 px own less kept %s' % (
            still, tool, m.min(), m.max(), int((np.abs(m) <= 0.45).sum()), int((np.abs(m) <= 1.0).sum()), int(((m <= -3) & (m >= -8)).sum()), int((np.abs(m) > 1).sum()), int((m < -1).sum()), int((m > 1).sum()), l3.min(), l3.max(), int((np.abs(l3) <= 0.05).sum()), int(((l3 >= 0.15) & (l3 <= 0.45)).sum()),
            ', '.join('%+.2f' % s[0] for s in Wh), ', '.join('%+.3f' % (s[2] - s[3]) for s in Wh)))
keys = [(t, s, n) for s in ('turn', 'shade', 'both') for t in ('rough', 'film') for n, p in LN]
d = np.array([res[('one rule',) + k][0] - res[('old tool',) + k][0] for k in keys]); ko = sum(1 for k in keys if abs(res[('old tool',) + k][0]) <= 0.45); kn = sum(1 for k in keys if abs(res[('one rule',) + k][0]) <= 0.45)
print('\nthe one rule against the old tool, %d lines and stills: the two lays within 0.5 px on %d; the greatest apart %.2f px | the known answer (0 px) within 0.45 px: old tool %d of %d, one rule %d of %d' % (len(keys), int((np.abs(d) <= 0.5).sum()), np.abs(d).max(), ko, len(keys), kn, len(keys)))
