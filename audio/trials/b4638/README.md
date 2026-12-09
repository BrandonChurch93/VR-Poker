# F1.01: the take as bought, then its cut (the lead's B4638 (3), Dec 8, 2026)

Not shipped and not in the game. One wav for Brandon; nothing in it is played by any code. Made with no call.

- `F1.01.take-then-cut.wav`: 4.160 s, 48 kHz, one channel, 16 bit, 399,404 bytes; sha256 `283261b01f8a7229b02b49b1fa562e9af134dae288a5b470411151e067c9e829`. Half a second of digital silence at the head, between the two pieces and at the tail. No level, speed or pitch moved: MEASURED, the samples of each piece inside the file are byte for byte those of its own file.
  - 0.500 to 1.940 s: F1.01's take as bought, `audio/voice/source/F1.01.take1.sixth.wav` (sent `[deep] Hmhmhm.`, Sal's voice, `eleven_v4`, no setting; bought Dec 8, 2026, 10:12:41 PM MT, 6 credits), 1.440 s. MEASURED: peak -1.3 dB, -20.9 LUFS.
  - 2.440 to 3.660 s: F1.01's cut, `audio/voice/cuts/F1.01.wav`, 0.040 to 1.260 s of the take, 1.220 s. MEASURED by the wordless check: 1 burst of 0.80 s, no gap; named by no line. The file that ships is made from this cut (`public/audio/opus/voice/F1.01.ogg`, `public/audio/mp3/voice/F1.01.mp3`): -21.3 LUFS, loudest sample -1.3 dB, gain 0 dB; by the tool's own line it plays 2 dB under the other lines, held by its peak (Decision B50). No level was moved for it.
- Not in the file: the five takes before it, each named by the check and none kept as a cut (`[a short laugh through the nose] ...` twice on Dec 7; `[amused] Hmhmhm.`, `[wry] Hmhmhmhm.` and `[soft] Hmhmhm.` on Dec 8). They lie under `audio/voice/source/`.
- Made again by: `ffmpeg -f lavfi -t 0.5 -i anullsrc=r=48000:cl=mono -i audio/voice/source/F1.01.take1.sixth.wav -i audio/voice/cuts/F1.01.wav -filter_complex "[0:a]aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=mono,asplit=3[s1][s2][s3];[1:a]aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=mono[a];[2:a]aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=mono[c];[s1][a][s2][c][s3]concat=n=5:v=0:a=1[o]" -map "[o]" -c:a pcm_s16le -bitexact F1.01.take-then-cut.wav`.

How any of it sounds: UNKNOWN; nobody in the build has heard it. The row is not called a laugh until Brandon has heard it (B582). On a headset: UNKNOWN.
