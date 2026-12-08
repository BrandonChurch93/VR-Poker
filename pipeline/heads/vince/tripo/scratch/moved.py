# moved.py <before.glb> <after.glb>: points by part, and how many skin points moved (nearest point of the other file over 0.05 mm away)
import sys, numpy as np
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/generated')
from load import mine
from scipy.spatial import cKDTree
A = mine(sys.argv[1]); B = mine(sys.argv[2])
for name in sorted(set(A[2]) | set(B[2]), key=str):
    a, b = A[0][A[2] == name], B[0][B[2] == name]
    if len(a) == 0 or len(b) == 0: print(name, len(a), len(b)); continue
    d = cKDTree(a).query(b)[0]
    print(name, 'before', len(a), 'after', len(b), 'moved over 0.05 mm', int((d > 5e-5).sum()), 'largest mm', round(float(d.max()) * 1000, 2))
