#!/bin/bash
# vt84read.sh: reads VT84 against the bars of pipeline/mouth/trials/b5057/BARS.md. Fits nothing, draws nothing.
cd /home/user/workspace/VR-Poker; B=pipeline/mouth/trials/b5057; V=/tmp/mouth-proof/vparts/vt84; R=/tmp/mouth-proof/vparts/vt82n
a=""; for t in film rough; do for v in seat6 seat; do [ -f $V/vince_${t}_${v}_laugh.parts.png ] && a="$a vt84_${t}_${v} $V/vince_${t}_${v}_laugh.png $V/vince_${t}_${v}_laugh.parts.png 0,0,1080,1080"; done; done
python3 $B/lowertop.py $a > $B/lowertop.vt84.json
[ -f $V/vince_film_seat6_laugh.png ] && (cd /tmp/mouth-proof/vparts && python3 /home/user/workspace/VR-Poker/pipeline/mouth/trials/b4918/finds.py vt84/vince_film_seat6_laugh.png) > $B/finds.vt84.seat6.txt 2>&1
cp /tmp/vinB/VT84/vince.film.json $B/vince.VT84.film.report.json; cp /tmp/vinB/VT84/vince.rough.json $B/vince.VT84.rough.report.json
python3 - <<'PY' > $B/reports.vt82n_vt84.txt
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
    a=flat(json.load(open(f'pipeline/mouth/trials/b4932/vince.VT82n.{t}.report.json'))); b=flat(json.load(open(f'pipeline/mouth/trials/b5057/vince.VT84.{t}.report.json')))
    ks=sorted(set(a)|set(b)); df=[k for k in ks if a.get(k)!=b.get(k)]
    print(f"{t}: the fit's report, the refit VT82n against VT84: fields {len(ks)}, the same {len(ks)-len(df)}, differing {len(df)}")
    for k in df: print(f"  {k}: {str(a.get(k))[:110]} -> {str(b.get(k))[:110]}")
PY
python3 - <<'PY'
import json
d=json.load(open('pipeline/mouth/trials/b5057/lowertop.vt84.json'))
for k,v in d.items(): print(k,{x:v[x] for x in ('W','rowPx','jointStepPx','jointStepOverW','jointStepAtColumn','bowPx','bowOverW','stepPx','stepOverW','rawStepPx')}); print('  ',v['topMedian'][::3])
PY
sed -n 2,2p $B/finds.vt84.seat6.txt | cut -c1-300; cat $B/reports.vt82n_vt84.txt | cut -c1-330 | head -70
