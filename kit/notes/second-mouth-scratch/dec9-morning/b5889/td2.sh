#!/bin/bash
# SCRATCH td2.sh (B5889 (3)): the stills of trial td2, as worded in td2.txt (td1.sh with the 12 more frames). $1 = the tree's full hash, $2 = the dir holding two.<tier>.glb (the pair as it
# stands) and one.<tier>.glb (the one-draw pair), $3 = out dir, $4 = rough (24 stills and the check), filmA (the 12 of td1 on film, and the check) or filmB (the 12 more on film): one run each. One still at a time, each under
# 300 s, the draws under a wall cap of 1,200 s; on a stall one print, then stop. wtJ is put back at 4afd7ee6e.
C=$1; P=$2; O=$3; MODE=$4; D=/tmp/t1d; L=$O.log; rm -f $O.done; mkdir -p $O; rm -f $O/*
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start $MODE tree $C memory $M disk $F $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L; [ $M -ge 1500 ] && [ $F -ge 3000 ] || { echo "STOPPED under a floor: memory $M disk $F" > $O.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; pkill -f "vite --port 467" 2>/dev/null; git checkout -q -- . ; timeout 200 git checkout -q --detach $C 2>>$L || { echo "NO CHECKOUT of $C" >> $L; back; echo "NOCHECKOUT stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short=9 HEAD)" > $O.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) own pair film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
T0=$(date +%s)
S(){ # $1 pair (two|one), $2 tier, $3 face, $4 shapes, $5 fov, $6 name
  [ $(( $(date +%s) - T0 )) -lt 1200 ] || { echo "WALL CAP before $6" >> $L; pkill -f "vite --port 467" 2>/dev/null; back; echo "STOPPED at $6 (wall cap) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $O.done; exit 1; }
  timeout 300 xvfb-run -a node $D/ring_still_c.mjs --root /tmp/wtJ --tier $2 --head $P/$1.$2.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $5 --drawer gl --port 4671 --out $O/$6.png --face $3 --shapes "$4" 2>&1 < /dev/null | tail -1 | cut -c1-200 >> $L
  echo "$6 exit ${PIPESTATUS[0]} sha $(sha256sum $O/$6.png 2>/dev/null | cut -c1-8) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
  [ -s $O/$6.png ] || { echo "STALL or no still: $6; memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}'); $(ps -eo pid,etime,pcpu,rss,cmd | rg 'vite|chrom' | head -3 | cut -c1-120 | tr '\n' '|')" >> $L; pkill -f "vite --port 467" 2>/dev/null; pkill -f ms-playwright/chromium 2>/dev/null; back; echo "STOPPED at $6 $(TZ=America/Boise date '+%-I:%M:%S %p')" > $O.done; exit 1; }; }
LA="$(cat /tmp/hd/shapes.json)"; RE='{}'; SP='{"viseme_aa":1,"jawOpen":0.749}'; HO="$(cat /tmp/hd/shapes.hold.json)"; JA='{"jawOpen":1}'; SK="$(cat /tmp/hd/shapes.spoken.json)"
case $MODE in rough) t=rough; SETS="first more";; filmA) t=film; SETS="first";; filmB) t=film; SETS="more";; *) echo "no such mode" > $O.done; back; exit 1;; esac
for set in $SETS; do
  for p in two one; do
    if [ $set = first ]; then
      S $p $t rest "$RE" 26.3 ${p}_${t}_rest_close; S $p $t rest "$RE" 70 ${p}_${t}_rest_seat
      S $p $t laughPeakA62f "$LA" 26.3 ${p}_${t}_peak_close; S $p $t laughPeakA62f "$LA" 70 ${p}_${t}_peak_seat
      S $p $t widestSpeech "$SP" 26.3 ${p}_${t}_speech_close; S $p $t widestSpeech "$SP" 70 ${p}_${t}_speech_seat
    else
      S $p $t laughHold "$HO" 26.3 ${p}_${t}_hold_close; S $p $t laughHold "$HO" 70 ${p}_${t}_hold_seat
      S $p $t jawAlone1 "$JA" 26.3 ${p}_${t}_jaw1_close; S $p $t jawAlone1 "$JA" 70 ${p}_${t}_jaw1_seat
      S $p $t spokenLine "$SK" 26.3 ${p}_${t}_spoken_close; S $p $t spokenLine "$SK" 70 ${p}_${t}_spoken_seat
    fi
  done
done
[ $MODE = filmB ] || S two $t laughPeakA62f "$LA" 26.3 twoagain_${t}_peak_close
pkill -f "vite --port 467" 2>/dev/null; back
echo "ALL stills $(ls $O/*.png 2>/dev/null | wc -l) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short=9 HEAD) memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}') $(TZ=America/Boise date '+%-I:%M:%S %p')" > $O.done
