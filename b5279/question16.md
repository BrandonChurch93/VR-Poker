# The sixteenth card job (B5279 (4c), B5289): the bars, written before its ONE submit

Written 1:19:00 PM MT, Dec 9, 2026, by the page. Every line MEASURED unless marked. Nothing here is drawn on a card yet.

## What is asked
The recorder's own run, tools/clip.mjs as it stands in the tree of 4e2fcf66 (the joiner's lay of the mend over f5032321; the same
tree as my bcc9dd55, tree 1e1cb6f4f0), with its chunks and its ffmpeg, on ONE T4 through gl-egl, limit 900 s:
preset hand.before-draw, seed 1987, view room.v1, tier film, 2720x1530, 4 s = frames 0 to 119 (8 chunks of 15), which hold 33 to 62.

## Three things that are not as the order had them
1. The card builds nothing. The recorder's build tells the page which of the files the config names are on disk; in a tree without
   references/ the page stops at its startup check ("config/showcase.json failed its startup check (14)", the approved pictures
   "missing"). The approved pictures go to no card. So the clip was BEGUN here, in the full checkout (wt-e9c at bcc9dd55, git status
   0 lines), by the recorder itself: its build (site sha256 6d3308ff6e67, 3,900 files, 238,285,831 bytes, commit bcc9dd55c), its take
   (8e514b7abedd), its plan (120 frames, 8 chunks), on software, stopped by SIGTERM 12 s in, before frame 0 was drawn (state: pid
   none, failed "frame 0 is not drawn and no file is written for it"). The card CARRIES IT ON by the recorder's own rule. Tried small
   here (480x270, 6 frames, software): "carrying on, 0 of 3 chunks are done; the site is the one built at commit bcc9dd55c".
2. The gl-egl wrapper (chrome-card2.sh, named by VRPOKER_BROWSER) and the preload (beside.cjs, reads only) are files of the JOB,
   not of the tree. The tree's own browser flags are software; the wrapper takes the two software flags out and puts
   --use-angle=gl-egl --enable-gpu in. The recorder's code is not changed by a line.
3. The fifteenth's stills are of ANOTHER TREE (cc39f475 with the mend); the line's tip has drawing changes since (26 files of src and
   public between 35f96926 and bcc9dd55: men, room, table, shop, lights, materials). Frame 33 at 480x270 on software, the fifteenth's
   tool on both folders: 3b967a1f71ad on this start's site, 2de71e278ca2 on the fifteenth's tree; 9,482 of 129,600 px apart at all,
   5,863 over 8 (4.5%), 3,348 over 32 (2.6%), none over 64, most 63, 5,587 of the over-8 in the left third
   (pre33.mask.tip-fifteenthtree.480x270.png). So "the same as the fifteenth's stills" is not a bar the codec alone can meet or miss.

## Bars
- E  each run exit 0, no "failed" in its state, 0 stills thrown, the file is there. (The mend throws on a lost context or a draw of
     no calls; it reads no top map.)
- G  (on the job, B5289 (c)) the preload reads the three top maps after EVERY frame the recorder takes, reads only: count of empty
     reads, bar 0, beside the count of frames read and of maps read; context lost on none.
- N  the record's renderer names the NVIDIA card through ANGLE, not SwiftShader; each browser started with the gl-egl flags.
- C  the file: 120 frames, 30 a second, 4.000 s of picture, 2720x1530, h264 yuv420p (the recorder's own check and my ffprobe).
- X  the codec's px bar. Frames 33 to 62 taken back out of the file, each against the PNG the recorder was given for that frame on
     the same card: px over 8 at most 416,160 (10%); over 32 at most 8,323 (0.2%); over 64 at most 416; worst 170-px cell over 8 at
     most 14,450 (50%); mean apart at most 6.0; and each taken-out frame nearer its own still than the one before or after.
     Basis, here: ffmpeg 8.0.1 with the recorder's own arguments on the fifteenth's stills 33 and 62: over 8 201,980 to 219,274;
     over 32 1,747 to 2,391; over 64 1 to 6; most 70 to 79; mean 3.15 to 3.21; worst cell 6,597 to 6,769. The card's ffmpeg is the
     image's own (its version line is in the result) and may differ from 8.0.1.
- F  against the fifteenth's stills (33 and 62, the two I hold as files; the other 28 as sha256 only). Said first: how many of
     the 30 sha256 before the codec are the same as the fifteenth's (0 is what (3) above makes likely; no bar). Then for 33 and 62:
     px apart of the recorder's PNG against the fifteenth's still (the tree's change, card to card, no bar), and of the file's frame
     against the fifteenth's still, bar: over 8 no more than the tree's own number + 416,160, over 32 no more than the tree's own
     number + 8,323 (the codec adds no more than its bar on top of the tree's change).
- S  one stop in the middle and a resume. B: --max-chunks 4 (frames 0 to 59, the recorder stops by itself), then the same asking
     again in a fresh browser (60 to 119, the file). A: a second copy of the same start, one asking, one load. Bar: 120 of 120 the
     same sha256 before the codec, 120 of 120 the same decoded frames. Whether the two files are the same bytes is said, no bar.
     A is begun only if the seconds left are at least 0.92 x (B's two runs) + 80; if it is not begun, S is NOT READ by name.
- T  seconds a frame (the still alone; the recorder's chunk seconds), each run's seconds, the job's seconds. Charge UNKNOWN unless
     the provider prints it. Running sum before this job: 23 calls on a card, 4,198.9 to 5,062.9 s.

## What it cannot show
Sound (the card's tree has no audio sources; the recorder's mix runs on what is there). The start was made on software here. The
record on the card says commit "no-commit" (no git there); the state's site carries bcc9dd55c. 120 frames do not show "never".
Whether the recorder itself should read the maps is words for the list, not a bar.
