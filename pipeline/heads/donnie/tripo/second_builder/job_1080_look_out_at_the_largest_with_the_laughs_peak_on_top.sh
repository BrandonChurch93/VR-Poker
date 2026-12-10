#!/bin/bash
# After B5834 (3) One: the two young looks of job 1077 (look-out 0.9 by the page) with the shapes of the laugh's peak laid on top by
# the still's tool. The peak's shapes are read anew by the pushed probe laugh_peak.sh (line F1.33 as src/faces plays it, the body's
# mouthOpen 1, the tick of the largest jawOpen), all but the eight eyeLook shapes, which stay the page's own. The rough drawn from the
# seat's eye at fov 70, 1280 by 720, and a control at 13.3, 1600 by 900, with the standing rough and with the scratch copy in which
# every triangle of area 0 at rest draws nothing. Scratch stills, not a proof, sent to no one, not in git.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b5; W=/dev/shm/rr3/lo; L=$G/lol.log; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
bash $D/laugh_peak.sh /tmp/w/j2 $G/laughpeak.txt > $G/laughpeak.print.txt 2>&1; say "probe: $(tail -1 $G/laughpeak.print.txt | cut -c1-120)"
SH=$(python3 - <<'PY'
import json,re
t=re.sub(r'\x1b\[[0-9;]*m','',open('/dev/shm/g/b5/laughpeak.txt').read())
for l in t.split('\n'):
    i=l.find('LAUGHPEAK ')
    if i<0: continue
    d=json.loads(l[l.index('{',i):])
    if d['open']==1:
        print(json.dumps({k:v for k,v in d['peak']['shapes'].items() if not k.startswith('eyeLook') and v},separators=(',',':'))); break
PY
)
[ -n "$SH" ] || { say "no peak read"; exit 1; }
echo "$SH" > $G/laughpeak.shapes.json; say "shapes laid on: $(python3 -c "import json;print(len(json.load(open('$G/laughpeak.shapes.json'))))")"
T=$S/ring_still_with_the_looks_from_point_and_age.mjs
one() { xvfb-run -a node $T --root /tmp/w/j2 --tier rough --head $2 --place 0,1.25,0.898 --aim 0.827,1.26,0 --look $3 --from $4 --into 5 --px $6 --fov $5 --face laughpeak --shapes "$SH" --drawer gl --port 4641 --out $W/$1.png > $W/$1.log 2>&1 < /dev/null; say "$1 exit $?"; }
R="-0.0012,1.2689,-0.5884 0,1.2,0.9"; Lk="0,1.2,0.9 0,1.1362,0"; P=()
for k in R L; do [ $k = R ] && X=$R || X=$Lk
  one $k.lp.70.with /dev/shm/t/w7.rough.glb $X 70 1280,720; one $k.lp.70.less673 /dev/shm/sh/a0/rough.less673.glb $X 70 1280,720
  one $k.lp.13.with /dev/shm/t/w7.rough.glb $X 13.3 1600,900; one $k.lp.13.less673 /dev/shm/sh/a0/rough.less673.glb $X 13.3 1600,900
  P+=(--pair $k.laughpeak.fov70=$W/$k.lp.70.with.png,$W/$k.lp.70.less673.png --pair $k.laughpeak.fov13=$W/$k.lp.13.with.png,$W/$k.lp.13.less673.png)
done
cd $S && python3 -B stills_px_that_differ_with_their_places.py "${P[@]}" --out $G/lol.px.json >> $L 2>&1
rm -rf __pycache__; say "px read exit $?; j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"
