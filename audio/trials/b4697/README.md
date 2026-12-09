# D2.r04, then F1.17's take (the lead's B4697 (3), Dec 8, 2026)

Not shipped and not in the game as a file of its own. One wav for Brandon; nothing in it is played by any code. Made with no call.

- `D2.r04.then.F1.17.wav`: 2.110 s, 48 kHz, one channel, 16 bit, 202,638 bytes; sha256 `4d96ccd23b8086ab74e6a8dbc1c6a392e6b332035eb49579d50e5b53226849a0`. No level, speed or pitch moved: MEASURED, the samples of each piece inside the file are byte for byte those of its own file, and the half second between them is digital silence.
  - 0.000 to 0.740 s: the cue D2.r04's cut, `audio/voice/cuts/D2.r04.wav` (Vince's voice, `eleven_v4`; sent as `[one breath out through the nose] ...` in the scene `pride`, 27.42 to 28.16 s of `audio/voice/source/pride.take1.wav`). It is in the game's list and stands in for F1.17 in Vince's pool again. MEASURED: 1 of 141 sounding frames has a pitch found (1 in 100); 1 burst, 0.03 to 0.60 s; -29.4 LUFS, loudest sample -11.4 dB, gain 0 dB.
  - 0.740 to 1.240 s: silence.
  - 1.240 to 2.110 s: F1.17's cut, `audio/voice/cuts/F1.17.wav`, of the take `F1.17.take1.fourth` (sent as `[faint] Hmm.`, Vince's voice, `eleven_v4`, no setting; bought Dec 8, 2026, 8:17:42 PM MT, 5 credits), 0.870 s. MEASURED: 54 of 149 sounding frames have a pitch found (36 in 100, median 90 Hz); 1 burst of 0.27 s; -25.4 LUFS, loudest sample -12.0 dB. The script asks "one breath out through the nose" for this row: NOT MET by name (the lead's B4697 (3)); the take is out of the game's list on his word (`pipeline/sound/rest/out-on-the-leads-word.json`) and its files stay in the tree.
- The measure: `pitchedShare` of `pipeline/sound/lib/noword.mjs`, on the pitch tool's own frames (`pipeline/sound/lib/pitch.mjs`: 40 ms every 5 ms; a frame sounds within 40 dB of the cut's peak; a pitch is found where the autocorrelation peak is 0.5 or more between 55 and 400 Hz). The bar for a row the script calls a breath is 5 in 100.
- Made again by: `ffmpeg -i audio/voice/cuts/D2.r04.wav -f lavfi -t 0.5 -i anullsrc=r=48000:cl=mono -i audio/voice/cuts/F1.17.wav -filter_complex "[0:a][1:a][2:a]concat=n=3:v=0:a=1[o]" -map "[o]" -c:a pcm_s16le -ar 48000 -ac 1 D2.r04.then.F1.17.wav`.

How either sounds: UNKNOWN; nobody in the build has heard them. Neither is called a laugh or a breath by ear until Brandon has heard it (B582). On a headset: UNKNOWN.
