#!/bin/bash
# sweep.sh <tag> "<s values>" "<d values>" [t values]: the node's rest place moved by -s x the stick's own direction (inward along itself) + d x the lower lip's normal of names.ts's note + t x (dir x N); mm
cd /tmp/vh/stick
for s in $2; do for d in $3; do for t in ${4:-0}; do
J=$(python3 -c "
import numpy as np, json
D=np.array([0.6061,-0.5150,0.6061]); c,s_=np.cos(np.radians(9.5)),np.sin(np.radians(9.5)); D=np.array([c*D[0]-s_*D[1], s_*D[0]+c*D[1], D[2]]); N=np.array([0.480625,0.100130,0.871133]); T=np.cross(D,N); T/=np.linalg.norm(T)
print(json.dumps({'move':[round(float(v),4) for v in (-$s*D+$d*N+$t*T)]}))")
./run1.sh $1.s$s.d$d.t$t "$J"; done; done; done
