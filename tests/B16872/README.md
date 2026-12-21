# Sal's private voiced attack (B16872)

Start at 49c757dc with the original F1.07 standalone private stage under
`out/work/B16866-stage-F1.07`. No credentials, builds, encoders, rendering,
public installs, audio writes or other jobs are needed. From the repository
root, Node 20.20.2:

```sh
node tests/B16872/cut.mjs out/work/B16866-stage-F1.07; a=$?
node tests/B16872/controls.mjs; b=$?
echo cut=$a controls=$b
test "$a" = 0 && test "$b" = 0
```

`observed.txt` is the raw stdout of the recipe. The private stage is not
included. The synthetic controls run without it. The integration test
regenerates the original alias in memory with makeRow and verifies its
exact SHA-256 against the pre-change alias before applying the same
transducer used by the private stage. It hashes the cut, both encoded files
and timing sides before and after and compares the entire alias except jaw,
then every jaw sample starting with the first authored movement.

The wordless pulse detector in pipeline/faces/lib/perform.mjs merges peaks
less than seven frames apart. The stronger peak at 16 suppresses 10.
The fixed rise then leaves no visible jaw before tick 12. The reference
cut has no closure mark at that point. This is not an audio clock offset.

On this alias only, a 40 ms trailing PCM window must be energetic in all
four quarters. Opening requires pitch and either -30 dBFS RMS or two
successive pitched windows at -36 dBFS or above. Once open, support lasts
at most 60 ms without fresh qualifying pitch and never survives a quarter
below -40 dBFS or a closure. A closure also discards prior pitch history.
The 60 ms allowance covers the three consecutive missing pitch readings
here without making arbitrary noise a permanent vowel. The 0.04 weight
cap keeps support at the soft edge of the existing accent. No future
samples, whole-cut gain estimate, or scripted attack times enter this
addition. The original accent generator itself is unchanged.

At 60 Hz the resulting jaw first opens at 8 instead of 14. Phase zero's
15 Hz picks now show the onset at step two (frame 10), and every phase
has a nonzero pick before 12. This is a bake test, not a live gameplay,
hearing, device, visual-quality or release decision.
