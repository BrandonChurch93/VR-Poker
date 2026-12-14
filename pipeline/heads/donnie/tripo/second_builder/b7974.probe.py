# B7974, MISS 3's probe (F412 in B7974_3_0_...md, pushed BEFORE this is run): is the backl that today's tools reach the whole
# way back (matrices turned back) or by channel? By file; no start; reads no still. Loads the header exactly as b7962.green.py does.
import os, sys, json
# MENDED after its first run FAULTED (the header wants its own arguments; NO figure came of that run): the chain is read by file
# instead (b7962.green.py 23 to 25 -> b7852.tried.py 10 to 12 -> b7776.boxes.py 8 -> b7610.driver.py lines 14 to 41) and the probe
# runs b7610.driver.py's lines 32 to 40 alone, as they stand: GAIN, W, Min, Mout, irrt, rrt, backl, fwd.
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(here, "b7610.driver.py")).read().split("\n"); exec("\n".join(src[31:40]))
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
