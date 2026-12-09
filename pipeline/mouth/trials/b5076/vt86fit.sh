#!/bin/bash
# vt86fit.sh: B5076 (d): VT86 (vince.VT86.json: VT82's recipe with teethLight 0.47 and lowerRowLight 1.86 on film, 0.44 and 2.25 on rough) fitted over
# pair n (5c7a3ad2, /tmp/vinB/inn), rough and film. Draws nothing. Scratch only.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt86fit.done
echo "before fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB"
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT86 /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT86.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough film
echo "after fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt86fit.done
