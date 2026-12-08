#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vwnf.sh: trial WN's film file fitted, then bar 1's rows on film (far sheet + blue body, four views), then WN's two rough rows not yet drawn
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitvin2.sh /tmp/vin33/WNf /tmp/mi/vince.WN.json film
/tmp/mi/vfb.sh film /tmp/vin33/WNf /tmp/mouth-proof/vin33/WNf 24524 seat,front,left34,right34 aaWidest laugh smile rest
/tmp/mi/vfb.sh rough /tmp/vin33/WN /tmp/mouth-proof/vin33/WN 6206 seat,front,left34,right34 rest smile
echo d > /tmp/mi/vwnf.done
