#!/bin/sh
while [ ! -f /tmp/bis_run3.done ]; do sleep 5; done
echo b8802e5d0a104063ec30605b29b1f86af05ce748 > /tmp/T3.sha; rm -f /tmp/three_bis.done
sh /tmp/three_bis.sh
cp /tmp/three_bis.log /tmp/three_bis_b8802e5d.log; cat /tmp/three_bis.done >> /tmp/three_bis_b8802e5d.log
echo done > /tmp/bis_run4.done
