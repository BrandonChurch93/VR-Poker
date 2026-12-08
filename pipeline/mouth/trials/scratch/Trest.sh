#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
/tmp/mi/dots3.sh /tmp/sal/T /tmp/mouth-proof/salT/dots3 /tmp/mi/Trest.done seat,seatB,seatC,seatD rest
/tmp/mi/bits.sh /tmp/sal/V/probe/painted.rough.rest.glb /tmp/mouth-proof/salV/bits.rest seat,seatC,seatD Vrest
