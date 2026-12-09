#!/bin/bash
# fit79.sh: B5244 (4): the refit (vince.VT90R.json = VT90L's recipe, closing off) over Vince's head as the joiner's unread top d3a519d4 holds it
# (agent/head-vince b79ccfcb; film blob ce2108cb, rough b8de1b3f), the pair taken from a scratch clone of its own in /dev/shm. Scratch alone: nothing
# laid, nothing named. The tool is the one VT90L and VT90R were fitted with; its blob is printed. Root is not written to (TMPDIR in /dev/shm).
export TMPDIR=/dev/shm/mi/tmp; cd /home/user/workspace/VR-Poker; rm -f /dev/shm/mi/v79/fit79.done
echo "before fit: root $(df -m / | tail -1 | awk '{print $4}') MB, shm $(df -m /dev/shm | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB; tool blob $(git hash-object /tmp/vtool/pipeline/mouth/fit_mouth.py); $(date +%T)"
echo "in: film $(sha256sum /dev/shm/mi/v79/in/vince-head.film.glb | cut -c1-16) blob $(git hash-object /dev/shm/mi/v79/in/vince-head.film.glb | cut -c1-8); rough $(sha256sum /dev/shm/mi/v79/in/vince-head.rough.glb | cut -c1-16) blob $(git hash-object /dev/shm/mi/v79/in/vince-head.rough.glb | cut -c1-8)"
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /dev/shm/mi/v79/VT90R79 /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT90R.json /dev/shm/mi/v79/in b79ccfcb006b6505fe7cca9a1fe6f83841ac6d41 rough film
for t in rough film; do echo "$t: over b79ccfcb $(sha256sum /dev/shm/mi/v79/VT90R79/vince-head.$t.glb | cut -c1-16) VT90R $(sha256sum /tmp/vinB/VT90R/vince-head.$t.glb | cut -c1-16) VT90L $(sha256sum /tmp/vinB/VT90L/vince-head.$t.glb | cut -c1-16); same bytes as VT90R: $(cmp -s /dev/shm/mi/v79/VT90R79/vince-head.$t.glb /tmp/vinB/VT90R/vince-head.$t.glb && echo yes || echo no)"; done
echo "after fit: root $(df -m / | tail -1 | awk '{print $4}') MB, shm $(df -m /dev/shm | tail -1 | awk '{print $4}') MB; $(date +%T)"; echo done > /dev/shm/mi/v79/fit79.done
