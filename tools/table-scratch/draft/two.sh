#!/usr/bin/env bash
cd /home/user/workspace/VR-Poker
one(){ FANSTEPS_DUMP=1 S=$1 T=$2 timeout 500 npx vitest run tests/zz.probe.fansteps.test.ts -t "the whole night of seed" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > /tmp/felt/g/$3_$2_$1.raw; }
one 2 rough $1 & one 9 rough $1 & wait
touch /tmp/felt/g/$1.done
