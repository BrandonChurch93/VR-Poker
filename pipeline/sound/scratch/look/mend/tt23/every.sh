#!/bin/sh
# every frame of a clip on sheets of 36 (6x6), the frame's number in a strip under each tile. usage: every.sh clip.mp4 firstFrame outPrefix
ffmpeg -v error -y -i "$1" -vf "scale=426:240,pad=426:270:0:0:black,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf:text='frame %{eif\:n+$2\:d}':x=6:y=246:fontsize=18:fontcolor=white,tile=6x6" -q:v 3 "$3-%02d.jpg"
