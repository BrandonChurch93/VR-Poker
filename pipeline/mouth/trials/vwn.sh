#!/bin/bash
# vwn.sh <name> <fit json> <faces...>: a Vince rough trial fitted (fitvin2.sh) and drawn with the far sheet and the blue body from the four views (vfb.sh); the piece's picture is read from WA's traces
n=$1; fj=$2; shift 2; /tmp/mi/guard.sh || exit 1
/tmp/mi/fitvin2.sh /tmp/vin33/$n $fj rough
/tmp/mi/vfb.sh rough /tmp/vin33/$n /tmp/mouth-proof/vin33/$n 6206 seat,front,left34,right34 "$@"
echo d > /tmp/mi/vwn.$n.done
