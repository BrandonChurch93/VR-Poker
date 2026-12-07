#!/bin/bash
# chaing231.sh: bar 7 for Sal on the pair of 231c197cb in that commit's tree: the control (the tree's own pair), then the landed recipe's fit (P12T3H).
/tmp/mi/slot.sh /tmp/mi/gate231.sh control - -
/tmp/mi/slot.sh /tmp/mi/gate231.sh P12T3H /tmp/sal231f/P12T3H/sal-head.film.glb /tmp/sal231f/P12T3H/sal-head.rough.glb
echo d > /tmp/mi/chaing231.done
