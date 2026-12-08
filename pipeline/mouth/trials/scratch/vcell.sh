#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vcell.sh <tier> <head file> <outdir> : Vince, laugh C6.21, seat 3x, ticks 80 and 92
cd /tmp/wt20; mkdir -p $3
node pipeline/mouth/proof.mjs --man Vince --line C6.21 --tiers $1 --views seat --faces laugh --ticks 80,92 --head $2 --out $3 > $3/log.$1.txt 2>&1 || echo "FAILED $1 $3"
