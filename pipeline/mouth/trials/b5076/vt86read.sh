#!/bin/bash
# vt86read.sh: reads VT86 against the bars of pipeline/mouth/trials/b5076/BARS_d.md. Fits nothing, draws nothing.
cd /home/user/workspace/VR-Poker; B=pipeline/mouth/trials/b5076; T=pipeline/mouth/trials/b4932/vt83; P=/tmp/mouth-proof/vparts
(cd $P && python3 /home/user/workspace/VR-Poker/pipeline/mouth/trials/b4918/finds.py vt86/vince_film_seat6_laugh.png) > $B/finds.vt86.film.seat6.txt 2>&1
(cd $P && python3 /home/user/workspace/VR-Poker/pipeline/mouth/trials/b4918/finds.py vt86/vince_rough_seat6_laugh.png) > $B/finds.vt86.rough.seat6.txt 2>&1
(cd $P && python3 /home/user/workspace/VR-Poker/$T/lines.py vt86/vince_film_seat6_laugh.png vt86/vince_rough_seat6_laugh.png) > $B/lines.vt86.film_rough.seat6.txt 2>&1
for t in film rough; do python3 $T/colrows.py /tmp/vinB/VT82n/vince-head.$t.glb /tmp/vinB/VT86/vince-head.$t.glb > $B/colrows.vt82n_vt86.$t.txt 2>&1; done
(cd $P && for s in vince_film_seat6_laugh vince_film_seat_laugh vince_rough_seat6_laugh; do python3 /home/user/workspace/VR-Poker/$T/anypx.py vt82n/$s.png vt86/$s.png; done) > $B/anypx.vt82n_vt86.txt 2>&1
cp /tmp/vinB/VT86/vince.film.json $B/vince.VT86.film.report.json; cp /tmp/vinB/VT86/vince.rough.json $B/vince.VT86.rough.report.json
python3 - <<'PY' > $B/reports.vt82n_vt86.txt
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
    a=flat(json.load(open(f'pipeline/mouth/trials/b4932/vince.VT82n.{t}.report.json'))); b=flat(json.load(open(f'pipeline/mouth/trials/b5076/vince.VT86.{t}.report.json')))
    ks=sorted(set(a)|set(b)); df=[k for k in ks if a.get(k)!=b.get(k)]
    print(f"{t}: the fit's report, the refit VT82n against VT86: fields {len(ks)}, the same {len(ks)-len(df)}, differing {len(df)}")
    for k in df: print(f"  {k}: {str(a.get(k))[:110]} -> {str(b.get(k))[:110]}")
PY
for f in finds.vt86.film.seat6.txt finds.vt86.rough.seat6.txt; do sed -n 2,2p $B/$f | cut -c1-260; done
grep -E "^vt86|^  x 4|^    x 4" $B/lines.vt86.film_rough.seat6.txt | cut -c1-330
cat $B/colrows.vt82n_vt86.film.txt $B/colrows.vt82n_vt86.rough.txt | cut -c1-300; cat $B/anypx.vt82n_vt86.txt | cut -c1-260; cat $B/reports.vt82n_vt86.txt | cut -c1-300
