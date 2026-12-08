#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# killq8e.sh: when q8e.sh's probes are done (q8.film.done) it stands in its hold; it is stopped there and q8f.sh draws in its place
while [ ! -f /tmp/mi/q8.film.done ]; do sleep 2; done
sleep 2; pkill -f "q8e.sh"; echo "q8e stopped at $(date +%H:%M:%S)"
