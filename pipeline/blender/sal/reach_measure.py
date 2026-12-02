"""How far Sal's two hands are from three places he cannot reach, and what would bring them there (the lead, B108).

  python3 pipeline/blender/sal/reach_measure.py          (two runs of Blender, poses only, about 20 seconds)

It builds nothing and changes no file of the repo. It writes copies of actions.json into out/work/sal_reach/ with trial
poses, runs the pose check of actions.py on them, and writes out/work/sal_reach/reach_measure.json and REACH.md here.

The three places, both hands, 0.04 m over the felt (the same height as `pot_reach`):
  F  the pile's far edge: 0.1675 m beyond the pot's middle, hands 0.09 m either side of the middle line
  M  the pile's middle from above: hands 0.06 m either side of the pot's middle
  P  the player's money: room x -0.29, z 0.335 (src/scenes/table/layout.ts, money.You), hands 0.07 m either side of it
What is measured: `short`, the distance by which the wrist stops before its place with the arm straight.
  (b) hips off the chair: the solver has no key that moves the hips. The place is moved toward him instead, by the same
      distance; for the arms it is the same sum. It says NOTHING of the trunk against the table or the chair.
  (c) the lean alone, hips on the chair: lean 22 to 100 degrees, first with the rule that the rail holds his belly, then
      with that rule off in the copy (a what-if: he is then in the table, and the table check says how deep).
"""
import json, os, re, subprocess, sys
from itertools import product
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'out', 'work', 'sal_reach')
os.makedirs(OUT, exist_ok=True)
T = {'F': ([0.09, -0.1675, 0.04], None), 'M': ([0.06, 0.0, 0.04], None), 'P': ([-0.22, -0.335, 0.04], [-0.36, -0.335, 0.04])}
NAMES = {'F': "the pile's far edge", 'M': "the pile's middle, from above", 'P': "the player's money"}
RIGHT = lambda off: {"hold": "@pot", "off": off, "dir": [0.25, -1, -0.15], "palm": [0.2, 0.1, -1], "elbow": [-1, 0, -0.2], "grip": "claw"}


def pose(t, lean, d=0.0, dx=0.0):
    l, r = T[t]
    return {"base": "pot_reach", "lean": lean, "twist": 0, "L": {"off": [l[0] + dx, l[1] + d, l[2]]},
            "R": RIGHT([r[0] + dx, r[1] + d, r[2]] if r else [-l[0] - dx, l[1] + d, l[2]])}


def run(tag, free):
    A = json.load(open(os.path.join(HERE, 'actions.json')))
    if free:
        A['rules']['railHoldsBellyDeg'] = {'spine_1': 400, 'spine_2': 400}       # in the copy only
    for t in T:
        if not free:
            for i in range(0, 81):
                A['poses'][f'm{t}_d{i:03d}'] = pose(t, 22, i * 0.01)
            for i in range(-10, 11, 2):
                A['poses'][f'm{t}_x{i + 50:03d}'] = pose(t, 22, 0.0, i * 0.02)
        for lean in range(22, 101, 2):
            A['poses'][f'm{t}_l{lean:03d}'] = pose(t, lean)
    f = os.path.join(OUT, f'actions.{tag}.json')
    json.dump(A, open(f, 'w'))
    log = os.path.join(OUT, f'{tag}.log')
    subprocess.run([os.path.join(ROOT, '.tools/blender/blender'), '--background', '--factory-startup', '--python', os.path.join(HERE, 'build_body.py'), '--',
                    os.path.join(ROOT, 'config/showcase.json'), os.path.join(HERE, 'body.json'), OUT, '--pose=seated', '--level=film', '--export',
                    f'--actions={f}', '--poses', '--only=zzzz'], stdout=open(log, 'w'), stderr=subprocess.STDOUT, cwd=ROOT)
    rows = {}
    for l in open(log):
        m = re.match(r'POSE (m\w+)\s+short L ([\d.]+) R ([\d.]+) moved L ([\d.]+) R ([\d.]+) \| layers \S+ through (\d+) \| table ([\d.]+)', l)
        if m:
            rows[m.group(1)] = [float(x) for x in m.groups()[1:]]
    return rows


