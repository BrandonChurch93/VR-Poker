#!/bin/bash
# vt82n.sh: B4932 (b): VT82's recipe (vince.VT82.json, unchanged) fitted over the head's pair n (5c7a3ad2, /tmp/vinB/inn): the fit (rough, film), then the
# laugh (13.3, 26.3, from the seat) and the spoken frame (13.3, 26.3) on film, as vt82.sh drew them. One job at a time. Scratch only.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt82n.done
VTOOL=/tmp/vtool bash pipeline/mouth/trials/b4213/fitvin5.sh /tmp/vinB/VT82n /home/user/workspace/VR-Poker/pipeline/mouth/trials/vince.VT82.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough film
bash pipeline/mouth/trials/b4213/vparts.sh vt82n /tmp/vinB/VT82n/vince-head.film.glb film seat6,seat,seat1
bash pipeline/mouth/trials/b4482/vbake.sh vt82nb /tmp/vinB/VT82n/vince-head.film.glb film seat6,seat pipeline/mouth/trials/b4482/vince.C6.10.f14.json C610f14
echo done > /tmp/vinB/vt82n.done
