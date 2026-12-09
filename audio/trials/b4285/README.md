# F1.15: the first take's cut beside the second's (the lead's B4285 (2), Dec 8, 2026)

Not shipped and not in the game. Kept here, and not under `audio/voice/cuts/`, because the ship takes every wav there. Made Dec 8, 2026, 5:42 PM MT, at no call.

STATED by the lead (B4285): "The hum counter stands as written; no number of it moves after the prints", "F1.15 has no take that passed, no third call, F1.40 is not bought", "Only Brandon's ear can say what a hum of a few notes is", "neither take ships unless he says so".

- `F1.15.first.cut.wav`: the cut of the take `audio/voice/source/F1.15.take1.wav` (sent `[tuneless] Hmmhmmhmm.`, bought Dec 8, 2026, 4:54:15 PM MT, 9 credits), 0.030 to 1.690 s of the take, 1.660 s. sha256 `893e9790d21d3dad02133d93caa119fca3180d6ccd8cc8c65107be36baf31bf9`. MEASURED (`audio/records/talk.F1.15.md`): 1 burst of 1.41 s, no gap; the hum counter reads 2 notes, under 3 (117 Hz 0.11 to 0.28 s; 166 Hz 0.46 to 0.59 s); peak -8.8 dB. STATED by a tool (small.en on the whole take): "Hmm".
- `F1.15.second.cut.wav`: the cut of the take `audio/voice/source/F1.15.take1.remake.wav` (sent `[idle] Hmmhmmhmm.`, bought Dec 8, 2026, 5:22:01 PM MT, 7 credits), 0.050 to 1.520 s of the take, 1.470 s. sha256 `9711a0163044e6a2a74f578b312eca803e12cf4a22d61ae39e0298260fc8024a`. MEASURED: 1 burst of 0.82 s, no gap; the hum counter reads 0 notes; peak -3.4 dB. STATED by a tool (small.en on the whole take): "Hahaha".
- `F1.15.first-then-second.wav`: the one wav for Brandon. 4.630 s, 48 kHz, one channel, 16 bit; sha256 `a1b5e637872e1ee2429cc92866ea10a355c5bcd61f52e572dc65434b727a83b7`. 0.5 s of silence; the first take's cut; 0.5 s of silence; the second take's cut; 0.5 s of silence. No level moved: both cuts stand in it sample for sample.

Both cuts are made by the tool's own cutter (`pipeline/sound/sound.mjs`: ffmpeg, the cut's bounds as measured, a 5 ms fade at each end); the same command on F1.05's sixth take gives the shipped `audio/voice/cuts/F1.05.wav` byte for byte (sha256 `9552b509…53a188`). The counts with one number moved, asked by the lead and ruled on (the counter stands): `pipeline/sound/scratch/look/mend/b4243/F1.15.counts.txt`.

How either sounds: UNKNOWN; nobody in the build has heard them. Neither is called a hum that passed, and neither is called a laugh (B582).
