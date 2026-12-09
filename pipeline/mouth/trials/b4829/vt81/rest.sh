#!/bin/bash
# rest.sh: B4829 (4) bar 4: Vince at rest, film, 13.3 and 26.3 degrees, the carried base (VT78) and VT81. One draw at a time.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/rest.done
bash pipeline/mouth/trials/b4213/vparts.sh vt78r /tmp/vinB/VT78/vince-head.film.glb film seat6,seat rest
bash pipeline/mouth/trials/b4213/vparts.sh vt81r /tmp/vinB/VT81/vince-head.film.glb film seat6,seat rest
echo done > /tmp/vinB/rest.done
