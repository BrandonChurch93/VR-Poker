#!/bin/bash
# bash grab.sh <clip dir> <chunk name> <out dir> <first frame number> <count>
# scratch: copies a chunk's drawn PNGs while they exist (the clip deletes them once encoded). Reads only.
D=$1; C=$2; O=$3; F=$4; N=$5; mkdir -p "$O"
got=0
while [ $got -lt $N ]; do
  got=0
  for k in $(seq 0 $((N-1))); do
    dst="$O/f$(printf %06d $((F+k))).png"
    if [ -s "$dst" ]; then got=$((got+1)); continue; fi
    src="$D/$C/f$(printf %06d $k).png"
    if [ -s "$src" ]; then
      cp "$src" "$dst.part" 2>/dev/null || continue
      if [ "$(tail -c 8 "$dst.part" | xxd -p)" = "49454e44ae426082" ]; then mv "$dst.part" "$dst"; got=$((got+1)); else rm -f "$dst.part"; fi
    fi
  done
  # the chunk is encoded and its frames gone: stop
  if [ -f "$D/$C.mp4" ] && [ ! -d "$D/$C" ]; then break; fi
  sleep 0.15
done
(cd "$O" && sha256sum f*.png > frames.sha256 2>/dev/null)
echo "$(date -u +%T) $C: $got of $N frames kept in $O" >> "$O/grab.log"
