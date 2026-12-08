#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q8b.sh: q8.sh held until q11.sh is through (one thing at a time, B2057 (4))
while [ ! -f /tmp/mi/q11.done ]; do sleep 5; done
exec /tmp/mi/q8.sh
