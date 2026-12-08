#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q8c.sh: q8.sh held until q12.sh is through and /tmp/mi/hold.q8 is gone (one thing at a time, B2057 (4); the short trials go before the long draws)
while [ ! -f /tmp/mi/q12.done ] || [ -f /tmp/mi/hold.q8 ]; do sleep 5; done
exec /tmp/mi/q8.sh
