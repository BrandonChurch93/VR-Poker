#!/bin/bash
# b4046chain.sh <tier>: B4046 (1), the stills of one tier for the sheet: the line's fitted pair (efd8ddfc: film blob 6d8f5bd2, rough 83ab2495; /tmp/salLine)
# against 5ad445c5e's pair (/tmp/wtfit/public/assets/men), take F1.03 f124, rest, smile, widest speech; views seat6 (13.3 degrees) and seat1 (the seat at 70).
t=$1
for k in line f360; do D=/tmp/salLine; [ $k = f360 ] && D=/tmp/wtfit/public/assets/men
  for s in take faces speech; do RU2SET=b4046 /tmp/mi/slot.sh /tmp/mi/b4046draw.sh $s $t $k $D; done
done
touch /tmp/mi/b4046.$t.done
