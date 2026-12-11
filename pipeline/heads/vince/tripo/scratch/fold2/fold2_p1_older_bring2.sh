# bring2.sh <number in the list>: bring.sh (ba55dd53) with ONE change: the read runs in the head's tree, as the tool's own words ask
# ("Run in the head's tree"); bring.sh ran it under /dev/shm and the tool did not find mouth_read. One listing, one blob, rows, copy removed.
cd /dev/shm/fold2_older || exit 1
n=$1; c=$(jq -r ".[$((n-1))].sha" built_list1.json); P=/dev/shm/fold2_sheet/fold2_p1_older_walk.X.print.txt
pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null && { echo "REFUSED: a run stands"; exit 9; }
pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q . && { echo "REFUSED: python stands"; exit 9; }
gh api "repos/BrandonChurch93/VR-Poker/contents/pipeline/heads/vince/tripo/built?ref=$c" > built_at_${c:0:8}.json 2> built_at_${c:0:8}.err; le=$?
b=$(jq -r '.[] | select(.name=="vince-head.film.glb") | .sha' built_at_${c:0:8}.json); sz=$(jq -r '.[] | select(.name=="vince-head.film.glb") | .size' built_at_${c:0:8}.json)
{ echo "[number $n, commit $c] $(TZ=America/Boise date '+%-I:%M:%S %p') listing exit $le: film blob $b, $sz B | before: $(df -BM --output=avail / /dev/shm | tr '\n' ' ')"
if [ -z "$b" ]; then echo "STOPPED: no film blob in the listing"; exit 6; fi
if grep -q "^$b\$" brought.txt seen_before.txt 2>/dev/null; then echo "NOT BROUGHT: this blob was brought before, in this walk or in VIII or IX (no blob twice)"; exit 0; fi
r=$(df -BM --output=avail / | tail -1 | tr -dc 0-9); s=$(df -BM --output=avail /dev/shm | tail -1 | tr -dc 0-9)
if [ "$r" -lt 1640 ] || [ "$s" -lt 3000 ]; then echo "STOPPED: root $r MB, /dev/shm $s MB"; exit 7; fi
t0=$(date +%s); gh api "repos/BrandonChurch93/VR-Poker/git/blobs/$b" -H "Accept: application/vnd.github.raw" > film_$b.glb 2> film_$b.err; be=$?
echo "$b" >> brought.txt
echo "bring exit $be, $(( $(date +%s) - t0 )) s, $(stat -c %s film_$b.glb) B, hash-object $(git hash-object film_$b.glb) | brought so far: $(wc -l < brought.txt)"
(cd /home/user/workspace/VR-Poker && ulimit -v 3000000 && python3 -B /dev/shm/fold2_sheet/fold2_p1_older_read.py rows /dev/shm/fold2_older/film_$b.glb 2>&1); echo "read exit $?"
rm -f film_$b.glb; echo "after, the copy gone: $(df -BM --output=avail / /dev/shm | tr '\n' ' ')"; } >> $P 2>&1
