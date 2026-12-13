# FORECAST.B7681.1 — the reads of B7681 (4) and (7), named before any is made

Clock read 7:18:15 AM MT, Sunday December 13, by the men's builder. Checkout de06a74e, tree clean. Root 1716 MB free, memory's available column 6874 MB, pgrep 0. No start by this line; the start of B7681 (6) gets its own pushed forecast after the reads.

Every line a tool prints, first parts:
- (4) ls pipeline/blender/donnie (names alone). The plan's name is pushed in a second line before it is opened.
- (7a) src/scenes/men/drawn.ts: l.28 whole; l.150 to l.159; l.316 to l.330; l.520 to l.560; l.585 to l.712 (layOf, as far as S5h needs it); ONE rg -n for OVER_MOST_STEPS|WRIST_AIM_M|MIX_RUNGS over that file (matching lines with numbers, cut at 220).
- (7b) src/scenes/men/mix.ts: wc -l (1 line); whole if 150 lines or fewer, else ONE rg -n for export|slerp|left (cut at 220) and up to 100 lines named in the second pushed line.
- (7c) ONE rg -n for sampleTrack over src (matching lines with numbers, cut at 220); then up to 40 lines at its making, named in the second pushed line.
- (7d) the top up's and the call's own seconds: ONE rg -n for "top up"|call|ante|seconds over src/scenes/sal/puppet/actions.ts (matching lines with numbers, cut at 220).
- (7e) kit/05-ARCHITECTURE.md: wc -l (1 line); ONE rg -n for Folders|pipeline|scenes/men|blender (matching lines with numbers, cut at 220); then up to 60 lines named in the second pushed line.

Forecast:
- (4) pipeline/blender/donnie holds 8 to 40 names, one of them a plan json for the rough pack (a name with "rough" or "plan" in it).
- (7a) OVER_MOST_STEPS = 8, WRIST_AIM_M = 0.058. layOf walks the going-over's steps and for each picks the largest mix on the ladder that keeps both wrists' way at or under the aim, the clip's step held where allowed; "kept" false where the aim cannot be kept in 8 steps. For S5h (a clip standing on one step, a gap of 195 mm): the going-over reaches the step in 4 to 5 drawn steps, inside the 6 (70 in 100). ownStepOf: a top-up clip has no row in PUSH_STEPS, so its step may be held.
- (7b) mix.ts 60 to 250 lines: the gap laid on bones as a turn (slerp) of "left"; the hand's path between two poses is an arc of the arm's turns, not a line.
- (7c) sampleTrack is made in Sal's handsteps.ts or a shared file: it steps the track by kEff and either holds a point a step or goes straight between two; 2 to 8 matching lines.
- (7d) top up 0.9 s and call 0.9 s (weakly); 10 to 60 matching lines.
- (7e) the kit's list names src/scenes/men and pipeline/blender with an owner each; the men's builder for the two actions files (weakly), a shared owner or the lead for drawn.ts.

What is not on these lines stays NOT READ; no file beyond these is opened.
