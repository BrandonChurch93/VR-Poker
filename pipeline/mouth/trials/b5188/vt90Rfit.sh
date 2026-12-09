#!/bin/bash
# vt90Rfit.sh: B5188 (3): the ONE fit with the closing off (vince.VT90R.json = vince.VT90L.json + film.closeRestLips false) over Vince's new film head
# (agent/head-vince 7a0b7d32, blob ce2108cb, in /tmp/vinB/inr) and pair n's rough (b8de1b3f). The tool is the one VT90L was fitted with; its blob is printed.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt90Rfit.done
echo "before fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB; tool blob $(git hash-object /tmp/vtool/pipeline/mouth/fit_mouth.py)"
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT90R /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT90R.json /tmp/vinB/inr 7a0b7d3219e0fbe9914431d452c6b4406907e955 rough film
for t in rough film; do echo "$t: VT90R $(sha256sum /tmp/vinB/VT90R/vince-head.$t.glb | cut -c1-16) VT90L $(sha256sum /tmp/vinB/VT90L/vince-head.$t.glb | cut -c1-16)"; done
echo "after fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt90Rfit.done
