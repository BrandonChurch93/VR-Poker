#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# job.sh <tier> <views> <outdir> [head file] : the game's stills, D2.10 laugh at ticks 18 and 70
t=$1; v=$2; o=$3; h=$4; cd /tmp/wt20; mkdir -p $o
node pipeline/mouth/proof.mjs --man Sal --line D2.10 --tiers $t --views $v --faces laugh --ticks 18,70 ${h:+--head $h} --out $o > $o/log.$t.$(echo $v | tr , _).txt 2>&1 || echo "FAILED $t $v $o"
