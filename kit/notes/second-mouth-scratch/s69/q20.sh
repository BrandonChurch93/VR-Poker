#!/bin/bash
# SCRATCH q20: the pair built on the head's 533dd94a by b932b68c's pipeline/mouth (/tmp/mb) and by 0ddba990's (/tmp/mc)
rm -f /tmp/s69/q20.done
cd /home/user/workspace/vr-poker
for pr in "mb b932b68c4cbb736c62e4eb6b98cc6ed4ce33bf18" "mc 0ddba990310509d2f92a19dfe76ac361edc92d29"; do set -- $pr
  rm -rf /tmp/$1 && mkdir -p /tmp/$1/public/assets/men && git archive $2 pipeline/mouth | tar -x -C /tmp/$1
  GIT_DIR=$(git rev-parse --absolute-git-dir) /tmp/$1/pipeline/mouth/build.sh donnie 533dd94a12e409a3e3535385b598734355a56900 > /tmp/s69/q20.$1.log 2>&1; echo "$1 exit $?"
  sha256sum /tmp/$1/public/assets/men/*.glb; ls -l /tmp/$1/public/assets/men | awk '{print $5,$9}'
done > /tmp/s69/q20.out 2>&1
echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q20.done
