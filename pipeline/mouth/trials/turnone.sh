#!/bin/bash
# turnone.sh <glb> <weights file> <elev> <turn>: one lowstrip.py --turn read (no fit) and the strip's numbers in mm beside tz4's bars (B4002)
python3 /tmp/mi/lowstrip.py $1 "$(cat $2)" --step 0.25 --to 0.25 --elev $3 --turn $4 --lines /tmp/mi/row/lines.one.txt > /dev/null 2>&1
python3 - "$4" <<'PY'
import sys, numpy as np
L=np.genfromtxt('/tmp/mi/row/lines.one.txt',skip_header=1); x,rim,crest,tipU,topL=L.T; hasU=~np.isnan(tipU); hasL=~np.isnan(topL)
uh=np.where(hasU&(rim>crest), rim-np.maximum(tipU,crest),0); uh=np.where(np.isnan(uh),0,uh); lh=np.where(hasL&(rim>crest), np.minimum(topL,np.where(hasU,np.maximum(tipU,crest),rim))-crest, 0); lh=np.where(np.isnan(lh),0,lh); s=lh>=0.2; su=uh>=0.2
if not s.any(): print(f"turn {sys.argv[1]}: no strip"); sys.exit()
xe=x[s].max(); tall=s&(lh>=1.3); gaps=int(((~s)&(x>x[s].min())&(x<xe)).sum())
print(f"turn {sys.argv[1]}: width {s.sum()/su.sum():.3f} (x {x[s].min():+.1f} to {xe:+.1f}, {gaps*0.5:.1f} mm of gaps), greatest {lh.max():.2f} mm = {lh.max()/uh.max():.2f} of the upper's, area {lh[s].sum()/uh[su].sum():.3f}, 5..1 mm before the end {[round(float(lh[np.argmin(abs(x-(xe-k)))]),1) for k in (5,4,3,2,1)]}, lead-in {(s&(x<x[tall].min())).sum()*0.5 if tall.any() else -1:.1f} mm")
PY
