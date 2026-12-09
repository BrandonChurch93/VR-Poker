# The seventh card job: its question, written before it runs

Written 2:58 AM MT, Dec 9, before the job is submitted (B4844 (1)). The page builder.

## What stands before it (MEASURED, the sixth job)

On the T4 (ANGLE over Vulkan, NVIDIA driver 620.70.06) one, two or three of the men's top lights' shadow maps
read 0 at every px: right after their clear, and after their last draw. Status complete, no error flag, and the
state, the attached textures and the shadow cameras' numbers at the first draw the same as under software
drawing in 54 of 54 records. A map made anew is empty again, or another one is. Cause UNKNOWN.

## The question

Does this drawer give back 0 from a depth picture that was cleared to far and drawn into, when NO file of the
game and no library is in the page?

The page (seven.html) makes depth pictures with plain WebGL2 calls, clears each to far (1.0), draws one
triangle into its lower left half at depth 0.5, and reads each back three ways: through its texture; as a
light's shadow is asked (compare on, linear, depth 0.75); and by a copy of its target into a depth picture of
the reader's own (the sixth job's second way, which read 0 in 162 of 162 copies on the card).

It varies:
1. the way of making: three.js 0.185's own (colour RGBA8 and depth 24-bit textures, immutable, compare on,
   linear); no colour picture; 16-bit; 32-bit float; 24-bit with stencil; compare off and nearest; not
   immutable; cleared by depth alone;
2. watched or not: read also between the clear and the draw, or only after the draw;
3. how many are alive at once: 1, 2, 3, 4, 6, 8, 12, 16, 32;
4. the order of a film frame: each picture made at its own first pass, sixteen passes each with no read
   between, all asked for in one draw to the canvas, then read; and again a frame later;
5. size: 256, 512, 1024, 2048, 4096;
6. load: 96 textures of 2048 px with their smaller copies sent with no wait, pictures made and drawn among
   them and after them, and again after they are let go;
7. the whole twice in a page load, on three page loads on the card and one under software drawing in the same
   job, with one more software load on my machine before the job, so every line has its pair.

## What each answer would mean (said before the job)

A. Some picture reads empty (0 at every px) on the card and none does under software: the drawer on this
   card (ANGLE's Vulkan side, or the driver under it) is NAMED as losing depth pictures, without the game.
   Which of 1 to 6 it goes with says where: one way of making and not another names the making (a format, the
   colour picture beside, compare mode, the kind of clear); a count names how many are alive; only under 6
   names load; only under 4 names the order of making in a frame; only when watched names the reader.
B. Every picture reads right on the card, but the copies read 0: the sixth job's second way of reading (the
   copy) is NAMED as not working on this drawer, and nothing more; the empty maps are not explained by it.
C. Every picture and every copy reads right on the card, as under software: the drawer is NOT named by this
   page. The cause then lies in how the game's own sequence meets the drawer (what it makes, sends and draws
   around the maps in its first still), and the next read has to take parts of the game's own first still
   away one at a time. Cause stays UNKNOWN.
D. A status that is not complete, or an error flag, on the card alone: the making of that kind is named
   by that status or flag.
E. The page fails to run on the card (no context, a lost context, a page error): no answer; said as such,
   not resubmitted.

In no case does this job name a mend, and nothing goes into the game's files from it (B4844 (3)).

## The job

One T4, cap 10 minutes, submitted once, app job-vrpoker-seven16. The image holds the browser and the launcher
of the six jobs before it (the row tree: tools/lib and its packages) so that the drawer is the same one; it
holds no built folder of the game, and the page it opens is seven.html alone.
