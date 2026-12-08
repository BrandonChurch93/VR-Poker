#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
until [ -f /tmp/mi/vD25.done ]; do sleep 3; done
/tmp/mi/opening.sh rough /tmp/sal/S /tmp/mouth-proof/salS laugh seat,front
/tmp/mi/sprobeP.sh rough S /tmp/sal/S /tmp/mouth-proof/salS laugh smile rest speechWidest aaWidest
/tmp/mi/opening.sh rough /tmp/sal/S /tmp/mouth-proof/salS smile seat
echo d > /tmp/mi/salSrough.done
