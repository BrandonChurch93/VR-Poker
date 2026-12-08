#!/bin/bash
# SCRATCH pr.sh <log>: the page rows' own prints, cut short
rg -n "Tests " $1 | cut -c1-90; rg "^\[mouthpage\]" $1 | cut -c1-${2:-520}
