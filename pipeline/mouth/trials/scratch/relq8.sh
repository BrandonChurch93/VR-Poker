#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# relq8.sh: let q8c.sh go (Vince's bar 1 stills) once Sal's film trial q18b.sh is through, so that one thing runs at a time
while [ ! -f /tmp/mi/q18.done ]; do sleep 5; done; rm -f /tmp/mi/hold.q8
