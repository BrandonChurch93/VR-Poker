#!/bin/bash
for n in n1 n2 n3; do ( for t in rough film; do bash /tmp/don/build3.sh $n $t /tmp/don/t16/$n.fit.json; done ) > /tmp/don/b3.$n.out 2>&1 & done; wait; echo BUILT > /tmp/don/b3.done
