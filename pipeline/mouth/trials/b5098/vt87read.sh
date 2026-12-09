#!/bin/bash
# vt87read.sh: reads VT87 against the bars of pipeline/mouth/trials/b5098/BARS_e.md. Fits nothing, draws nothing.
cd /home/user/workspace/VR-Poker; B=pipeline/mouth/trials/b5098; T=pipeline/mouth/trials/b4932/vt83; P=/tmp/mouth-proof/vparts; V=$P/vt87
python3 pipeline/mouth/trials/b5057/lowertop.py vt87_film_seat6 $V/vince_film_seat6_laugh.png $V/vince_film_seat6_laugh.parts.png 0,0,1080,1080 vt87_film_seat $V/vince_film_seat_laugh.png $V/vince_film_seat_laugh.parts.png 0,0,1080,1080 > $B/lowertop.vt87.json
(cd $P && python3 /home/user/workspace/VR-Poker/$B/endpieces.py vt87/vince_film_seat6_laugh.parts.png vt87/vince_film_seat_laugh.parts.png) > $B/endpieces.vt87.txt
(cd $P && python3 /home/user/workspace/VR-Poker/pipeline/mouth/trials/b4918/finds.py vt87/vince_film_seat6_laugh.png) > $B/finds.vt87.film.seat6.txt 2>&1
(cd $P && python3 /home/user/workspace/VR-Poker/pipeline/mouth/trials/b4918/finds.py vt82n/vince_film_seat6_laugh.png) > $B/finds.vt82n.film.seat6.txt 2>&1
python3 - <<'PY' > $B/outside.vt82n_vt87.txt
import numpy as np
from PIL import Image
P='/tmp/mouth-proof/vparts/'
for s,box in (('vince_film_seat6_laugh',(546,657,605,706)),('vince_film_seat_laugh',(533,589,580,632))):
    for kind in ('', '.parts'):
        a=np.array(Image.open(P+'vt82n/'+s+kind+'.png').convert('RGB')).astype(int); b=np.array(Image.open(P+'vt87/'+s+kind+'.png').convert('RGB')).astype(int)
        d=np.abs(a-b).max(2); m=d>8; ins=np.zeros_like(m); ins[box[1]:box[3]+1,box[0]:box[2]+1]=True
        ys,xs=np.nonzero(m); bx=f"x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}" if len(ys) else "none"
        any_=int((d>0).sum()); print(f"{s}{kind}: px differing at all {any_}; by more than 8 on a channel {int(m.sum())} ({bx}); of them inside the box x {box[0]}..{box[2]}, y {box[1]}..{box[3]}: {int((m&ins).sum())}; outside: {int((m&~ins).sum())}")
        if (m&~ins).any():
            ys,xs=np.nonzero(m&~ins); print(f"   outside: x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; greatest difference {int(d[m&~ins].max())}")
PY
cp /tmp/vinB/VT87/vince.film.json $B/vince.VT87.film.report.json; cp /tmp/vinB/VT87/vince.rough.json $B/vince.VT87.rough.report.json
python3 - <<'PY' > $B/reports.vt82n_vt87.txt
import json
def flat(d,p=''):
    o={}
    if isinstance(d,dict):
        for k,v in d.items(): o.update(flat(v,p+'/'+str(k)))
    elif isinstance(d,list) and len(d)>12: o[p]=json.dumps(d)
    elif isinstance(d,list):
        for i,v in enumerate(d): o.update(flat(v,p+'/'+str(i)))
    else: o[p]=d
    return o
for t in ('film','rough'):
    a=flat(json.load(open(f'pipeline/mouth/trials/b4932/vince.VT82n.{t}.report.json'))); b=flat(json.load(open(f'pipeline/mouth/trials/b5098/vince.VT87.{t}.report.json')))
    ks=sorted(set(a)|set(b)); df=[k for k in ks if a.get(k)!=b.get(k)]
    print(f"{t}: the fit's report, the refit VT82n against VT87: fields {len(ks)}, the same {len(ks)-len(df)}, differing {len(df)}")
    for k in df: print(f"  {k}: {str(a.get(k))[:110]} -> {str(b.get(k))[:110]}")
PY
python3 pipeline/mouth/trials/b4651/glbsame.py /tmp/vinB/VT82n/vince-head.film.glb /tmp/vinB/VT87/vince-head.film.glb refit VT87 > $B/glbsame.vt82n_vt87.film.txt 2>&1
for t in rough film; do echo "$t: VT87 sha256 $(sha256sum /tmp/vinB/VT87/vince-head.$t.glb | cut -d' ' -f1) blob $(git hash-object /tmp/vinB/VT87/vince-head.$t.glb | cut -c1-8) $(stat -c %s /tmp/vinB/VT87/vince-head.$t.glb) B; the refit sha256 $(sha256sum /tmp/vinB/VT82n/vince-head.$t.glb | cut -d' ' -f1)"; done > $B/files.vt87.txt
