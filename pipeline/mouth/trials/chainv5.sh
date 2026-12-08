#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainv5.sh (B2434 (5), the body's row for Vince): after VT3's rows: Vince's film control (vctl.sh) and one film draw of the far sheet with the blue body
# (vdraws.sh film 1: four faces, the seat and the three face views), on WNf's file: the turn of the tongue's normals moves no point.
while [ ! -f /tmp/mi/chainvt.VT3.done ]; do sleep 3; done
/tmp/mi/slot.sh /tmp/mi/vctl.sh > /tmp/mi/vctl.log 2>&1
/tmp/mi/vdraws.sh film 1 > /tmp/mi/vdraws.film.log 2>&1
echo d > /tmp/mi/chainv5.done
