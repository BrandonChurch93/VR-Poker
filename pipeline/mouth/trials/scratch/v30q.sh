#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
until [ -f /tmp/mi/dpaint.done ]; do sleep 3; done
/tmp/mi/mprobe.sh vince Vince rough /tmp/mi/v30q1.done /tmp/vin30/H/vince-head.rough.glb /tmp/vin30/H/probe /tmp/mouth-proof/vin30/probe.rough seat,frontNear,right34Near,left34Wide rest smile laugh aaWidest
python3 /tmp/mi/teethpaint.py /tmp/vin30/H/vince-head.rough.glb /tmp/vin30/H/lt.rough.glb rough
python3 /tmp/mi/teethpaint.py /tmp/vin30/H/vince-head.film.glb /tmp/vin30/H/lt.film.glb film
/tmp/mi/vcell.sh rough /tmp/vin30/H/lt.rough.glb /tmp/mouth-proof/vin30/Hlt
/tmp/mi/vcell.sh film /tmp/vin30/H/lt.film.glb /tmp/mouth-proof/vin30/Hltf
/tmp/mi/mprobe.sh vince Vince film /tmp/mi/v30q2.done /tmp/vin30/H/vince-head.film.glb /tmp/vin30/H/probef /tmp/mouth-proof/vin30/probe.film seat,frontNear rest smile laugh aaWidest
echo d > /tmp/mi/v30q.done
