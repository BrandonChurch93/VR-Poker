#!/bin/bash
# onefit.sh: B4829 (1): the ONE fit of Sal over the head's mended pair 3fe18e02b, both tiers, by the fit branch's build.sh with turnEdges on film
cd /tmp/wtsr1; rm -f /tmp/salB/onefit.done
bash pipeline/mouth/build.sh sal 3fe18e02b805c511ad6d35b2af43ce0afccdede9; echo "build rc $? $(date +%T)"
echo done > /tmp/salB/onefit.done
