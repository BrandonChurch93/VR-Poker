#!/usr/bin/env python3
"""hold_b7218.py: B7218 (3)(b); WORDS_b7218.md pushed first. ONE by-file read, no page, no draw, no make, no weight over 1. The tip's pair, the tip's lowstrip.py
(the copy under /dev/shm/mi/b7186/tip), the weights of b7186's json for 1.0 and 0.80 and once with sal_laughLowerRow at 0. Per tier and view the columns' lines are
joined: centre at or past HOLD (0.494) of the opening's width from its -x end: the weight's lines; before it: the lines at 0. Counted by laugh_strip.py's rules."""
import sys, os, json, subprocess, hashlib, time, numpy as np
B = '/dev/shm/mi/b7186'; O = '/dev/shm/mi/b7218'; os.makedirs(O, exist_ok=True); H = 0.2; HOLD = 0.494; F1 = "F1: 0.392 of the opening, 0.494 to 0.886; the record's way greatest 0.278 to 0.312, width under 0.531"; T0 = time.time()
def lines(p, wts, e, name):
    L = f'{O}/{name}.txt'; subprocess.run([sys.executable, f'{B}/tip/lowstrip.py', p, ','.join(f'{k}={v}' for k, v in wts.items()), '--step', '0.25', '--to', '0.25', '--elev', str(e), '--lines', L], check=True, capture_output=True)
    return np.genfromtxt(L, skip_header=1).T
def count(A):
    x, rim, crest, tipU, topL = A; hasU = ~np.isnan(tipU); hasL = ~np.isnan(topL); has = ~np.isnan(rim) & ~np.isnan(crest); r, c = np.where(has, rim, 0.0), np.where(has, crest, 0.0)
    tU = np.where(hasU, tipU, -1e9); tL = np.where(hasL, topL, -1e9); opening = has & (r > c)
    seenU = hasU & has & (r - tU >= H) & (r > c) & (r - np.maximum(tU, c) >= H); hu = (r - np.maximum(tU, c))[seenU]
    win = np.where(hasU & (tU < r), np.maximum(tU, c), r); seen = hasL & has & (r > c) & (np.minimum(tL, win) - c >= H); hl = (np.minimum(tL, win) - c)[seen]
    o0, o1 = x[opening].min(), x[opening].max(); ow = o1 - o0 + 0.5; d = dict(on=int(opening.sum()), o0=o0, o1=o1, ow=ow, un=int(seenU.sum()), sn=int(seen.sum()), seen=seen, x=x, hu=float(hu.max()))
    if seen.any():
        s0, s1 = x[seen].min(), x[seen].max(); d.update(s0=s0, s1=s1, a=(s0 - o0) / ow, b=(s1 + 0.5 - o0) / ow, hl=float(hl.max()), hx=float(x[seen][hl.argmax()]))
    return d
def say(tag, d):
    if not d['sn']: print(f"   {tag}: the strip seen: 0 columns; the opening {d['on']} columns; the upper row seen {d['un']}"); return
    print(f"   {tag}: the opening {d['on']} columns ({d['ow']:.1f} mm); the upper row seen {d['un']}; the strip seen {d['sn']} columns, x {d['s0']:+.2f} to {d['s1']:+.2f} mm; over the opening {d['sn'] / d['on']:.3f}; the record's way: width {d['sn'] / d['un']:.3f}, greatest {d['hl']:.2f} mm of {d['hu']:.2f} mm = {d['hl'] / d['hu']:.3f} (its column at x {d['hx']:+.2f}); starts {d['a']:.3f}, ends {d['b']:.3f}")
print(f"the hold: {HOLD} of the opening's width from its -x end; a hard step, no blend. {F1}")
for t in ('rough', 'film'):
    p = f'{B}/men/sal-head.{t}.glb'; sha = hashlib.sha256(open(p, 'rb').read()).hexdigest()
    for label, e in (('level', 0.0), ('seat', 0.44)):
        J1 = json.load(open(f'{B}/strip_1.0.json'))['tiers'][t]; assert J1['sha256'] == sha; w0 = dict(J1['weights']); w0['sal_laughLowerRow'] = 0.0
        A0 = lines(p, w0, e, f'lines_{t}_{label}_0'); d0 = count(A0); print(f"== {t} {label} (sal-head.{t}.glb sha256 {sha[:16]})"); say('at 0, whole', d0)
        for w in ('1.0', '0.80'):
            T = json.load(open(f'{B}/strip_{w}.json'))['tiers'][t]; assert T['sha256'] == sha; V = T['views'][label]; A = lines(p, T['weights'], e, f'lines_{t}_{label}_{w}'); d = count(A)
            ok = d['sn'] == V['stripColumns'] and d['un'] == V['upperColumns'] and abs(d['hl'] / d['hu'] - V['greatestShare']) < 0.0006
            print(f"   weight {w}, control (b7186's json: strip {V['stripColumns']} of {V['upperColumns']}, greatest {V['greatestShare']}): {'the same' if ok else 'DIFFERS'}"); say(f'weight {w}, whole', d)
            edge = d['o0'] - 0.25 + HOLD * d['ow']; take = A[0] >= edge; Jn = np.where(take, A, A0); dj = count(Jn); n0 = int((d0['seen'] & ~take).sum())
            print(f"   weight {w}, the hold's edge at x {edge:+.2f} mm: {int(take.sum())} columns take the weight's lines, {int((~take).sum())} the lines at 0 (of those, strip seen at 0: {n0})"); say(f'weight {w}, HELD', dj)
            print(f"      beside F1's 0.392: {dj['sn'] / dj['on'] / 0.392:.2f} times; from the strip's last column to the opening's +x end {dj['o1'] - dj['s1']:.1f} mm" if dj['sn'] else "      no strip seen")
print(f"{time.time() - T0:.1f} s")
