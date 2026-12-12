#!/usr/bin/env python3
"""open_b7209.py <weight> [<weight> ...]: B7209 (2); WORDS_b7209.md pushed first. By file, no page, no draw. For each weight of sal_laughLowerRow whose
json b7186 wrote (/dev/shm/mi/b7186/strip_<w>.json), each tier and view: the tip's lowstrip.py (the copy under /dev/shm/mi/b7186/tip) is called as
laugh_strip.py calls it, the lines kept under /dev/shm/mi/b7209; counted by laugh_strip.py's own rules: the opening's columns, the strip's, the upper row's."""
import sys, os, json, subprocess, hashlib, time, numpy as np
B = '/dev/shm/mi/b7186'; O = '/dev/shm/mi/b7209'; os.makedirs(O, exist_ok=True); H = 0.2; F1 = (0.494, 0.886, 0.392)
def ext(x, m): return (float(x[m].min()), float(x[m].max()), int(m.sum())) if m.any() else (float('nan'), float('nan'), 0)
for w in sys.argv[1:]:
    J = json.load(open(f'{B}/strip_{w}.json')); print(f"== weight {w} (the weights out of b7186's strip_{w}.json)")
    for t in ('rough', 'film'):
        p = f'{B}/men/sal-head.{t}.glb'; T = J['tiers'][t]; assert hashlib.sha256(open(p, 'rb').read()).hexdigest() == T['sha256'], 'the pair is not the json\'s'
        for label, e in (('level', 0.0), ('seat', 0.44)):
            L = f'{O}/lines_{t}_{label}_{w}.txt'; t0 = time.time()
            subprocess.run([sys.executable, f'{B}/tip/lowstrip.py', p, ','.join(f'{k}={v}' for k, v in T['weights'].items()), '--step', '0.25', '--to', '0.25', '--elev', str(e), '--lines', L], check=True, capture_output=True)
            x, rim, crest, tipU, topL = np.genfromtxt(L, skip_header=1).T; dt = time.time() - t0
            hasU = ~np.isnan(tipU); hasL = ~np.isnan(topL); has = ~np.isnan(rim) & ~np.isnan(crest); rim_, crest_ = np.where(has, rim, 0.0), np.where(has, crest, 0.0)
            opening = has & (rim_ > crest_)
            seenU = hasU & has & (rim_ - np.where(hasU, tipU, 0) >= H) & (rim_ > crest_) & (rim_ - np.maximum(np.where(hasU, tipU, -1e9), crest_) >= H)
            win = np.where(hasU & (np.where(hasU, tipU, 1e9) < rim_), np.maximum(np.where(hasU, tipU, -1e9), crest_), rim_)
            seen = hasL & has & (rim_ > crest_) & (np.minimum(np.where(hasL, topL, -1e9), win) - crest_ >= H)
            V = T['views'][label]; ok = int(seen.sum()) == V['stripColumns'] and int(seenU.sum()) == V['upperColumns']
            o0, o1, on = ext(x, opening); s0, s1, sn = ext(x, seen); u0, u1, un = ext(x, seenU); ow = o1 - o0 + 0.5
            print(f"{t} {label}: control (b7186's json: strip {V['stripColumns']} of {V['upperColumns']}): {'the same' if ok else 'DIFFERS'} ({sn} of {un}); {dt:.1f} s")
            print(f"   the opening: {on} columns, x {o0:+.2f} to {o1:+.2f} mm ({ow:.1f} mm); the upper row seen: {un} columns, x {u0:+.2f} to {u1:+.2f} mm; the strip seen: {sn} columns, x {s0:+.2f} to {s1:+.2f} mm ({s1 - s0 + 0.5:.1f} mm end to end)")
            if sn:
                a, b = (s0 - 0.25 - (o0 - 0.25)) / ow, (s1 + 0.25 - (o0 - 0.25)) / ow
                print(f"   the strip's columns over the opening's: {sn} of {on} = {sn / on:.3f} (F1: {F1[2]}); it starts at {a:.3f} and ends at {b:.3f} of the opening's width from its -x end, middle {(a + b) / 2:.3f} (F1: {F1[0]} to {F1[1]}, middle {(F1[0] + F1[1]) / 2:.3f}, from its end far from the cigar); from the strip's last column to the opening's +x end: {o1 - s1:.1f} mm; to its -x end: {s0 - o0:.1f} mm")
