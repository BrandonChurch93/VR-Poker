#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# bits.sh <painted baked glb> <out dir> <man views> <tag> : ten stills a view, each with the piece's triangles of one bit taken out
cd /tmp/wt20; src=$1; O=$2; V=$3; tag=$4; mkdir -p $O
python3 /tmp/mi/dropbits.py $src $O/tris.npy -1 > $O/tris.note
for k in 0 1 2 3 4 5 6 7 8 9 10; do
  python3 /tmp/mi/dropbits.py $src $O/bit.glb $k > /dev/null && node pipeline/mouth/proof.mjs --man Sal --tiers rough --views $V --serve $O/bit.glb --as bit$k --out $O > $O/log.$k.txt 2>&1 || echo "FAILED $k"
done
echo d > /tmp/mi/bits.$tag.done
