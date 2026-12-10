import sys, json, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2"); import mouth_read as M
g = M.load("/dev/shm/mi/v79/VT90Rp/vince-head.rough.glb"); h = g["head"]; part = h["part"]; T = h["T"]; num = h["node"]["extras"]["partNumbers"]; P = h["P"]
for nm in ("/dev/shm/c79/pipeline/mouth/built/piece.rough.npz", "/dev/shm/mi/vt93/ctl/piece/piece.rough.npz"):
    z = np.load(nm); n = len(z["part"]); n_old = len(part) - n; print(nm, "rows", n, "n_old", n_old, "parts agree with the file's last rows:", bool((part[n_old:] == z["part"]).all()), "; part counts of the file's last rows", np.bincount(part[n_old:]))
z = np.load("/dev/shm/c79/pipeline/mouth/built/piece.rough.npz"); n_old = len(part) - len(z["part"]); ring = z["ring"].astype(int); turn = z["turn"].astype(float)
lin = np.nonzero(part == num["mouth_interior"])[0]; print("lining rows of the file:", lin.min(), "..", lin.max(), len(lin)); mid = P[lin].mean(0); print("the lining's middle at rest (mm):", np.round(mid * 1000, 1))
for r in lin: print(f"row {r}: ring {ring[r - n_old]}, turn {turn[r - n_old]:.3f}, rest mm {np.round(P[r] * 1000, 1)}, from the middle {np.linalg.norm(P[r] - mid) * 1000:.1f} mm")
print("extras keys:", list(h["node"]["extras"].keys())[:30]); print("names with Smile/aa:", [n for n in h["names"] if "mile" in n or "aa" in n or "tretch" in n])
