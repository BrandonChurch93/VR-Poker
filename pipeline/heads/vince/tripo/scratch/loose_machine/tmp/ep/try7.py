import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, "/tmp/vh/ep"); sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import lip_teeth_row as LT, at_still as A, foldrim as FR
gx = LT.load("/dev/shm/vh/pairs/x/vince-head.rough.glb"); gt = LT.load("/dev/shm/vh/pairs/re/vince-head.rough.glb"); gf = LT.load("/dev/shm/vh/pairs/x/vince-head.film.glb")
mm = lambda v: "(%.2f, %.2f, %.2f)" % tuple(1000 * np.asarray(v))
W = FR.W; lay = lambda g: A.lay(g, W)
Qt = lay(gt); Qf = lay(gf); Qx = lay(gx)
for p in (1756, 1781, 7439, 1782, 1761, 1764, 1780, 7348, 1778, 1779, 1767):
    print("rough %d: rest %s; laugh050 %s; part %d; behind %s; tris %s" % (p, mm(gt["P"][p]), mm(Qt[p]), gt["part"][p], p in set(gt["extras"]["skinBehindTheLips"]), [q for q in gt["tri"].tolist() if p in q]))
sbf = np.zeros(len(gf["P"]), bool); sbf[np.array(gf["extras"]["skinBehindTheLips"], int)] = True
ptf = A.parts(gf); d = np.linalg.norm(gf["P"] - gt["P"][1780], axis=1); o = np.argsort(d)[:14]
print("film's points nearest rough 1780 at rest:")
for i in o: print("   film %d: %.2f mm off; rest %s; laugh050 %s; behind %s; line %s; part %d" % (i, d[i] * 1000, mm(gf["P"][i]), mm(Qf[i]), sbf[i], ptf["line"][i], gf["part"][i]))
for p in (5858, 5867, 5966, 5952, 5951, 5982, 5950, 5983, 6010):
    print("film %d: rest %s; laugh050 %s; behind %s; line %s" % (p, mm(gf["P"][p]), mm(Qf[p]), sbf[p], ptf["line"][p]))
