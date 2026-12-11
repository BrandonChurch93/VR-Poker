#!/bin/bash
# chain.sh: B6484 (3), every read on the before (0743e0b4) and the after (fe5aba7b), one run at a time.
cd /home/user/wt || exit 1
A=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; B=fe5aba7bfb35c168a4a0bf6d336a1036f55a5bb9
co() { [ "$(git status --short | wc -l)" = 0 ] || { touch /tmp/b6484/chain.DIRTY; exit 1; }; git checkout -q --detach $1 || exit 1; }
for H in $A $B; do co $H; /tmp/b6484/men.sh men "" ""; done; touch /tmp/b6484/step1.done
/tmp/hand/group.sh $A /dev/shm/b6484; touch /tmp/b6484/step2a.done
/tmp/hand/group.sh $B /dev/shm/b6484; touch /tmp/b6484/step2b.done
for H in $A $B; do co $H; /tmp/b6484/count.sh hand.whole "" hand.nolist; /tmp/b6484/count.sh hand.whole read hand.list; done; touch /tmp/b6484/step3a.done
for H in $A $B; do co $H; /tmp/b6484/count.sh night.first "" night.nolist; done; touch /tmp/b6484/step3b.done
for H in $A $B; do co $H; /tmp/b6484/count.sh night.first read night.list; done; touch /tmp/b6484/step3c.done
for H in $A $B; do co $H; /tmp/b6484/loose.sh $(git rev-parse --short=8 $H) 4 10 16; done; touch /tmp/b6484/step4.done
git checkout -q scratch/stamp0743; touch /tmp/b6484/chain.done
