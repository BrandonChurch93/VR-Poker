# The wav for Brandon's ear (the lead's B3702 (3)); no call. Run in the repo's root.
# The take as bought, 0.5 s of digital silence, the cut as it ships (the opus file decoded by ffmpeg); no gain anywhere.
O=${1:-/dev/shm/held/rocket.launch.take-then-cut.wav}
ffmpeg -v error -y -i audio/sfx/source/rocket.launch.take1.third.wav -f lavfi -t 0.5 -i anullsrc=r=48000:cl=stereo -i public/audio/opus/sfx/rocket.launch.1.ogg -filter_complex "[0:a]aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=stereo[a];[1:a]aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=stereo[b];[2:a]aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=stereo,atrim=0:3[c];[a][b][c]concat=n=3:v=0:a=1[o]" -map "[o]" -c:a pcm_s16le "$O" && sha256sum "$O"
