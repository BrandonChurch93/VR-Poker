# The eighth card job: its question, and what each answer would mean

Written before the job, Dec 9, 2026 (B4869 (1), (2)). ONE T4, capped at 10 minutes, submitted once. The game's folder
built from cc39f475, no change in src. Tools: eight.page.js (put into the page before its own scripts), eight.mjs.

## What is known (MEASURED in the jobs before)

- On the card the film seat still comes out two ways; in both, one or all three of the men's top shadow maps read 0 at
  every px (job 6). Under software none does.
- A page with no file of the game makes depth pictures every way tried and all read right on the card (job 7).
- In the game's page on the card the reader's own depth copies read 0 in 162 of 162 (job 6); in the plain page the same
  kind of copy reads right (job 7).

## The question

What is the condition under which a depth picture reads 0 on the card: the state of the game's own context, what the
whole page holds on the card, the card's memory being near full, or none of these (only the game's own maps)?

## What is read

Game loads (the film seat still's steps, 2720x1530). Three moments: (1) after ready, (2) right before the first still
(the take loaded), (3) after the first still. At each moment, on every load: the card's memory in use by the driver's
own count (nvidia-smi) and the page's own count of what it holds (textures, renderbuffers, buffers; ESTIMATED from
its calls, each context apart).

- Loads "last": nothing but those counts stands before the first still. At moment 3: the game's three top maps read
  (through the texture, as a shadow is asked, by a copy), the plain set of 24 depth pictures made in the game's own
  context (the drawer's state read first and put back after) and in a second context of the page's own.
- Loads "all": the maps and both plain sets at all three moments.
- Then, on every load, a second still and the maps once more.

An empty page (no file of the game): the plain set; then textures of 4096x4096 (64 MiB each, each cleared on the card)
until the card's memory in use is its whole less 200 MiB, the plain set after each step; then the textures let go and
the plain set once more.

## The answers, named before the job

- **A. The context's state.** At a moment where a top map of the game's reads empty: plain pictures read empty (or their
  copies read 0) in the game's own context and read right in the second context. Then, by B4869 (3): one print of which
  state, no mend.
- **B. What the page holds.** Plain pictures read empty in the game's context AND in the second context of the same
  page, while the empty page's read right far from full. Then: the print of the page's count at the three moments.
- **C. The card's memory near full.** In the empty page the plain pictures read right until the card is near full and
  empty (or the context is lost, or an error flag) there, and the game's page stands near full at the moment its maps
  read empty. Then: the rows stay NOT MET by name with that word, no further job.
- **D. Right everywhere.** Every plain picture reads right in both contexts at every moment and in the empty page up to
  near full, while a top map of the game's reads empty. Then the game's own maps alone are left: the first still's parts
  taken away one at a time, in the software drawer first; a ninth job only after a mail and the lead's word.
- **E. The reads changed what they read.** In the loads "all" no top map reads empty and the first still is neither of
  the card's two (9630ea549736, be3fa6b2cde2), while the loads "last" give one of the two. Then the reads before the
  first still are themselves a condition, said so, and what they did is listed; no mend.
- **F. No answer.** No top map of the game's reads empty in any load of this job, or a load fails, or a fault of the
  reader's own. Said as such.

More than one may hold (C can stand beside A or B). Whatever it reads: both reload rows and the card's two stills stay
NOT MET by name; no mend is drawn from a reading.

## Checked before the job, under software drawing on the builder's machine

The same tools on the same folder (at a smaller picture) and the empty page up to a small fill: written beside this file
as software/ when read.

MEASURED, 3:26 to 3:32 AM MT, software drawer (ANGLE, SwiftShader), the folder of cc39f475, picture 680x382:

- loads "all" (92.2 s): plain set 24 of 24 right, 0 empty, copies 13 of 13 same, in the game's context and in the second, at
  all three moments; the game's three top maps not made before the first still, after it no px at 0 in any (through the
  texture and by copy alike); first still and second still the same picture (f4e7ddf51b94).
- loads "last" (90.04 s): the same reads at moment 3; first and second still f4e7ddf51b94, the same as in loads "all"
  (under software the reads before the first still do not change it).
- the page's own count after the first still at this size: 147 textures 731.4 MB, 1 renderbuffer, 652 buffers 36.7 MB
  (ESTIMATED from the calls).
- empty page, filled to 256 MiB only (9.32 s): 24 of 24 right at every step and after letting go. The card's memory
  count is not there under software (no nvidia-smi).

Written 3:32:14 AM MT.
