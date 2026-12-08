#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; O=/tmp/mouth-proof/sal25probe/x3; mkdir -p $O
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views front,seat --serve /tmp/sal/probe/probe3.rough.laugh.glb --as laughprobeNoCigar --out $O > $O/log1.txt 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views front,seat --serve /tmp/sal/probe/ctl3.rough.laugh.glb --as laughctlNoCigar --out $O > $O/log2.txt 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views front,seat --serve /tmp/sal/probe/probe2.rough.laugh.glb --as laughprobe2 --out $O > $O/log3.txt 2>&1
echo d > /tmp/mi/p3.done
