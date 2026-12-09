#!/bin/bash
# vt83.sh: B4932 (c): ONE film trial over the refit (pair n): VT82's recipe + film.lowerRowLight 1.2 (vince.VT83.json). First the guard: the patched tool with
# VT82's recipe must give VT82n's film byte for byte. Then the fit (rough too, to show it byte for byte VT82n's), then the laugh on film at 13.3 and 26.3.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt83.done
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT82g /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT82.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b film
if cmp -s /tmp/vinB/VT82g/vince-head.film.glb /tmp/vinB/VT82n/vince-head.film.glb; then echo "GUARD: the patched tool without the knob gives VT82n's film byte for byte"; else echo "GUARD FAILED: the patched tool's film differs from VT82n's"; echo done > /tmp/vinB/vt83.done; exit 1; fi
rm -rf /tmp/vinB/VT82g
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT83 /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT83.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough film
cmp -s /tmp/vinB/VT83/vince-head.rough.glb /tmp/vinB/VT82n/vince-head.rough.glb && echo "ROUGH: byte for byte VT82n's" || echo "ROUGH DIFFERS from VT82n's"
echo "MB before the draw $(df -m / | tail -1 | awk '{print $4}')"
[ $(df -m / | tail -1 | awk '{print $4}') -ge 700 ] || { echo "NO DRAW: under 700 MB"; echo done > /tmp/vinB/vt83.done; exit 1; }
bash pipeline/mouth/trials/b4213/vparts.sh vt83 /tmp/vinB/VT83/vince-head.film.glb film seat6,seat
echo done > /tmp/vinB/vt83.done
