#!/bin/bash
# c180.sh <print limit>  -- B6856 (5): the ONE delete the lead's word names: /home/user/.npm/_cacache. Nothing else.
# Run only after Mail 526 (the by-file read of the chain and the B6781 read) went to the lead.
# Stops and deletes nothing if the path is a link, is not a folder, or if any process of npm, npx, node or vitest is open.
L=${1:?print limit}; P=/home/user/.npm/_cacache; T=/tmp/l99/c180.tmp.$$
{
echo "clock $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
OPEN=$(pgrep -c -f 'npm|npx|vitest|(^|/)node( |$)' 2>/dev/null); OPEN=${OPEN:-0}
if [ -L "$P" ]; then echo "STOPPED: $P is a link; nothing deleted"
elif [ ! -d "$P" ]; then echo "STOPPED: $P is not a folder; nothing deleted"
elif [ "$OPEN" != "0" ]; then echo "STOPPED: $OPEN process(es) of npm, npx, node or vitest open; nothing deleted"
else
  B=$(df -m / | awk 'NR==2{print $4}'); S=$(du -sm "$P" | cut -f1); F=$(find "$P" -xdev -type f | wc -l); N1=$(du -sm /home/user/.npm/_npx 2>/dev/null | cut -f1)
  echo "BEFORE: root free $B MB; $P $S MB, $F files; /home/user/.npm/_npx $N1 MB"
  rm -rf --one-file-system -- "$P"; RC=$?
  A=$(df -m / | awk 'NR==2{print $4}'); N2=$(du -sm /home/user/.npm/_npx 2>/dev/null | cut -f1)
  echo "AFTER: rm rc $RC; root free $A MB (rose by $(( A - B )) MB); $P $([ -e "$P" ] && echo 'STILL THERE' || echo 'not there'); /home/user/.npm/_npx $N2 MB; what stands in /home/user/.npm: $(ls -A /home/user/.npm | tr '\n' ' ')"
  echo "GATES of the draws' chain: start 3,250 MB, stop 3,050 MB; root now $A MB: $([ "$A" -ge 3250 ] && echo 'at or over the start gate' || echo 'UNDER the start gate')"
fi
echo "memory free $(free -m | awk 'NR==2{print $7}') MB"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$T" 2>&1
N=$(wc -l < "$T"); head -n "$L" "$T" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"; rm -f "$T"
