#!/bin/bash
# watch.sh <until-file-name|-> : returns at a red off the list, at the run's end or stop, when <file> has ended, or after ~225 s
cd /home/user/workspace/VR-Poker; D=out/work/men/b5997/d
declare -A X=( [men.pacestep]=4 [men.facereads]=2 [men.headcost]=2 [men.headturn]=1 [men.lookbound]=1 [men.sip]=1 [men.siprelease]=1 )
chk() { bad=0; while read -r line; do f=${line%% END*}; n=$(echo "$line" | rg -o '([0-9]+) failed' -r '$1'); n=${n:-0}; ex=$(echo "$line" | rg -o 'EXIT [0-9]+'); w=${X[$f]:-0}; t=$(echo "$line" | rg -c 'Tests '); if [ "$n" != "$w" ] || [ -z "$t" ] || { [ "$w" = 0 ] && [ "$ex" != "EXIT 0" ]; }; then echo "OFF THE LIST: $line (looked for $w failed)"; bad=1; fi; done < <(rg ' END ' $D/done.txt | rg -v '^BEGIN'); return $bad; }
for i in $(seq 1 ${N:-45}); do chk > /tmp/chk.out || break; [ -f $D/done ] && break; [ -f $D/stopped ] && break; [ "$1" != "-" ] && rg -q "^$1 END" $D/done.txt && break; sleep 5; done
cat /tmp/chk.out; echo "ended $(rg -c ' END .*Tests' $D/done.txt) of 78; last: $(rg ' END ' $D/done.txt | tail -1 | cut -c1-120); $(rg '^DISK' $D/done.txt | tail -1); now $(TZ=America/Boise date '+%-I:%M:%S %p')"; ls $D | rg -x "done|stopped"
