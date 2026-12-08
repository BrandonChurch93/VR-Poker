#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
/tmp/mi/vcell.sh rough /tmp/vin30/H/vince-head.rough.glb /tmp/mouth-proof/vin30/H
/tmp/mi/vcell.sh film /tmp/vin30/H/vince-head.film.glb /tmp/mouth-proof/vin30/Hf
until [ -f /tmp/vin30/F/fit.done ]; do sleep 2; done
/tmp/mi/vcell.sh rough /tmp/vin30/F/vince-head.rough.glb /tmp/mouth-proof/vin30/F
/tmp/mi/vcell.sh film /tmp/vin30/F/vince-head.film.glb /tmp/mouth-proof/vin30/Ff
echo d > /tmp/mi/v30.done
