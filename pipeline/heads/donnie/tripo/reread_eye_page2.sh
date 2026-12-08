#!/bin/bash
# reread_eye_page2.sh TIER|both : the eyes' further page readings read again from stills already drawn (B3437 (2)). It draws nothing and judges nothing.
#   TIER: lid_edge.py --step 1.3 on the laugh's four still pairs (26.3 and 13.3, gl and ss) laid into lid_edge_at_the_laugh_on_the_page.json's
#         tiers.TIER; reread_dark_part.py --tier TIER --write (dark_part_of_each_eye_on_the_page.json); ring_row.py with --keep-other-tiers
#         (eye_ring_on_the_page.json).
#   both: nose_corner_dark_px.py on the two tiers' rest stills at 13.3 and 26.3 on gl with the whole-ball copies' stills
#         (nose_corner_near_black_px_on_the_page.json; its readAgain sentence is kept and --says is added to it).
# E: the stills (reread_eye_stills.sh's and the laugh's n26/wb26/n13/wb13[ss].TIER.laugh.png); M: the marked copies' reports; O: logs.
T=$1; D=$(cd "$(dirname "$0")" && pwd); cd $D; E=${EDIR:-/tmp/rr/e}; M=${MDIR:-/tmp/rr/m}; O=${ODIR:-/tmp/rr/o3}; mkdir -p $O
say() { echo "$T $1 exit $2 $(date -u +%T)" >> $O/done.txt; }
if [ $T = both ]; then
  python3 -B nose_corner_dark_px.py --stills named.rough:13.3=$E/n13gl.rough.png,named.rough:26.3=$E/n26gl.rough.png,named.film:13.3=$E/n13gl.film.png,named.film:26.3=$E/n26gl.film.png --marked named.rough:13.3=$E/wb13gl.rough.png,named.rough:26.3=$E/wb26gl.rough.png,named.film:13.3=$E/wb13gl.film.png,named.film:26.3=$E/wb26gl.film.png --mark-report named.rough=$M/wb.rough.json,named.film=$M/wb.film.json --out $O/nose_corner.json > $O/nose_corner.log 2>&1; say nose_corner $?
  python3 -B -c "
import json,sys; p='nose_corner_near_black_px_on_the_page.json'; was=json.load(open(p)); d=json.load(open('$O/nose_corner.json'))
for k in was:
    if k not in d: d[k]=was[k]
if set(d)!=set(was) or set(d['heads'])!=set(was['heads']): sys.exit('the json holds keys the tool does not write: %s' % sorted(set(d)^set(was)))
d['readAgain']=(was.get('readAgain','')+' '+'''${SAYS:-}''').strip(); json.dump(d,open(p,'w'),indent=1)
for h,v in d['heads'].items(): print(h, v['sha256'][:8], {f: s['nearBlackPx'] for f,s in v['stills'].items()})"; say nose_corner_laid $?
else
  for k in "26.3:n26.$T.laugh:wb26.$T.laugh" "13.3:n13.$T.laugh:wb13.$T.laugh" "26.3 ss:n26ss.$T.laugh:wb26ss.$T.laugh" "13.3 ss:n13ss.$T.laugh:wb13ss.$T.laugh"; do IFS=: read key n w <<< "$k"
    python3 -B lid_edge.py $E/$n.png $E/$w.png --mark-report $M/wb.$T.json --step 1.3 --report "$O/lidlaugh.$T.$key.json" > "$O/lidlaugh.$T.$key.log" 2>&1; say "lid_edge laugh $key" $?; done
  python3 -B -c "
import json,sys; p='lid_edge_at_the_laugh_on_the_page.json'; d=json.load(open(p)); e=d['tiers']['$T']; n={k: json.load(open('$O/lidlaugh.$T.%s.json' % k)) for k in ('26.3','13.3','26.3 ss','13.3 ss')}
if set(e)!=set(n)|{'headSha256'} or len({v['headSha256'] for v in n.values()})!=1: sys.exit('keys or head files do not stand as the json holds them')
n['headSha256']=n['26.3']['headSha256']; d['tiers']['$T']={k: n[k] for k in e}; json.dump(d,open(p,'w'),indent=1)
for k in e:
    if k!='headSha256': print('$T', k, [(g['ballPx'], g['lowerEdge'].get('steps'), g.get('crossedPx')) for g in n[k]['eyesFromThePicturesLeft']])"; say lid_laugh_laid $?
  python3 -B reread_dark_part.py --tier $T --stills $E --marks $M --write > $O/dark_part.$T.log 2>&1; say dark_part $?
  python3 -B ring_row.py $T=$E/ring.$T.png --reader /tmp/read_eye_ring.py --keep-other-tiers --out eye_ring_on_the_page.json > $O/ring_row.$T.log 2>&1; say ring_row $?
fi
rm -rf __pycache__; echo "eye page2 $T done $(date -u +%T)" >> $O/done.txt
