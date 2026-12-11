#!/bin/bash
# one line a file: both trees' result, time, and how many lines of the two prints differ with time words struck
D=out/work/men/b6036/b6248
for n in men.moneyfar men.pacestep men.pacebefore men.pacejoin men.secondturn men.sipcuts men.joinread men.wrists60 men.facereads scene.men.heads men.walk men.startcost; do
  r=$(grep -a "^road $n on" $D/done.txt | tail -1 | sed -E 's/.*, ([0-9]+ s); EXIT ([0-9]+); Tests +([^;]*);.*/\3, \1, EXIT \2/')
  b=$(grep -a "^base $n on" $D/done.txt | tail -1 | sed -E 's/.*, ([0-9]+ s); EXIT ([0-9]+); Tests +([^;]*);.*/\3, \1, EXIT \2/')
  if [ -n "$b" ]; then d=$(bash $D/diff.sh $n | grep -c '^[<>]'); else d="NOT READ"; fi
  echo "| $n | $r | ${b:-NOT READ} | $d |"
done
