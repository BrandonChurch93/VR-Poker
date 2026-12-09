#!/bin/bash
# vt89read.sh <film|rough|all>: reads VT89 against the bars of pipeline/mouth/trials/b5124/BARS_g.md. Fits nothing, draws nothing.
cd /home/user/workspace/VR-Poker; B=pipeline/mouth/trials/b5124; T=pipeline/mouth/trials/b4932/vt83; P=/tmp/mouth-proof/vparts; W=/home/user/workspace/VR-Poker
for t in film rough; do
  [ "$1" = "$t" ] || [ "$1" = all ] || continue
  (cd $P && python3 $W/$B/litrows.py vt82n/vince_${t}_seat6_laugh vt89/vince_${t}_seat6_laugh vt82n/vince_${t}_seat_laugh vt89/vince_${t}_seat_laugh | grep -v '^{') > $B/litrows.vt82n_vt89.$t.txt 2>&1
  (cd $P && python3 $W/pipeline/mouth/trials/b4918/finds.py vt89/vince_${t}_seat6_laugh.png) > $B/finds.vt89.$t.seat6.txt 2>&1
  python3 $T/colrows.py /tmp/vinB/VT82n/vince-head.$t.glb /tmp/vinB/VT89/vince-head.$t.glb > $B/colrows.vt82n_vt89.$t.txt 2>&1
  python3 pipeline/mouth/trials/b4651/glbsame.py /tmp/vinB/VT82n/vince-head.$t.glb /tmp/vinB/VT89/vince-head.$t.glb VT82n VT89 > $B/glbsame.vt82n_vt89.$t.txt 2>&1
  (cd $P && for s in vince_${t}_seat6_laugh vince_${t}_seat_laugh; do python3 $W/$T/anypx.py vt82n/$s.png vt89/$s.png; done) > $B/anypx.vt82n_vt89.$t.txt 2>&1
  (cd $P && python3 - <<PY
import numpy as np
from PIL import Image
for s in ("vince_${t}_seat6_laugh", "vince_${t}_seat_laugh"):
    import glob
    for a in sorted(glob.glob(f"vt82n/{s}*.png")):
        b = a.replace("vt82n/", "vt89/"); x = np.asarray(Image.open(a).convert("RGB")).astype(int); y = np.asarray(Image.open(b).convert("RGB")).astype(int)
        print(f"{a} against {b}: px that differ {int((np.abs(x - y).max(axis=2) > 0).sum())}")
PY
  ) > $B/stillsby.vt82n_vt89.$t.txt 2>&1
  cp /tmp/vinB/VT89/vince.$t.json $B/vince.VT89.$t.report.json
  python3 - $t <<'PY' > $B/reports.vt82n_vt89.$t.txt
import json, sys
t = sys.argv[1]
def flat(d,p=''):
    o={}
    if isinstance(d,dict):
        for k,v in d.items(): o.update(flat(v,p+'/'+str(k)))
    elif isinstance(d,list) and len(d)>12: o[p]=json.dumps(d)
    elif isinstance(d,list):
        for i,v in enumerate(d): o.update(flat(v,p+'/'+str(i)))
    else: o[p]=d
    return o
a=flat(json.load(open(f'pipeline/mouth/trials/b4932/vince.VT82n.{t}.report.json'))); b=flat(json.load(open(f'pipeline/mouth/trials/b5124/vince.VT89.{t}.report.json')))
ks=sorted(set(a)|set(b)); df=[k for k in ks if a.get(k)!=b.get(k)]
print(f"{t}: the fit's report, the refit VT82n against VT89: fields {len(ks)}, the same {len(ks)-len(df)}, differing {len(df)}")
for k in df: print(f"  {k}: {str(a.get(k))[:110]} -> {str(b.get(k))[:110]}")
PY
  python3 pipeline/mouth/trials/b5112/roomworse.py pipeline/mouth/trials/b4932/vince.VT82n.$t.report.json $B/vince.VT89.$t.report.json >> $B/reports.vt82n_vt89.$t.txt
  echo "== $t"; cut -c1-300 $B/litrows.vt82n_vt89.$t.txt; sed -n 2,2p $B/finds.vt89.$t.seat6.txt | cut -c1-260; cut -c1-300 $B/colrows.vt82n_vt89.$t.txt | head -8
  grep -ciE "differ" $B/glbsame.vt82n_vt89.$t.txt; grep -iE "differ" $B/glbsame.vt82n_vt89.$t.txt | head -6 | cut -c1-260; cut -c1-260 $B/anypx.vt82n_vt89.$t.txt | head -12; cut -c1-200 $B/stillsby.vt82n_vt89.$t.txt; cut -c1-300 $B/reports.vt82n_vt89.$t.txt | head -20
done
if [ "$1" = all ]; then
  (cd $P && python3 $W/$T/lines.py vt89/vince_film_seat6_laugh.png vt89/vince_rough_seat6_laugh.png) > $B/lines.vt89.film_rough.seat6.txt 2>&1
  grep -E "^vt89|^  x 4|^    x 4" $B/lines.vt89.film_rough.seat6.txt | cut -c1-330
fi
