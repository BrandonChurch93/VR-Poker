#!/bin/bash
cd /home/user/wt || exit 1
git checkout -q 43c4643c2f000fe4771dafc7e73fa1f6bd6ecbe4 && /tmp/keysa/run.sh cost.base probe
git checkout -q scratch/keysa && /tmp/keysa/run.sh cost.build probe
touch /tmp/keysa/done.probe2
