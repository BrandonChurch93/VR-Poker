"""The table of neck_turns.sh, one folder or two side by side (A and B). No build, no measure of its own.

  python3 pipeline/blender/sal/neck_turns_sum.py <folder of neck_turns.sh> [<a second folder>]

A file's name says the turn: yaw<degrees> to his left, yawm<degrees> to his right, down<degrees> chin down,
up<degrees> chin up. Columns: points inside the head shirt/jacket/tie/waistcoat; the deepest of them in mm; then from
the player's eye and from the front, in rays of 1 mm by 1 mm: skin seen outside the shirt, cloth seen inside the head
(through the skin or in the mouth; which cloth, when any), cloth the head hides. It judges nothing."""
import glob
import json
import sys


def load(d):
    out = {}
    for f in glob.glob(d + '/*.json'):
        try:
            out[f.split('/')[-1][:-5]] = json.load(open(f))['rows'][0]
        except Exception:
            continue
    return out


def cell(r):
    ih, s, out = r['inHead'], r['seen'], []
    out.append('%d/%d/%d/%d' % (ih['shirt'][0], ih['jacket'][0], ih['tie'][0], ih['waistcoat'][0]))
    out.append('%.1f' % max(ih[k][1] for k in ih))
    for v in ("from the player's eye", 'from the front'):
        x = s[v]
        ks = list(x.keys())      # rays that meet skin; skin seen outside the shirt; cloth the head hides; cloth seen inside
        out.append('%d' % x[ks[1]])
        out.append(str(sum(x[ks[3]].values())) + ((' ' + json.dumps(x[ks[3]])) if x[ks[3]] else ''))
        out.append(str(sum(x[ks[2]].values())))
    return out


def key(n):
    for i, p in enumerate(('yawm', 'yaw', 'down', 'up')):
        if n.startswith(p):
            return (('yaw', 'yawm', 'down', 'up').index(p), float(n[len(p):]))
    return (9, 0.0)


sets = [(chr(65 + i), load(d)) for i, d in enumerate(sys.argv[1:3])]
print('turn | build | in head shirt/jacket/tie/waistcoat | deepest mm | EYE skin seen outside the shirt | EYE cloth seen in the head | EYE cloth the head hides | FRONT the same three')
for n in sorted(set().union(*[set(x) for _, x in sets]), key=key):
    for nm, x in sets:
        if n in x:
            print(n, '|', nm, '|', ' | '.join(cell(x[n])))
