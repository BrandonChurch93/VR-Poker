# B6232 (2): ONE reading of the smile's teeth band file with the line's sound files laid in my scratch clone. Words and forecast, before any run. Written 6:57 AM MT, Dec 11 (the time laid in by the command)

The lead's words: "bring into your scratch clone only the sound files the row's page asks for at its line, by file, from a tree that holds
them at the tip's own blobs, and read that one file alone once more. Print which files you added, their count and size. Nothing else
changes in the clone." The joiner's reading on a whole tree at 0743e0b4e: rough 0.0791, film 0.0753 against 0.071; shares 0.3631, 0.3211
against 0.275. Mine on the sparse clone, twice: rough 0.0558; the rest not reached.

## What the page asks for at its line, read by file on the tip (no run; STATED from the text, the lines MEASURED)
- The test (tests/faces.sal-smile-teeth-band.test.ts) opens the page with line=F1.03 and makes a take of that line.
- public/audio/manifest.json (the tip's blob 48219cb8, IN my clone already): F1.03 is a line of one piece, file voice/F1.03, timing "no
  words"; the sets are first = opus (.ogg) and second = mp3 (.mp3), each with a probe file decode-test.
- src/faces/store.ts lines 262 to 283: for a row with no words or an id that begins "F1." the page asks for the file beside the voice
  file, <set's folder>/voice/F1.03.json, and if it comes, lays it on the row as its sound (the laugh's bursts and level,
  src/faces/laugh-sound.ts: a jaw drive, a hold and a shake of body and head). Lines 80 to 88: the set is the one the sound started with,
  else the first.
- tools/lib/frozen.mjs: the test's own build is vite's build alone, public/ served beside it; so by src/core/packs.ts's own head (no
  packs list, single files asked for) the page asks for these files one by one from public/.
- The tip's tree holds four files of that name under public/audio: opus/voice/F1.03.ogg (blob 40f897b5, 75,714 B), opus/voice/F1.03.json
  (a57cbff9, 9,388 B), mp3/voice/F1.03.mp3 (58cfd1f0, 71,636 B), mp3/voice/F1.03.json (a57cbff9, 9,388 B). None of the four is in my clone.

## What I lay: those four, and no other
Four files, 166,126 B together, each read out of the root clone's object store by its blob's name (the store holds all three blobs;
nothing is fetched, nothing is written on root) and laid at its own path in /dev/shm/c79 at the tip. Both sets, since which set the page
plays is not known by file. NOT laid, by name: the two probe files (opus/decode-test.ogg, mp3/decode-test.mp3): they are asked for at the
page's start, not at its line; every other voice, sfx and music file (3,158 paths). The clone goes to the tip first as in B6203 (its
status then: the one untracked drawer of mine); the film file is the tip's a461f884, not my refit.

## The reading: ONE, the same command as the two before
`npx vitest run tests/faces.sal-smile-teeth-band.test.ts --reporter=json --outputFile=/dev/shm/mi/b6232/faces.sal-smile-teeth-band.json`
in /dev/shm/c79, alone. Before it: root, /dev/shm, load and memory printed (stops: root 500 MB, /dev/shm 900 MB, memory 1,500 MB, load
4); HEAD, status, the sha256 of the rough and the film head file and the four laid files' blobs printed this time. No time limit
lengthened; no second try if the browser is lost. Tool: chain_b6232.sh beside this file, pushed before its first stage.

## Bars (the row's own, not moved, not worded again)
rough and film upper teeth over pupils' distance 0.071 or more; both shares 0.275 or more. (W1) the four files laid are the tip's blobs,
by git's own hash of each: 4 of 4. (W2) nothing else in the clone differs from the tip but my one untracked drawer and those four.

## Forecast, written before the run
- (W1), (W2): MET.
- The row: PASSES. NOT SURE. For: the one file the code asks for by this line's name is absent from my clone, and it drives a shake of
  the head; the test counts tooth px in a fixed box of the picture. Against: the test lays the smile's weights over the head's own on
  every frame, so a jaw drive alone would not show; whether the shake moves px in the box at the frames the test draws is UNKNOWN.
- If it passes: a named limit, the command prints no number on a pass (the json holds the state alone), so I can lay "passed" beside the
  joiner's four numbers, not four numbers.
- If it stays red: I stop and mail the number at once. What could hold it red with the four laid, by name: the probe files (the page's
  choice of set); another sound of the scene; the build.

## After
The clone stays at the tip with the four laid until B6232 (3) is read or the lead rules; then the four are taken out and the clone goes
back to d3a519d4, both printed. Nothing is placed, named, carried, offered or mended; no head file changes; no bar moves.
