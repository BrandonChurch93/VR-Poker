# seam_share.py: a sum BY LINE between two measured ends (the standing tree, all of the seam rings' wave in; the build be0330db, all of it
# out). No picture opened; from t_sw2_lay.txt (the slide of the bar's four pairs over 17 lays) and SEAM_WAVE_BUILD.md's (SW1) table.
# It is not a measure of any share and offers none. Forecast: SEAM_SHARE_FORECAST.md, pushed before the run.
import re, numpy as np
V = {}
for l in open('/tmp/wp/lay/t_sw2_lay.txt'):
    m = re.match(r'\s+(standing|build) (rough|film) (left|right), \w+ against the middle, by the ([\w ]+): as found ([-+0-9.]+) W \(likeness [0-9.]+\) \| (.*)', l)
    if m: V[(m.group(1), m.group(2), m.group(3), m.group(4))] = [float(m.group(5))] + [float(x) for x in re.findall(r'([-+][0-9.]+)\[', m.group(6))]
SW1 = {('film', 'right'): (0.011, 0.002, 0.002), ('film', 'left'): (0.018, 0.008, 0.005), ('rough', 'right'): (0.016, 0.003, 0.002), ('rough', 'left'): (0.024, 0.009, 0.007)}   # standing, build, bar
band = {}
for tool in ('old tool', 'one rule'):
    for tier in ('rough', 'film'):
        for side in ('right', 'left'):
            s = float(np.median(V[('standing', tier, side, tool)])); b = float(np.median(V[('build', tier, side, tool)])); k0 = s / (s - b)
            lo = max(0.0, (s - 0.002) / (s - b)); hi = min(1.0, (s + 0.002) / (s - b)); band[(tool, tier, side)] = (lo, hi)
            ws, wb, bar = SW1[(tier, side)]; w = lambda k: ws + k * (wb - ws); kin = (ws - bar) / (ws - wb)
            print('%s, %s %s: (SW2) median over 17 lays, standing %+.4f, build %+.4f W | reads 0 with %.2f of the wave out; inside the 0.002 W bar from %.2f to %.2f out (%.2f wide) | (SW1) by the line: %.4f at the 0 share (bar %.3f: %s by %.4f), %.4f at the band\'s far end; (SW1) would enter its bar at %.2f out (%s)' % (tool, tier, side, s, b, k0, lo, hi, hi - lo, w(k0), bar, 'outside' if w(k0) > bar + 1e-9 else 'inside', w(k0) - bar, w(hi), kin, 'no share reaches it' if kin > 1 + 1e-9 else 'at all of it out and no sooner'))
print()
for tool in ('old tool', 'one rule'):
    for tier in ('rough', 'film'):
        a = band[(tool, tier, 'right')]; c = band[(tool, tier, 'left')]; lo = max(a[0], c[0]); hi = min(a[1], c[1])
        print('%s, %s: the right cuff\'s band %.2f to %.2f, the left\'s %.2f to %.2f; shared %s' % (tool, tier, a[0], a[1], c[0], c[1], ('%.2f to %.2f (%.2f wide)' % (lo, hi, hi - lo)) if hi > lo else 'none'))
    lo = max(band[(tool, t, s)][0] for t in ('rough', 'film') for s in ('right', 'left')); hi = min(band[(tool, t, s)][1] for t in ('rough', 'film') for s in ('right', 'left'))
    print('%s, all four pairs: shared %s' % (tool, ('%.2f to %.2f (%.2f wide)' % (lo, hi, hi - lo)) if hi > lo else 'none'))
