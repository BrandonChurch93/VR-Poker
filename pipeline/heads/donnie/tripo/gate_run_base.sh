#!/bin/bash
# B2529 (3): the 7 rows that fail in others' files, read on the joiner's 2e3f4fe7 alone (no merge of mine)
cd /tmp/w/j2; rm -f /tmp/land/base8.done
git checkout -q --detach 2e3f4fe7c4ede78ab40fc1f389256ea027124119 2> /tmp/land/base8.co.txt; echo "at $(git rev-parse HEAD) changes $(git status --short | wc -l)" >> /tmp/land/base8.done
s=$(date -u +%s); npx vitest run tests/ui.portraits tests/join.portraits tests/scene.men.holds tests/world.sal.bodymask 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > /tmp/land/base8.tests.txt; echo "tests exit ${PIPESTATUS[0]} $(( $(date -u +%s) - s )) s $(date -u +%T)" >> /tmp/land/base8.done
echo "base8 done $(date -u +%T)" >> /tmp/land/base8.done
cd /tmp/w/j2; git checkout -q --detach b08c7556269a71fe35269a1b6f5a9b17aedc7ee8; echo "back at $(git rev-parse HEAD) changes $(git status --short | wc -l)" >> /tmp/land/base8.done; echo "base8 all done" >> /tmp/land/base8.done
