#!/bin/bash
# a sparse scratch worktree of the second mouth's c95321fa (agent/mouth-inside) for his page row tests/world.donnie.mouthpage.test.ts
# (the scratch tree keeps its OWN checkout of references/approved: the page will not start without the 15 pictures; the
# first try without them: config/showcase.json failed its startup check (14). Nothing there is written or handed on.)
cd /home/user/workspace/VR-Poker || exit 1
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | tail -1 | awk '{print $4}') MB"
git fetch -q --depth 1 origin c95321faf83dfef56c5ce473e5ec2281f7d962b4; echo "fetch $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | tail -1 | awk '{print $4}') MB"
git worktree add -q --no-checkout --detach /tmp/w/mi c95321faf83dfef56c5ce473e5ec2281f7d962b4; echo "worktree $?"
cd /tmp/w/mi && git sparse-checkout set --no-cone '/*' '!/references/' '/references/approved/' '!/pipeline/look/**/*.png' '!/pipeline/look/**/*.jpg' '!/pipeline/look/**/*.mp4' '!/audio/**/*.wav' '!/audio/music/source/' && git checkout -q --detach c95321faf83dfef56c5ce473e5ec2281f7d962b4; echo "checkout $?"
cmp -s package-lock.json /home/user/workspace/VR-Poker/package-lock.json; echo "package-lock same as the main clone's: $? (0 is yes)"
echo "tip $(git rev-parse HEAD) differ $(git status --short | wc -l) skip-worktree $(git ls-files -t | grep -c '^S') du $(du -sm . | cut -f1) MB free $(df -m / | tail -1 | awk '{print $4}') MB end $(TZ=America/Boise date '+%-I:%M:%S %p')"
