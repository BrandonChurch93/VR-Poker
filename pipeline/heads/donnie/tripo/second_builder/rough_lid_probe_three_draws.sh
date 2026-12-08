#!/bin/bash
# the page's builder's lid probe (tools/donnie-lid-probe.mjs, sha256 a954b0b9...) three times on the page tree /tmp/w/j2
# (3ee7ed37: the rough of the pair in hand, 0ede6f9a), one draw after another; then lid_specks_page.py writes them down.
R=/dev/shm/rr3/probe; cd /tmp/w/j2 || exit 1
echo "tip $(git rev-parse HEAD) differ $(git status --short | wc -l) skip-worktree $(git ls-files -v | grep -c '^S') rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) start $(TZ=America/Boise date '+%-I:%M:%S %p')" > $R/log.txt
for n in 1 2 3; do s=$(date +%s); node tools/donnie-lid-probe.mjs --seed 2 --fov 13.3 --tier rough --json > $R/P$n.json 2> $R/P$n.err < /dev/null; echo "draw $n exit $? $(( $(date +%s) - s )) s $(wc -c < $R/P$n.json) B $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/log.txt; done
echo "differ after $(git status --short | wc -l)" >> $R/log.txt; echo done >> $R/log.txt
