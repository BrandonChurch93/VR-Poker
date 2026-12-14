# B7974, MISS 3's probe (F412 in B7974_3_0_...md, pushed BEFORE this is run): is the backl that today's tools reach the whole
# way back (matrices turned back) or by channel? By file; no start; reads no still. Loads the header exactly as b7962.green.py does.
import os, sys, json
sys.argv = [sys.argv[0], "/dev/null"]
here = os.path.dirname(os.path.abspath(__file__)); b5 = open(os.path.join(here, "b7852.tried.py")).read().split("\n")
q0 = next(i for i, l in enumerate(b5) if l.startswith("import os, sys, math")); q1 = next(i for i, l in enumerate(b5) if l.startswith("for name, spec in ((k[5:]"))
try: exec("\n".join(b5[q0 + 1:q1]))
except Exception as e_: print("header stopped at:", type(e_).__name__, str(e_)[:120])
import numpy as _np
o = {}
for x in ([0.5, 0.2, 0.1], [0.3, 0.3, 0.3]):
    x_ = _np.array([x]); o["backl(fwd(x)) less x, x = " + str(x)] = [float(t) for t in _np.round((backl(fwd(x_)) - x_)[0], 9)]
a = _np.array([[0.80, 0.40, 0.30]]); b = _np.array([[0.80, 0.20, 0.30]])
o["px (0.80, 0.40, 0.30) turned back"] = [round(float(t), 5) for t in backl(a)[0]]; o["px (0.80, 0.20, 0.30), green alone changed, turned back"] = [round(float(t), 5) for t in backl(b)[0]]
c = _np.array([[0.4, 0.2, 0.1]]); d = c * _np.array([[1.0, 0.5, 1.0]])
la, lb = fwd(c)[0], fwd(d)[0]; o["before tone (0.4, 0.2, 0.1) and green alone halved, drawn: px in 0 to 1"] = [[round(float(t), 4) for t in la], [round(float(t), 4) for t in lb]]
o["those two turned back, the second over the first (0.5 in green and 1 elsewhere if the way back is whole)"] = [round(float(t), 5) for t in (backl(lb[None]) / backl(la[None]))[0]]
print(json.dumps(o, indent=1))
