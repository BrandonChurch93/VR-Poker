# Phase 7 working test in lanes (probes, not gates)

The lead's B8658, B8666, B8679 (Dec 16, 2026): the Phase 7 take, 162 s, 4,860 frames at 1280x720 rough, drawn on
several machines at exact take ticks and joined with one mix of the whole take. A working test: not the preview
tier, not a gate, not a film.

One commit, one take, one built site, one control chunk. A lane that gets another of any of them draws nothing.

1. In the repo's main tree (nothing in it is changed):
   `git fetch origin agent/gates-p7-tail` then
   `git show COMMIT:tools/probes/p7lane/lane-setup.sh > /tmp/lane-setup.sh && bash /tmp/lane-setup.sh COMMIT out/work/p7lane`
   On a machine with no copy of the repo (B8689), with this folder's `lane-clone.sh` in hand:
   `bash lane-clone.sh https://github.com/BrandonChurch93/VR-Poker.git COMMIT p7lane` (one commit, no history: about
   310 MB of git, 400 MB of files, 365 MB of node_modules from the commit's own lock file).
2. In the lane tree (`out/work/p7lane` or `p7lane`); FRAMES 0 only qualifies the machine and draws no lane:
   `bash tools/probes/p7lane/lane.sh TAKE_SHA256 SITE_SHA256 CONTROL_SHA256 LANE FROM_FRAME FRAMES`
   It makes the take (about a minute), draws the control chunk (frames 3960 to 3974, about two minutes), compares
   all three hashes and only then sends the lane off detached.
3. `node tools/clip.mjs --status p7h1-laneLANE` says how far it is. A chunk is 15 frames; a finished chunk is never
   drawn twice; the line of step 2 run again carries a stopped lane on.
4. Finished: `bash tools/probes/p7lane/lane-report.sh LANE`, and the file `out/work/clips/p7h1-laneLANE.mp4` with
   that report goes back to the one who joins.
5. The join, on one machine: `node tools/probes/p7lane/wholemix.mjs TAKE OUT.wav` (one mix; exit 1 if a line is
   under the floor over the rest), then `bash tools/probes/p7lane/join.sh OUT.mp4 OUT.wav LANE1.mp4:FRAMES ...`
   (pictures stream-copied; every decoded frame compared with its lane's; exit 1 on any difference).
   `python3 tools/probes/p7lane/takecheck.py TAKE public/audio/manifest.json CUT,CUT,...` reads the take: lines at
   their files' lengths, none over another, none cut by the take's end.

Why whole chunks and one mix (MEASURED, Dec 16, 2026, take ffaaa6aa on 8a6ac9dbf): pieces drawn by separate
processes from different first frames gave byte-equal chunk files for the same 15 frames (3945 to 3959 and 3960 to
3974); a 3-frame overlap chunk does not decode to the next piece's first 3 frames (another encode), so an overlap
proves nothing and the control chunk is a whole one; a piece's own mix is not the whole mix's samples (the
difference stood 17.7 dB under the signal on frames 3960 to 3974), so the pieces' sound is thrown away.
