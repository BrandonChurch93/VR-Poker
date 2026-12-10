#!/bin/bash
# join_rest_page.sh <tier> <head file> -- P1, P2 of join_rest.bars.txt: ONE read of the page's own scene on the export of the tip (no still, nothing
# drawn to a file): what the page lays on Vince's head at the rest's still and where the head, the stick and the eyeballs stand, by page_cards.mjs
# as on scratch (skin_paint/), the seat's camera. Written to /tmp/vh/pwj/restb.<tier>.json (my raster reads take it in place of the bare rest's
# /tmp/vh/pw/restb.<tier>.json). Refuses beside another run; empties its scratch first; prints memory and disk before and after.
TIER="$1"; HEADF="$2"; T=/tmp/vh/tip; W=/dev/shm/vh_w; O=/tmp/vh/pwj
[ -f "$HEADF" ] && [ -d "$T/src" ] || { echo "usage or the export is not there"; exit 2; }
if pgrep -f 'chrome|vitest|vite|tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5|tar -xz' | cut -c1-120 | head -3; exit 9; fi
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" 2>/dev/null; mkdir -p "$W" "$O"; rm -f "$O/restb.$TIER.json" "$O/restb.$TIER.log"
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
echo "page read $TIER: head given $(git hash-object --no-filters "$HEADF") | reader $(git hash-object --no-filters $T/pipeline/mouth/page_cards.mjs)"
t0=$(date +%s); cd $T
TMPDIR=$W node pipeline/mouth/page_cards.mjs --mode rest --tier "$TIER" --head "$HEADF" --cam 0,1.25,0.898,-0.859,1.23,0,70 --w 1280 --h 720 --out "$O/restb.$TIER.json" > "$O/restb.$TIER.log" 2>&1; ec=$?
echo "exit $ec in $(( $(date +%s) - t0 )) s"; grep -v WARN "$O/restb.$TIER.log" | grep . | grep -v '^{' | tail -4 | cut -c1-200
[ -f "$O/restb.$TIER.json" ] && python3 -B - "$O/restb.$TIER.json" "/tmp/vh/pw/restb.$TIER.json" <<'PY'
import json, sys, numpy as np
a = json.load(open(sys.argv[1])); b = json.load(open(sys.argv[2]))
print("   the join's read: points %s, state %s" % (a["points"], json.dumps(a["state"]))); print("   shapes not 0: %s" % json.dumps(a["shapes"]))
print("   against the bare rest's read: the head's place in the room, greatest difference of the 16 numbers %.6f; the stick's %.6f; the eyeballs' %.6f, %.6f; state the same: %s" % (
    np.abs(np.array(a["world"]) - np.array(b["world"])).max(), np.abs(np.array(a["toothpick"]["world"]) - np.array(b["toothpick"]["world"])).max(),
    np.abs(np.array(a["balls"]["eyeball_L"]) - np.array(b["balls"]["eyeball_L"])).max(), np.abs(np.array(a["balls"]["eyeball_R"]) - np.array(b["balls"]["eyeball_R"])).max(), a["state"] == b["state"]))
PY
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}') | clone status [$(git -C /home/user/workspace/VR-Poker status --short | tr '\n' ';')]"
exit $ec
