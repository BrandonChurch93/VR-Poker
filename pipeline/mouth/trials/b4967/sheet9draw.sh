#!/bin/bash
# sheet9draw.sh: B4967 (5). The stills of the mouth the joiner's tree holds over pair n (the head's pair n as laid: film blob 72111dd2, /tmp/vinB/inn), drawn as
# vt82n.sh drew the refit's: the laugh (13.3, 26.3, from the seat) and the spoken frame C6.10 f14 (13.3, 26.3), film. No fit. One job at a time. Scratch only.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/sheet9draw.done
echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') $(date +%T); file blob $(git hash-object /tmp/vinB/inn/vince-head.film.glb | cut -c1-8)"
echo "MB before the draw $(df -m / | tail -1 | awk '{print $4}')"
[ $(df -m / | tail -1 | awk '{print $4}') -ge 700 ] || { echo "NO DRAW: under 700 MB"; echo done > /tmp/vinB/sheet9draw.done; exit 1; }
bash pipeline/mouth/trials/b4213/vparts.sh pairn /tmp/vinB/inn/vince-head.film.glb film seat6,seat,seat1
bash pipeline/mouth/trials/b4482/vbake.sh pairnb /tmp/vinB/inn/vince-head.film.glb film seat6,seat pipeline/mouth/trials/b4482/vince.C6.10.f14.json C610f14
echo "MB after the draws $(df -m / | tail -1 | awk '{print $4}'); $(ls /tmp/mouth-proof/vparts/pairn /tmp/mouth-proof/vparts/pairnb | tr '\n' ' ')"
echo done > /tmp/vinB/sheet9draw.done
