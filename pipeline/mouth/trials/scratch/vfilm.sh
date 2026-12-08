#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
/tmp/mi/fitvin.sh /tmp/vin26/G /tmp/mi/vinG.json film > /tmp/mi/fitvinGf.log 2>&1
/tmp/mi/vchain.sh /tmp/mi/vfilm1.done film /tmp/vin26/F/vince-head.film.glb /tmp/mouth-proof/vin26/Ff film /tmp/vin26/E/p1.film.glb /tmp/mouth-proof/vin26/E1f film /tmp/vin26/E/p2.film.glb /tmp/mouth-proof/vin26/E2f film /tmp/vin26/G/vince-head.film.glb /tmp/mouth-proof/vin26/Gf film /tmp/vin26/E/vince-head.film.glb /tmp/mouth-proof/vin26/Ef2
