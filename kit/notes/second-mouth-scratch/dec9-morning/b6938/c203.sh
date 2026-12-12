#!/bin/bash
# c203.sh <print limit>  -- B6938 (2): a read of the four changed lines of my own c165_chain.sh. It starts NO draw, no
# browser, no vitest, nothing of the game's; the chain itself is NOT started. It prints the lines that differ from the
# copy kept before the change, counts each gate, wall and stop in both, takes the chain's line 11 (the four small
# readers: clock, df of /tmp, free, df of /dev/shm) and the new statement of line 18 by their text and runs that one
# statement three times here, writing /tmp/l99/c203try.shmhigh (left standing; nothing deleted).
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c203.full.txt; D=/tmp/l99; N=c203try
F=$D/c165_chain.sh; B=$D/c165_chain.before_b6938.sh
{
echo "MY CHAIN TOOL: before the change $(wc -l < $B) lines, sha256 $(sha256sum $B | cut -c1-12); now $(wc -l < $F) lines, sha256 $(sha256sum $F | cut -c1-12); bash -n now: $(bash -n $F 2>&1 && echo no fault)"
echo "lines that differ: $(diff $B $F | grep -c '^>'); their numbers: $(diff $B $F | grep -E '^[0-9]' | tr '\n' ' ')"
echo "EACH GATE, WALL AND STOP, count of lines before and now:"
for w in '-ge 1640' '-ge 3250' '-lt 3050' '-lt 1600' '-gt 800' 'sleep 1; done' 'sleep 4' 'KILL; break' 'cap.sh'; do echo "   '$w': before $(grep -c -- "$w" $B), now $(grep -c -- "$w" $F)"; done
echo "WHAT WAS ADDED, by the diff's own words (the letters in the new lines that the old lines do not have):"
diff $B $F | grep '^>' | grep -oE '\$D/\$N\.shmhigh; : >|SH\(\)\{[^}]*\}; \}|hs=-1;|s=\$\(SH\);.*shmhigh; \};|highest use of /dev/shm [^,]*,' | sed 's/^/   + /'
eval "$(sed -n '11p' $F)"
echo "THE READERS OF LINE 11, run here: clock $(CK); df of /tmp $(DF) MB free; free $(MF) MB; /dev/shm in use $(SH) MB"
echo "   df -m /dev/shm, its second line: $(df -m /dev/shm | sed -n '2p' | tr -s ' ')"
ST=$(sed -n '18p' $F | grep -o 's=\$(SH);.*shmhigh; };')
echo "THE NEW STATEMENT OF LINE 18, run three times here with hs=-1 at the start (file $D/$N.shmhigh):"
hs=-1; for i in 1 2 3; do eval "$ST"; echo "   pass $i: s '$s' hs $hs; the file says: $(cat $D/$N.shmhigh 2>/dev/null)"; done
echo "   with an empty reading (s forced empty): $(s=""; [ -n "$s" ] && [ "$s" -gt "$hs" ] && echo taken || echo "not taken, no fault")"
echo "LINE 27 now, from 'lowest free memory': $(sed -n '27p' $F | grep -o 'lowest free memory.*' | cut -c1-150)"
echo "The chain was not started. No draw. Nothing of the game's started. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
T=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( T > L ? T - L : 0 )); echo "($LEFT lines left out of $T; limit $L)"
