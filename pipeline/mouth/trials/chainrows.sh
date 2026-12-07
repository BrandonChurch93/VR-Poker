#!/bin/bash
# chainrows.sh: the rows on the reconciled pair of 402ebbc50, one job after another: rough first (P12 with the shade, P12, P10), then film.
for t in rough film; do for n in P12H P12 P10; do /tmp/mi/slot.sh /tmp/mi/j34rows.sh $n $t > /tmp/mi/j34rows.$n.$t.log 2>&1; done; done
echo d > /tmp/mi/chainrows.done
