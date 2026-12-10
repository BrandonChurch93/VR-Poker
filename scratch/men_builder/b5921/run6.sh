#!/bin/bash
cd /home/user/workspace/VR-Poker
B=out/work/men/b5921; R=$B/read; D=$B/done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
rd() { f=$1; tag=$2; free=$(df -m / | tail -1 | awk '{print $4}'); if [ "$free" -lt 1800 ]; then echo "STOPPED before $f: free $free MB under 1800 $(t)" >> $D; touch $B/stopped; exit 1; fi; (echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') rough $(sha256sum public/assets/men/vince-body.rough.glb | cut -c1-12), film $(sha256sum public/assets/men/vince-body.film.glb | cut -c1-12), $f $(sha256sum tests/$f.test.ts | cut -c1-12)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/$f.test.ts; echo "EXIT $? END $(t)") > $R/$f.$tag.raw.txt 2>&1; echo "$tag $f END $(t): $(rg 'Tests ' $R/$f.$tag.raw.txt | tr -s ' ')" >> $D; }
echo "ON $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD) $(t)" >> $D
npx tsc --noEmit > $R/tsc.joined.raw.txt 2>&1; echo "tsc EXIT $? $(t) on $(git rev-parse --short=8 HEAD)" >> $D
for f in men.lipsplace men.sipaim scene.men.holds men.followhand men.lean; do rd $f joined; done
touch $B/p1.done
for f in $(rg -v '^(men.lipsplace|men.sipaim|men.lean)$' $B/order.lean.txt); do rd $f joined; done
touch $B/p2.done
