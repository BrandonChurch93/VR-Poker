#!/bin/bash
# SCRATCH trial.sh <names...>: each /tmp/k/<name>.fit.json built by the mouth's tool in the main clone, the pair kept in /tmp/hd as <name>.<tier>.glb with its
# report in /tmp/k, the clone's tree put back; then the reckoning (reck.sh) of both tiers. A reckoning, not a row.
cd /home/user/workspace/vr-poker; rm -f /tmp/k/trial.done
for n in "$@"; do
  [ -z "$(git status --short)" ] || { echo "tree not as committed" > /tmp/k/trial.done; exit 1; }
  cp /tmp/k/$n.fit.json pipeline/mouth/fit/donnie.json; bash pipeline/mouth/build.sh donnie 3304148b57c0cf70b13e25ef9ce30968404528e8 > /tmp/k/$n.build.log 2>&1
  for t in film rough; do cp public/assets/men/donnie-head.$t.glb /tmp/hd/$n.$t.glb; cp pipeline/mouth/built/donnie.$t.json /tmp/k/$n.$t.json; done
  git checkout -q -- pipeline/mouth public/assets/men; echo "$n built $(sha256sum /tmp/hd/$n.film.glb | cut -c1-8) $(sha256sum /tmp/hd/$n.rough.glb | cut -c1-8), tree $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/k/trial.log
  for t in film rough; do CUT=400 bash /tmp/far/reck.sh $t /tmp/hd/$n.$t.glb > /tmp/k/$n.$t.reck.txt 2>&1; done
done
echo done > /tmp/k/trial.done
