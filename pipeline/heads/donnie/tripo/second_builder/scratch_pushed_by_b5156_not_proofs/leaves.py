# leaves.py COPY CLONE_T [N]: the jsons of the copy against the clone's folder, leaf by leaf (scratch helper, judges nothing)
import json, sys, os, glob
A, B = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 6
def leaves(x, p=''):
    if isinstance(x, dict): return {q: v for k in x for q, v in leaves(x[k], p + '/' + str(k)).items()}
    if isinstance(x, list): return {q: v for i, y in enumerate(x) for q, v in leaves(y, p + '/%d' % i).items()}
    return {p: x}
tot = 0
for f in sorted(glob.glob(A + '/*.json')):
    g = os.path.join(B, os.path.basename(f))
    if not os.path.exists(g): print('NEW', os.path.basename(f)); continue
    if open(f, 'rb').read() == open(g, 'rb').read(): continue
    try: a, b = leaves(json.load(open(f))), leaves(json.load(open(g)))
    except Exception as e: print('ERR', os.path.basename(f), e); continue
    d = [k for k in sorted(set(a) | set(b)) if a.get(k) != b.get(k)]
    nm = [k for k in d if any(w in k.lower() for w in ('sha256', 'checkout', 'commit', 'parents', 'readagain', 'differ', 'says', 'when', 'date', 'time'))]
    o = [k for k in d if k not in nm]; tot += len(o)
    print(os.path.basename(f)[:70], 'leaves', len(a), 'differ', len(d), 'named', len(nm), 'others', len(o), [(k[-60:], str(b.get(k))[:24], str(a.get(k))[:24]) for k in o[:N]])
print('others in all', tot)
