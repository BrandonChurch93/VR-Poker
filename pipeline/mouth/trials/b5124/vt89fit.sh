#!/bin/bash
# vt89fit.sh: B5124 (3): VT89 (vince.VT89.json: VT82's recipe with lowerRowLight 1.2 on film, 1.5 on rough) fitted over pair n (5c7a3ad2, /tmp/vinB/inn),
# rough and film. Draws nothing. Scratch only. Then the check against VT83's film.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt89fit.done
echo "before fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB; tool blob $(git hash-object /tmp/vtool/pipeline/mouth/fit_mouth.py)"
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT89 /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT89.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough film
cmp -s /tmp/vinB/VT89/vince-head.film.glb /tmp/vinB/VT83/vince-head.film.glb && echo "CHECK: the film file is VT83's byte for byte" || echo "CHECK: the film file DIFFERS from VT83's"
echo "after fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt89fit.done
