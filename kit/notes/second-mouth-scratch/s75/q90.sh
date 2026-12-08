#!/bin/bash
# q90 (B3880 (5)): after q89: skinalone.mjs mended (only the world's scene hidden), rough, samples as shipped and off, on f6533e3f in /tmp/wtJ.
C=f6533e3ff55e22b22302cf2da79bc12e9a1dbd23; rm -f /tmp/s75/q90.done; : > /tmp/s75/q90.prog
until [ -s /tmp/s75/q89.done ]; do sleep 3; done
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q90.done; exit 1; }
cd /tmp/wtJ; git checkout -q --detach $C; cp /tmp/far/skinalone.mjs pipeline/mouth/skinalone.mjs; rm -rf /tmp/far/my/skin_on /tmp/far/my/skin_off
xvfb-run -a node pipeline/mouth/skinalone.mjs --tier rough --head /tmp/far/landed.rough.nopiece.glb --out /tmp/far/my/skin_on > /tmp/far/skin_on.log 2>&1; echo "on exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q90.prog
xvfb-run -a node pipeline/mouth/skinalone.mjs --tier rough --head /tmp/far/landed.rough.nopiece.glb --samples0 --out /tmp/far/my/skin_off > /tmp/far/skin_off.log 2>&1; echo "off exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q90.prog
rm -f pipeline/mouth/skinalone.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth 2>/dev/null
echo "Q90 DONE stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q90.done
