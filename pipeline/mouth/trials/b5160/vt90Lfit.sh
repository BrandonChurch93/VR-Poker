#!/bin/bash
# vt90Lfit.sh: B5160 (1), (3): the one-tooth trial over the level trial's recipe (vince.VT90L.json), fitted over pair n, rough and film. The tool is the one
# VT90 was fitted with (its guard ran then: without the knob the refit's film came out byte for byte); its blob is printed.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt90Lfit.done
echo "before fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB; tool blob $(git hash-object /tmp/vtool/pipeline/mouth/fit_mouth.py)"
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT90L /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT90L.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough film
for t in rough film; do echo "$t: VT90L $(sha256sum /tmp/vinB/VT90L/vince-head.$t.glb | cut -c1-16) VT89 $(sha256sum /tmp/vinB/VT89/vince-head.$t.glb | cut -c1-16) VT90 $(sha256sum /tmp/vinB/VT90/vince-head.$t.glb | cut -c1-16)"; done
echo "after fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt90Lfit.done
