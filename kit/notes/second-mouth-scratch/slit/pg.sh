#!/bin/bash
# SCRATCH pg.sh <log> [ENV=..]: the new page row in the browser project on 5cc520506 with the three changed files laid; then tsc
L=$1; shift; export ENVV="$*"; bash /tmp/don/oneb.sh 5cc5205068ec1dcc4baabf49e4579f2c429a1151 $L tests/world.donnie.mouthpage
