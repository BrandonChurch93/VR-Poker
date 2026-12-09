"""scratch: the step's points = the skin points whose jawOpen move differs between base c and the trial pair; {film: [...], rough: [...]}"""
import sys, json, numpy as np, importlib.util
src = open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'bypart.py')).read().split("a,b=sys.argv[1:3]")[0]; ns = {}; exec(src, ns); load = ns['load']
c, p, out = sys.argv[1:4]; o = {}
for t in ('film', 'rough'):
    A = load('%s/vince-head.%s.glb' % (c, t)); B = load('%s/vince-head.%s.glb' % (p, t)); part = A[0]['_PART'].ravel().round().astype(int)
    m = (A[1]['jawOpen'] != B[1]['jawOpen']).any(1) & (part == 0); o[t] = [int(i) for i in np.nonzero(m)[0]]
    mv = np.linalg.norm(B[1]['jawOpen'], axis=1); print(t, 'the step\'s points', int(m.sum()), '| skin points jawOpen moves by more than 1 mm', int(((mv > 0.001) & (part == 0)).sum()), 'of', int((part == 0).sum()))
json.dump(o, open(out, 'w'))
