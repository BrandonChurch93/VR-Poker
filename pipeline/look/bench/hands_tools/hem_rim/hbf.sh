#!/bin/bash
# hbf.sh: read (b) on the film page (parts.mjs), frame 833
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/hbf.done; rm -rf $H/obf
node $H/parts.mjs film $H/obf $H/cf/shade0 $H/cf/plain0 > $H/obf.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/obf.log; touch $H/hbf.done
