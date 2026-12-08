#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vchain.sh <done flag> <tier> <head> <outdir> [<tier> <head> <outdir> ...] : stills one after another
f=$1; shift
while [ $# -ge 3 ]; do /tmp/mi/vcell.sh $1 $2 $3; shift 3; done
echo d > $f
