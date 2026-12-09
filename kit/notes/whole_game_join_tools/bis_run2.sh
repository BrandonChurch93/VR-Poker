#!/bin/sh
rm -f /tmp/three_bis.done
echo 151b11637792eb41ad386fec65c66255140a4d83 > /tmp/TL.sha; rm -f /tmp/t_recordL.done
sh /tmp/rec_L.sh
cp /tmp/t_recordL.done /tmp/t_recordL_151b1163.done
echo a8ca7184af0804c458646462113379e1cef6a21f > /tmp/T3.sha
sh /tmp/three_bis.sh
cp /tmp/three_bis.log /tmp/three_bis_a8ca7184.log; cat /tmp/three_bis.done >> /tmp/three_bis_a8ca7184.log
echo done > /tmp/bis_run2.done
