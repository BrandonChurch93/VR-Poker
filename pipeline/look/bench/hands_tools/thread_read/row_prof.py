# row_prof.py: no picture opened. From row_own.py's profiles (row_prof.json, 0.5 px steps across each row from its top): the form of a row
# and of the dark beside it, in px, in W and as a share of the twin rows' gap (a measure that does not hang on how the cuff is seen).
#  thread  the width of the red less blue at half its height over the cloth's
#  dark    on each side: where the luma is least within 0.035 W of the top, how deep (over the cuff's median), and how wide it is where the
#          luma lies under the half way between that least and 1
# Beside it, by file (build_hands.py lines 721 to 745): the script's thread and trough in v, laid in the still by the twin rows' gap
# (0.02576 of v between the rows at 0.745 and 0.885 of the cuff).
import json, numpy as np
D = json.load(open('/tmp/wp/thr2/row_prof.json')); HALF, TR, GAPV = 0.00232, 0.0044, (0.885 - 0.745) * (0.192 - 0.008)
d = np.linspace(0, 0.02, 20001); band = np.exp(-(d / HALF) ** 4); tr = np.exp(-(d / TR) ** 2) * (1 - band); k = int(np.argmax(tr)); fw = 2 * HALF * np.log(2) ** 0.25
under = d[tr >= tr[k] / 2]; print('by file: the thread is %.5f of v wide at half height (%.3f of the gap); the trough is deepest %.5f of v from the row\'s middle (%.3f of the gap), where it holds %.3f of its bell, so the colour is multiplied by %.3f there (linear light); it is over half of that from %.5f to %.5f of v off (%.3f of the gap wide)' % (fw, fw / GAPV, d[k], d[k] / GAPV, tr[k], 1 - 0.35 * 0.55 * tr[k], under[0], under[-1], (under[-1] - under[0]) / GAPV))
def form(r):
    t, lu, rb = np.array(r['t']), np.array(r['lu']), np.array(r['rb']); W, g = r['W'], r['gap_px']; o = np.argsort(t); t, lu, rb = t[o], lu[o], rb[o]
    k0 = int(np.argmin(np.abs(t))); h = r['cloth'] + (rb[k0] - r['cloth']) / 2
    def cross(step):
        i = k0
        while 0 < i + step < len(t) - 1 and rb[i + step] >= h: i += step
        j = i + step; return t[i] + (t[j] - t[i]) * (rb[i] - h) / (rb[i] - rb[j]) if rb[i] != rb[j] else t[i]
    thr = cross(1) - cross(-1); out = [thr]
    for sgn in (1, -1):
        w = (sgn * t > 0) & (sgn * t <= 0.035 * W); ii = np.where(w)[0]; i = ii[np.argmin(lu[ii])]; lv = (lu[i] + 1) / 2; a = b = i
        while a - 1 >= 0 and lu[a - 1] < lv: a -= 1
        while b + 1 < len(t) and lu[b + 1] < lv: b += 1
        out += [abs(t[i]), lu[i], (b - a + 1) * 0.5]
    return out, W, g
groups = [('the copies, at the top', lambda r: not r['name'].startswith('ours') and 'at its top' in r['tag']), ("ours on the own line, as laid", lambda r: r['name'].startswith('ours') and 'as laid' in r['tag'])]
for gname, pick in groups:
    R = [(r, form(r)) for r in D if pick(r)]; print(gname + ': %d rows; the twin rows\' gap %.1f to %.1f px = %.3f to %.3f W' % (len(R), min(f[2] for _, f in R), max(f[2] for _, f in R), min(f[2] / f[1] for _, f in R), max(f[2] / f[1] for _, f in R)))
    for r, (o, W, g) in R:
        print('   %-26s %-22s thread %.1f px = %.3f W = %.2f of the gap | hem side: least %.2f at %.1f px = %.3f W = %.2f of the gap, %.1f px wide | far side: least %.2f at %.1f px = %.3f W = %.2f of the gap, %.1f px wide' % (r['name'][:26], r['tag'][:22], o[0], o[0] / W, o[0] / g, o[2], o[1], o[1] / W, o[1] / g, o[3], o[5], o[4], o[4] / W, o[4] / g, o[6]))
    A = np.array([[o[0], o[0] / W, o[0] / g, min(o[1], o[4]), max(o[1], o[4]), min(o[1], o[4]) / g, max(o[1], o[4]) / g, min(o[1], o[4]) / W, max(o[1], o[4]) / W] for _, (o, W, g) in R])
    print('   in all: thread %.1f to %.1f px, %.3f to %.3f W, %.2f to %.2f of the gap | the dark\'s least lies %.1f to %.1f px off the top, %.3f to %.3f W, %.2f to %.2f of the gap' % (A[:, 0].min(), A[:, 0].max(), A[:, 1].min(), A[:, 1].max(), A[:, 2].min(), A[:, 2].max(), A[:, 3].min(), A[:, 4].max(), A[:, 7].min(), A[:, 8].max(), A[:, 5].min(), A[:, 6].max()))
    if gname.startswith('ours'):
        gg = np.array([g for _, (o, W, g) in R]); print('   by file, laid in the still by each row\'s gap: the thread %.1f to %.1f px wide; the trough deepest %.1f to %.1f px from the middle' % (fw / GAPV * gg.min(), fw / GAPV * gg.max(), d[k] / GAPV * gg.min(), d[k] / GAPV * gg.max()))
