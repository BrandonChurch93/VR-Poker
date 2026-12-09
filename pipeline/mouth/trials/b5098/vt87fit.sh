#!/bin/bash
# vt87fit.sh: B5098: VT87 (vince.VT87.json: VT82's recipe with film.lowerBackSink.toZ -12 to -10) fitted over pair n (5c7a3ad2, /tmp/vinB/inn), rough and
# film. Draws nothing. Scratch only.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt87fit.done
echo "before fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB"
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT87 /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT87.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough film
for t in rough film; do echo "$t: VT87 $(sha256sum /tmp/vinB/VT87/vince-head.$t.glb | cut -c1-16) the refit $(sha256sum /tmp/vinB/VT82n/vince-head.$t.glb | cut -c1-16)"; done
echo "after fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt87fit.done
