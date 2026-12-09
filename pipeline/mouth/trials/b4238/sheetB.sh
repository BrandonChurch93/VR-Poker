#!/bin/bash
for l in "a80 /tmp/fitS1/A80" "bB /tmp/fitS1/B/out"; do set -- $l
  for t in rough film; do /tmp/mi/slot.sh /tmp/mi/partsdraw.sh take $t $1 $2 seat6,seat mend; done
done
touch /tmp/mi/sheetB.done
