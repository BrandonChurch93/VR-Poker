import json, subprocess, sys, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
MERGE = "6ec74b974c6ceaba3aa2c74bb70cccab3ba83b76"
src = subprocess.check_output(["git", "-C", HERE, "show", MERGE + ":src/faces/live.ts"]).decode(); blk = src[src.index("LAUGH_MIX_BY_MAN"):]; blk = blk[blk.index("  Vince: {"):]; blk = blk[:blk.index("\n  },") + 5]
LAUGH = {}
for ln in blk.split("\n"):
    ln = ln.split("//")[0].strip().rstrip(",")
    if ":" in ln and not ln.endswith("{"):
        k, v = ln.split(":"); LAUGH[k.strip()] = LAUGH.get(k.strip(), 0) + float(v)
print(LAUGH)
for tier in ("film", "rough"):
    g = LT.load("/dev/shm/vh/pairs/x/vince-head.%s.glb" % tier); pt = A.parts(g); Q = A.lay(g, LAUGH) * 1000; R = g["P"] * 1000
    L = Q[pt["line"]]; x0, x1 = L[:, 0].min(), L[:, 0].max(); print(tier, "line x %.2f to %.2f" % (x0, x1), "up", pt["upLine"].sum(), "lo", pt["loLine"].sum())
    xq = x0 + 0.23 * (x1 - x0); print(" quarter x %.2f" % xq)
    for nm in ("upLine", "loLine"):
        ids = np.nonzero(pt[nm])[0]; ids = ids[np.argsort(Q[ids, 0])]
        print(" ", nm, " ".join("%d:(%.1f,%.1f,%.1f)" % (i, Q[i, 0], Q[i, 1], Q[i, 2]) for i in ids if abs(Q[i, 0] - xq) < 6))
    if tier == "rough": print(" 1780 rest", R[1780], "laugh", Q[1780], "line", pt["line"][1780], "lo", pt["loLine"][1780], "part", g["part"][1780])
