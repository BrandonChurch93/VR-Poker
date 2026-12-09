#!/bin/bash
# vt82.sh: B4829 (4): VT80's one change over the mended base VT81 (recipe vince.VT82.json): the fit (rough, film), then the laugh (13.3, 26.3, from the seat)
# and the spoken frame (13.3, 26.3) on film. One job at a time.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt82.done
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT82 /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT82.json /tmp/vinB/inx be506651259350e4ca0e30e92c4a67f47a39b41a rough film
bash pipeline/mouth/trials/b4213/vparts.sh vt82 /tmp/vinB/VT82/vince-head.film.glb film seat6,seat,seat1
bash pipeline/mouth/trials/b4482/vbake.sh vt82b /tmp/vinB/VT82/vince-head.film.glb film seat6,seat pipeline/mouth/trials/b4482/vince.C6.10.f14.json C610f14
echo done > /tmp/vinB/vt82.done
