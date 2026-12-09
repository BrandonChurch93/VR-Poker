#!/bin/bash
# B4246: browser draws of the bench's forms (draw19.mjs, GEOM), one at a time, 10 s between two.
cd /home/user/workspace/vr
D=/tmp/k/thirteen/wing; B=/tmp/k/thirteen/bench; F=/tmp/k/thirteen/form
run() { # name tier geom seat
  GEOM=$3 SEAT=$4 node $F/draw19.mjs $D/$1 $2 > $D/$1.log 2>&1; echo "$1 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D/chain3.log; sleep 10; }
run p4s12_rough_close rough $B/geom.p4s12.rough.json ""
run p4s12_rough_seat rough $B/geom.p4s12.rough.json 1
run n12s12_film_close film $B/geom.n12s12.film.json ""
run n12s12_film_seat film $B/geom.n12s12.film.json 1
echo ALL >> $D/chain3.log
