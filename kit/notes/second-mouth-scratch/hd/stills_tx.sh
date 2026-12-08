#!/usr/bin/env bash
for n in "$@"; do for t in rough film; do bash /tmp/hd/still.sh /tmp/hd/stS $n $t laugh >/dev/null 2>&1; bash /tmp/hd/still_front.sh /tmp/hd/stS $n $t laugh >/dev/null 2>&1; done; echo "done $n $(TZ=America/Boise date '+%-I:%M:%S %p')"; done
