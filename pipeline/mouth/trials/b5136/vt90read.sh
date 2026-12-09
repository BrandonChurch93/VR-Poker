#!/bin/bash
# vt90read.sh: reads VT90 against the bars of pipeline/mouth/trials/b5136/BARS_h.md. Fits nothing, draws nothing.
cd /home/user/workspace/VR-Poker; B=pipeline/mouth/trials/b5136; T=pipeline/mouth/trials/b4932/vt83; P=/tmp/mouth-proof/vparts; V=$P/vt90
python3 pipeline/mouth/trials/b5057/lowertop.py vt90_film_seat6 $V/vince_film_seat6_laugh.png $V/vince_film_seat6_laugh.parts.png 0,0,1080,1080 vt90_film_seat $V/vince_film_seat_laugh.png $V/vince_film_seat_laugh.parts.png 0,0,1080,1080 > $B/lowertop.vt90.json
(cd $P && python3 /home/user/workspace/VR-Poker/pipeline/mouth/trials/b5098/endpieces.py vt90/vince_film_seat6_laugh.parts.png vt90/vince_film_seat_laugh.parts.png) > $B/endpieces.vt90.txt
(cd $P && python3 /home/user/workspace/VR-Poker/pipeline/mouth/trials/b4918/finds.py vt90/vince_film_seat6_laugh.png) > $B/finds.vt90.film.seat6.txt 2>&1
(cd $P && python3 /home/user/workspace/VR-Poker/pipeline/mouth/trials/b4918/finds.py vt82n/vince_film_seat6_laugh.png) > $B/finds.vt82n.film.seat6.txt 2>&1
python3 $B/outside.py $P/vt82n $P/vt90 > $B/outside.vt82n_vt90.txt
cp /tmp/vinB/VT90/vince.film.json $B/vince.VT90.film.report.json; cp /tmp/vinB/VT90/vince.rough.json $B/vince.VT90.rough.report.json
python3 - <<'PY' > $B/reports.vt82n_vt90.txt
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
    a=flat(json.load(open(f'pipeline/mouth/trials/b4932/vince.VT82n.{t}.report.json'))); b=flat(json.load(open(f'pipeline/mouth/trials/b5136/vince.VT90.{t}.report.json')))
    ks=sorted(set(a)|set(b)); df=[k for k in ks if a.get(k)!=b.get(k)]
    print(f"{t}: the fit's report, the refit VT82n against VT90: fields {len(ks)}, the same {len(ks)-len(df)}, differing {len(df)}")
    for k in df: print(f"  {k}: {str(a.get(k))[:110]} -> {str(b.get(k))[:110]}")
PY
python3 pipeline/mouth/trials/b4651/glbsame.py /tmp/vinB/VT82n/vince-head.film.glb /tmp/vinB/VT90/vince-head.film.glb refit VT90 > $B/glbsame.vt82n_vt90.film.txt 2>&1
for t in rough film; do echo "$t: VT90 sha256 $(sha256sum /tmp/vinB/VT90/vince-head.$t.glb | cut -d' ' -f1) blob $(git hash-object /tmp/vinB/VT90/vince-head.$t.glb | cut -c1-8) $(stat -c %s /tmp/vinB/VT90/vince-head.$t.glb) B; the refit sha256 $(sha256sum /tmp/vinB/VT82n/vince-head.$t.glb | cut -d' ' -f1)"; done > $B/files.vt90.txt
python3 pipeline/mouth/trials/b5112/roomworse.py pipeline/mouth/trials/b4932/vince.VT82n.film.report.json $B/vince.VT90.film.report.json > $B/roomworse.vt82n_vt90.txt
python3 pipeline/mouth/trials/b5098/movedrows.py /tmp/vinB/VT82n/vince-head.film.glb /tmp/vinB/VT90/vince-head.film.glb > $B/movedrows.vt82n_vt90.txt 2>&1
python3 $B/ownrows.py /tmp/vinB/VT82n/vince-head.film.glb /tmp/vinB/VT90/vince-head.film.glb $B/vince.VT90.film.report.json > $B/ownrows.vt82n_vt90.txt 2>&1
