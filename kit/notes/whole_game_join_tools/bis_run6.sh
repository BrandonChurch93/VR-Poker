#!/bin/sh
rm -f /tmp/bis_run6.done /tmp/bis_run6.part
for X in f66277d2f36092f85d69252dc4f22f197cf297b4 4e2fcf6663e0f87a4421a730f3e42c16102d1e15; do rm -f /tmp/three_bis.done; echo $X > /tmp/T3.sha; sh /tmp/three_bis.sh; cp /tmp/three_bis.log /tmp/three_bis.$(echo $X | cut -c1-8).log; echo "$X: $(cat /tmp/three_bis.done)" >> /tmp/bis_run6.part; done
echo "ended $(TZ=America/Boise date +%H:%M:%S)" > /tmp/bis_run6.done
