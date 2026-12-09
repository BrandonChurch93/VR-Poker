#!/usr/bin/env python3
"""SCRATCH tri_map.py <pose.json> <rings.npz> tri tri ...: the ring and turn of each point of the named head triangles, by the hollow's order in a pose
(skin 0-11730, gums 324, tongue 122, hollow 322: first 241 the rings file's part-5 points in order, last 81 the copies of the lip loop). A print, no bar."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); R = np.load(sys.argv[2]); dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
heads = [m for m in J['meshes'] if m.get('part')]
head = max(heads, key=lambda m: len(dec(m['index'], np.uint32)))
part = dec(head['part'], np.float32).round().astype(int); I = dec(head['index'], np.uint32).reshape(-1, 3).astype(int)
n = len(part); nloop = len(R['loop_turn']); h5 = np.nonzero(part == 5)[0]; first = h5[0]; r5 = np.nonzero(R['part'] == 5)[0]
print(f"head points {n}; part 5 points {len(h5)} from {first} to {h5[-1]}; rings file part-5 points {len(r5)}; loop points {nloop}")
for a in sys.argv[3:]:
    k = int(a); out = []
    for v in I[k]:
        j = v - first
        if part[v] != 5: out.append(f"{v} part {part[v]}")
        elif j < len(r5): out.append(f"{v} ring {int(R['ring'][r5[j]])} turn {float(R['pturn'][r5[j]]):.3f}")
        else: out.append(f"{v} copy of loop point {j - len(r5)} turn {float(R['loop_turn'][j - len(r5)]):.3f}")
    print(f"triangle {k}: " + "; ".join(out))