def fit(pts):
    """short + far = the length of (D + shift): D is the line from the shoulder to the wrist's place, far the arm's reach."""
    Sh = np.array([p[0] for p in pts]); s = np.array([p[1] for p in pts])
    best = None
    for g in product((-0.3, 0, 0.3), (-0.9, -0.6, -0.3), (0.1, 0.3), (0.45, 0.5)):
        p = np.array(g, float)
        for _ in range(60):
            V = p[:3] + Sh
            n = np.linalg.norm(V, axis=1)
            J = np.hstack([V / n[:, None], -np.ones((len(s), 1))])
            p = p - np.linalg.lstsq(J, n - p[3] - s, rcond=None)[0]
        e = float(np.abs(np.linalg.norm(p[:3] + Sh, axis=1) - p[3] - s).max())
        if best is None or e < best[1]:
            best = (p, e)
    return best


def lean_read(rows, t):
    ln = sorted((int(k[4:]), max(v[0], v[1]), v[5], int(v[4])) for k, v in rows.items() if k.startswith(f'm{t}_l'))
    # a reach counts only while the reading falls step by step; a jump to 0 between two leans 2 degrees apart is not one
    # (the largest fall MEASURED between two such leans is under 0.01 m), nor is a fall after the reading has begun to rise
    ok, risen = [], False
    for i, x in enumerate(ln):
        if i and x[1] > ln[i - 1][1] + 0.0005:
            risen = True
        if i and (ln[i - 1][1] - x[1] > 0.02 or (risen and ln[i - 1][1] - x[1] > 0.005)):
            break
        ok.append(x)
    least = min(ok, key=lambda x: x[1])
    return {'leastShortM': least[1], 'atLeanDeg': least[0], 'tableDepthThereM': least[2], 'layerPointsThroughThere': least[3],
            'reachesAtLeanDeg': next((x[0] for x in ok if x[1] == 0), None),
            'jumpToZeroAtLeanDeg': ln[len(ok)][0] if len(ok) < len(ln) else None}


held, free = run('held', False), run('free', True)
res = {}
for t in T:
    d = sorted((int(k[4:]) * 0.01, v[0], v[1]) for k, v in held.items() if k.startswith(f'm{t}_d'))
    xs = sorted(((int(k[4:]) - 50) * 0.02, v[0], v[1]) for k, v in held.items() if k.startswith(f'm{t}_x'))
    hand = 1 if d[0][1] >= d[0][2] else 2                                    # the hand that is shorter of its place
    pts = [((0, x[0], 0), x[hand]) for x in d if x[hand] > 0.004] + [((x[0] if hand == 1 else x[0], 0, 0), x[hand]) for x in xs if x[hand] > 0.004]
    p, miss = fit(pts)
    Dx, Dy, Dz, far = p[0], p[1], abs(p[2]), p[3]
    def fwd(h):
        inside = far ** 2 - Dx ** 2 - (Dz + h) ** 2
        return round(float(-Dy - inside ** 0.5), 3) if inside > 0 else None
    res[t] = {'place': NAMES[t], 'shortAtLean22HipsOnChairM': max(d[0][1:]),
              'hipsForwardNoRiseM (MEASURED: first step of 0.01 m with short 0)': next((round(x[0], 2) for x in d if max(x[1:]) == 0), None),
              'hipsForwardByRiseM (STATED: worked out from the fit)': {f'{h:.2f}': fwd(h) for h in (0.0, 0.05, 0.10, 0.15, 0.20)},
              'fit': {'shoulderToWristPlace': [round(float(Dx), 4), round(float(Dy), 4), round(-float(Dz), 4)], 'armReachM': round(float(far), 4), 'worstMissM': round(miss, 4), 'hand': 'LR'[hand - 1]},
              'leanAloneRailHoldsBelly': lean_read(held, t), 'leanAloneRailRuleOff': lean_read(free, t)}
json.dump(res, open(os.path.join(OUT, 'reach_measure.json'), 'w'), indent=1)

