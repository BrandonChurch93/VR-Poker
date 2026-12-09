#!/bin/bash
# vt90fit.sh: B5136 (3): the guard (the patched tool with VT82's recipe gives the refit's film byte for byte), then VT90 fitted over pair n, rough and film.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt90fit.done
echo "before fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB; tool blob $(git hash-object /tmp/vtool/pipeline/mouth/fit_mouth.py)"
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT82g /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT82.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b film
if cmp -s /tmp/vinB/VT82g/vince-head.film.glb /tmp/vinB/VT82n/vince-head.film.glb; then echo "GUARD: the patched tool without the knob gives the refit's film byte for byte"; else echo "GUARD FAILED: the patched tool's film differs from the refit's"; echo failed > /tmp/vinB/vt90fit.done; exit 1; fi
rm -rf /tmp/vinB/VT82g
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT90 /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT90.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough film
for t in rough film; do echo "$t: VT90 $(sha256sum /tmp/vinB/VT90/vince-head.$t.glb | cut -c1-16) the refit $(sha256sum /tmp/vinB/VT82n/vince-head.$t.glb | cut -c1-16)"; done
echo "after fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt90fit.done
