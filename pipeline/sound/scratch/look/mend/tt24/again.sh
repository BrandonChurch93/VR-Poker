#!/bin/sh
D=/tmp/look/mend/tt24
until [ -f $D/chain.exit ]; do sleep 5; done
rm -f $D/stop
ROWS=rows2.txt sh $D/chain.sh > $D/chain2.out 2>&1
