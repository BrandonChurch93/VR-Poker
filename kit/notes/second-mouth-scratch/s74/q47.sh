#!/bin/bash
# SCRATCH q47.sh (B3495 (5)): the film head f1 (rootsByTier.film.across.ends given the rough row's values, nothing else; film 3e02684ccfe3) on the page's 12 film rows at headShare 0.8, as a print of which input keeps the ends tall. One thing changed against b48f5f03.
C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s74/q47.done; exec > /tmp/s74/q47.out 2>&1
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/f1.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_f1F08.log tests/world.donnie.mouthpage -t film
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s74/q47.done
