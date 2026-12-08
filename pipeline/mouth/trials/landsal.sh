#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# landsal.sh [head's commit]: the one command of the refit (B2914 (2)); the commit named must be fetched. First written for B2831 (1): the fitted pair for Sal built by the repo's own build.sh from his pair of d568e754a (agent/sal-k6-on-ff5c27d6,
# public/assets/men), after fit/sal.json took L4's recipe (trials/sal.L4.json); the blobs are printed beside the trial's
# (/tmp/sald5/L4: rough 88be288f, film a6490996), which is the kind both readers read on sheet sl5 ("L4d5").
cd /home/user/workspace/VR-Poker || exit 1
bash pipeline/mouth/build.sh sal ${1:-d568e754a} public/assets/men
for t in rough film; do echo "$t built blob $(git hash-object public/assets/men/sal-head.$t.glb | cut -c1-8) trial blob $(git hash-object /tmp/sald5/L4/sal-head.$t.glb | cut -c1-8)"; done
git status --short | grep -v '^??' ; echo d > /tmp/mi/landsal.done
