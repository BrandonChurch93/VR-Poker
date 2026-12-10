# WORDS_shadow.md: the words before the one read of B5852 (3)

Written before any tool of this step, Dec 10. One read: do the band's backs in the film lights' shadow pictures change a lit still. No build, no
file of any form, no head file and no material changed, nothing refitted. File read: VT102f (20dd89b6), the carried film file, in shared memory; not
placed, not named.

## Why the question stands (Report 346, by files)
The page draws the head one-sided to the eye. three's shadow pass draws the BACK of a one-sided material (WebGLShadowMap.js:51, :477; the page's
map is PCFShadowMap), and on film the head casts. The band's 37 triangles 43120..43156 stand 0.00 to 6.49 mm before the skin under the lower lip at
the laugh. So a light may see the band's backs where the eye does not, and they may shade the skin behind them. Whether they do: UNKNOWN.

## The read
- The same film frame four times, one draw at a time, on scratch alone: the scratch clone /dev/shm/c79 at tree b581e6db (the tree VT102f's stills
  were drawn on), the page's lit still by proofb29.mjs as in b5288/tongue/drawlit94c.sh: `--man Vince --tiers film --views cam --w 1280 --h 720
  --preset hand.before-draw --faces laugh --line C6.21 --head <VT102f>`, the camera's upright angle 70 (the seat's frame), aim (-0.859, 1.23, 0).
- From the code's seat eye C (0, 1.20, 0.90): once as it stands, once with the switch on. By B5815 (5) the same pair from my draws' eye
  E0 (0, 1.25, 0.898). The lead's word is "drawn twice"; the second pair is that rule's, and I say so in the mail.
- Read: the px that differ between the two stills of a pair (any channel), the greatest step of 255, where they lie, and whether the still
  with the band out is lighter or darker there.

## The one switch, taken back after
In the scratch clone alone, one place of `src/scenes/vince/built/load.ts`, in the loader's walk over the man's shapes: when the page's address
carries `noshadow=1`, the shape named `head` (if its index holds 43,171 triangles) gets a second index in which the 37 triangles 43120..43156 are
flattened to one point each; `onBeforeShadow` lays that index, `onAfterShadow` lays the whole one back. So the band is out of every light's shadow
picture and is drawn to the eye as it stands. The word `noshadow=1` is only the carrier (proofb29.mjs's flag `--noshadow` sends it); `src/capture/api.ts`
is NOT changed and the shadow maps stay on. Without the word the added lines do nothing.
For the tool's own check, one line is added to my copy of proofb29.mjs in the scratch clone: after the still it prints `bandOut:` and what the
switch counted (null when off). Both are taken back at the end, whatever happens: `git checkout` of load.ts, proofb29.mjs laid back from its copy,
the clone back at d3a519d4. Nothing of it is committed to any branch of the game; the switch's text is in `chain_sh.sh`, pushed before the run.
"No file kept" I read as: no file of the switch or of any form is kept. The four stills stay in /dev/shm/mi/b5852 until the lead's word, for the
count to be read again; I say so and remove them on his word.

## What this read cannot say
One frame, one pose (the laugh's peak), one preset, two eyes, the seat's angle alone, the carried file alone. Nothing on file B or the make,
nothing on rough (the rough head casts nothing), nothing on any other light or hour.

## What I expect, STATED, UNKNOWN until the read
Over 0 px: with the band out, the skin under the lower lip a little lighter. If it reads 0 px, this expectation is wrong and I say so.