w = []
w.append("# Sal's reach to the pile and to the player's money (the lead, B108)")
w.append('')
w.append('Written by `reach_measure.py`; do not edit by hand. Nothing is built from it and no target is moved. MEASURED unless marked.')
w.append('')
w.append('## (a) The three limits of his reach, and whose they are')
w.append('')
w.append("None is a number of the kit or of the config (STATED: `config/showcase.json` and `kit/` were searched for a lean, a twist of")
w.append("the trunk and a shoulder's reach; the only near key is `faces.live.shoulderMaxDegrees` 20, the turn of the shoulders to a look).")
w.append('')
w.append('| Limit | Whose | Where | Why it is that number |')
w.append('| --- | --- | --- | --- |')
w.append("| Lean 22 degrees | this folder's own | the largest `lean` of a pose in `actions.json`; the rule under it is `rules.railHoldsBellyDeg` (spine_1 0, spine_2 4 degrees) | his belly is 0.009 m from the rail at no lean; the two lower joints of the spine turn no further and the chest takes the rest |")
w.append("| Twist 12 degrees | this folder's own | the largest `twist` of a pose | no check limits it |")
w.append("| Shoulder forward 32 degrees | this folder's own | the largest `fwd` of a pose | no check limits it |")
w.append('')
w.append('## (b) Hips off the chair, lean 22, shoulders forward 32, both hands')
w.append('')
w.append("The hips' move forward at which both wrists reach their place. The rise costs reach at a held lean (the shoulder goes up, the")
w.append("place stays on the felt), so the least move is forward with no rise. UNKNOWN: how high the hips must go for the trunk to pass")
w.append('over the rail; no check was run with the hips moved (the solver has no key for it; the place was moved toward him instead).')
w.append('')
w.append('| Place | Short now, hips on the chair (m) | Hips forward, no rise (m) | With a rise of 0.05 | 0.10 | 0.15 | 0.20 |')
w.append('| --- | --- | --- | --- | --- | --- | --- |')
for t in T:
    r = res[t]
    h = r['hipsForwardByRiseM (STATED: worked out from the fit)']
    w.append(f"| {r['place']} | {r['shortAtLean22HipsOnChairM']:.3f} | {r['hipsForwardNoRiseM (MEASURED: first step of 0.01 m with short 0)']} | " + ' | '.join(str(h[k]) if h[k] is not None else 'out of reach' for k in ('0.05', '0.10', '0.15', '0.20')) + ' |')
w.append('')
w.append('The columns with a rise are STATED: worked out from the line from shoulder to place that fits the MEASURED readings (worst miss of the fit '
         + ', '.join(f"{res[t]['fit']['worstMissM']} m" for t in T) + ').')
w.append('')
w.append('## (c) The lean alone, hips on the chair')
w.append('')
w.append('No lean brings both hands to any of the three. The table gives the least distance short and the lean where it is least.')
w.append('')
w.append('| Place | Rail holds his belly (the rule as built): least short (m) | at lean (degrees) | Rail rule off (what-if): least short (m) | at lean | deepest point of him in the table stand-in there (m) |')
w.append('| --- | --- | --- | --- | --- | --- |')
for t in T:
    a, b = res[t]['leanAloneRailHoldsBelly'], res[t]['leanAloneRailRuleOff']
    w.append(f"| {res[t]['place']} | {a['leastShortM']:.3f} | {a['atLeanDeg']} | {b['leastShortM']:.3f} | {b['atLeanDeg']} | {b['tableDepthThereM']:.4f} |")
w.append('')
w.append('Past these leans the reading of `short` jumps to 0 between two leans 2 degrees apart (with the rule: at '
         + ', '.join(str(res[t]['leanAloneRailHoldsBelly']['jumpToZeroAtLeanDeg']) for t in T) + '; rule off: at '
         + ', '.join(str(res[t]['leanAloneRailRuleOff']['jumpToZeroAtLeanDeg']) for t in T)
         + ' degrees), with layer points through and the trunk in the table. It is not counted as a reach; its cause is UNKNOWN.')
w.append('')
open(os.path.join(HERE, 'REACH.md'), 'w').write('\n'.join(w))
print('\n'.join(w))
