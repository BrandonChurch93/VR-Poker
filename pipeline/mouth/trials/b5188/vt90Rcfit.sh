#!/bin/bash
# vt90Rcfit.sh: B5188 (3), second and last fit (bar (a) read NOT MET on the fit with the closing off): VT90L's recipe as it stands (the closing on,
# vince.VT90L.json, no change) over Vince's new film head (agent/head-vince 7a0b7d32, blob ce2108cb, in /tmp/vinB/inr), film alone: the rough file of
# the first fit is VT90L's byte for byte and its recipe block is not touched.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt90Rcfit.done
echo "before fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB; tool blob $(git hash-object /tmp/vtool/pipeline/mouth/fit_mouth.py)"
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT90Rc /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT90L.json /tmp/vinB/inr 7a0b7d3219e0fbe9914431d452c6b4406907e955 film
echo "film: VT90Rc $(sha256sum /tmp/vinB/VT90Rc/vince-head.film.glb | cut -c1-16) VT90R $(sha256sum /tmp/vinB/VT90R/vince-head.film.glb | cut -c1-16) VT90L $(sha256sum /tmp/vinB/VT90L/vince-head.film.glb | cut -c1-16)"
echo "after fit: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt90Rcfit.done
