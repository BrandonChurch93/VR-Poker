#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# landv.sh: B2434 (5): the fitted pair for Vince built by the repo's own build.sh from the pair of 85191cf93 (pipeline/heads/vince/tripo/built), after
# fit/vince.json took VT3's recipe; the blobs are printed beside trial VT3's (rough 7684bf7a, film 302019fd; the landed kind VT3n differs from VT3 by three mends, README).
cd /home/user/workspace/VR-Poker || exit 1
bash pipeline/mouth/build.sh vince 85191cf93 pipeline/heads/vince/tripo/built
for t in rough film; do echo "$t built blob $(git hash-object public/assets/men/vince-head.$t.glb | cut -c1-8) trial blob $(git hash-object /tmp/vin85/VT3/vince-head.$t.glb | cut -c1-8)"; done
git status --short | grep -v '^??' ; echo d > /tmp/mi/landv.done
