#!/bin/sh
while ! grep -q 'IN66 begins' /tmp/n20_chain.log; do sleep 5; done
while [ ! -f /tmp/bis_run2.done ]; do sleep 5; done
echo 151b11637792eb41ad386fec65c66255140a4d83 > /tmp/T3.sha; rm -f /tmp/three_bis.done
sh /tmp/three_bis.sh
cp /tmp/three_bis.log /tmp/three_bis_151b1163.log; cat /tmp/three_bis.done >> /tmp/three_bis_151b1163.log
echo done > /tmp/bis_run3.done
