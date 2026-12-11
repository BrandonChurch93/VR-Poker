#!/bin/bash
# chain2.sh: after the chain's end, the seed 15 ante probe on the before and the after; nothing beside.
until [ -e /tmp/b6484/chain.done ] || [ -e /tmp/b6484/chain.DIRTY ]; do sleep 5; done
[ -e /tmp/b6484/chain.done ] || exit 1
cd /home/user/wt || exit 1
for H in 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 fe5aba7bfb35c168a4a0bf6d336a1036f55a5bb9; do [ "$(git status --short | wc -l)" = 0 ] || exit 1; git checkout -q --detach $H || exit 1; /tmp/b6484/ante.sh; done
git checkout -q scratch/stamp0743; touch /tmp/b6484/chain2.done
