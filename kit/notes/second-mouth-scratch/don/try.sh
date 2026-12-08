#!/bin/bash
# SCRATCH try.sh <name> [tier=rough] [files...]: the speech rows (and others named) on efb15ff21's tree with /tmp/hd/<name>.<tier>.glb laid in as Donnie's head.
N=$1; T=${2:-rough}; shift 2 2>/dev/null; F="${@:-tests/scene.donnie.mouth-speech.test.ts}"
rm -rf /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/$N.$T.glb /tmp/lay/public/assets/men/donnie-head.$T.glb
/tmp/don/one.sh ${COMMIT:-efb15ff21} /tmp/don/try_$N.log $F -t "$T"
rm -rf /tmp/lay
grep -aE "^tree|×|✓|Tests |^Donnie " /tmp/don/try_$N.log | sed -E 's/Beside it, the laugh.*behind the hollow/ | laugh: behind the hollow/' | cut -c1-${CUT:-330}; cat /tmp/don/try_$N.log.done
