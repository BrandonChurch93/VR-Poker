#!/bin/bash
# SCRATCH chain3.sh: after the pair's gate ends: the holds' rows with the tool's lines on fs1e's merge with the tip (lips3.sh), then the film page rows on fs1e (qpagejx.sh). One run at a time.
timeout 900 bash -c 'until [ -e /tmp/s75/gateP.done ]; do sleep 3; done' || exit 1
bash /tmp/s92/lips3.sh > /tmp/s92/lips3.run.out 2>&1
bash /tmp/s75/qpagejx.sh 0bf71b8cf2bc0a7416bb40093795457f7409fdd3 fs1et > /tmp/s75/qpagejx.fs1et.run.out 2>&1
echo "CHAIN $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s92/chain3.done
