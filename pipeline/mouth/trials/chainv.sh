#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainv.sh: Vince's film control, then one film draw of the far sheet with the blue body (bar 1 from one draw a tier, B2364 (5)).
/tmp/mi/slot.sh /tmp/mi/vctl.sh > /tmp/mi/vctl.log 2>&1
/tmp/mi/vdraws.sh film 1 > /tmp/mi/vdraws.film.log 2>&1
echo d > /tmp/mi/chainv.done
