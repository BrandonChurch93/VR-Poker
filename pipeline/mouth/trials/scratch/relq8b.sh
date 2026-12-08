#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# relq8b.sh: let q8d.sh go (Vince's bar 1 stills) once q19.sh is through, so that one thing runs at a time
while [ ! -f /tmp/mi/q19.done ]; do sleep 5; done; rm -f /tmp/mi/hold.q8
