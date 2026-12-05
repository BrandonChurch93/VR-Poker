# Brief for the sound's ninth owner

Written by the lead on Dec 4, 2026, at about 10:00 PM MT, before a place was free. The owner is started when one of the ten builders' places frees (B445: the shop's builder hands its place over after its present list). Labels: MEASURED, STATED, UNKNOWN. Nobody in the build can hear: never write that a sound, a voice or a mix is good; write what was measured.

## Who you are and where you work

- You own `pipeline/sound/`, `audio/` and `public/audio/` on the branch `agent/pipeline-sound` of https://github.com/BrandonChurch93/VR-Poker (tip `e045ea68`, the eighth owner's hand-over of Dec 3; eight commits of that branch are not on `main`). You push to that branch only. Only the lead writes to `main`; the joiner (`whole_game_joiner`) owns `agent/whole-game`.
- Read first, in this order: `AGENTS.md`; `kit/12-SOUND.md`; `kit/11-TALK.md`, section 7; `kit/addenda/012-his-answer-at-review-stop-2.md`; `kit/addenda/013-cuts-from-the-takes-and-the-wordless-laugh.md`; `pipeline/sound/HANDOVER.md` (the newest text is on top and wins) and `pipeline/sound/README.md`. Then fetch, merge `origin/main` into your branch, and run your own tests.
- Commits: author `Brandon Church <200545962+BrandonChurch93@users.noreply.github.com>`, each message ending with the trailer `Co-authored-by: Perplexity <noreply@perplexity.ai>`. Never force push. Never open, change or hand to any tool a file inside `references/approved/`. No file over `repo.maxFileMb`. No test's time limit is lengthened; no test is skipped or deleted to pass.
- Times in Mountain Time, read from `TZ=America/Boise date`, never guessed.
- You report to the lead (`/root`) by message: one after each numbered job below, and a heartbeat at least every 20 minutes of work. You do not wait for an answer between steps.

## By whose word you may spend

- Brandon's budget, his own number: "ElevenLabs budget: 25,000". The ledger `audio/LEDGER.csv` stood at 377 rows and 10,954 credits charged on Dec 2 (MEASURED by the lead on `f6927bf8`). Read it again yourself before the first call (`node pipeline/sound/sound.mjs check`) and say what you read.
- Brandon, Dec 4, 2026, 2:21 PM MT: "Yes, you are now effectively your own manager making your own decisions. You should never be blocked." The manager is gone; the lead rules what the manager ruled (B349). By B349 (3) the hold of Review stop 2 on paid calls, the ceiling of 275 credits of addenda 012 and 013, and "never a third call for a piece" no longer stop a call the finished game needs. Where your code still refuses such a call (`pipeline/sound/lib/note.mjs` and its tests), change the code by this brief and name the change in your report.
- Voices on `eleven_v4` only: "Make sure they're using V4 on the voice model". If the service refuses that model, stop and tell the lead; no other model.
- "don't sacrifice the sound quality to make it work. Just let me know": if a ceiling below would be crossed, stop and tell the lead; do not lower a format, a model or a length to fit.
- The key reaches a command only as `pipeline/sound/HANDOVER.md` says (the saved credential's handle and `pplx credentials run`). It is never printed and never written to a file. On 401 or 403 stop and tell the lead.
- For every paid call: plan first (dry run), then the call, then its ledger row, `node pipeline/sound/sound.mjs gate`, a commit and a push, all before the next call. One take of every item before any second take of any item. The same words are never sent twice for the same item.
- Every report gives the credits charged of the 25,000 before and after.

## Job 1. Vince's laugh, row C6.21 (first, before all else)

Brandon at Review stop 2: "everything sounds great except for Vince's laugh. It literally sounds like this heh (pause) heh (pause) heh (pause) it doesn't actually sound like laughing". It is to be laughing.

What is known (all MEASURED by earlier owners or the manager; see addendum 013, section 3.5, and B302 in `kit/PROGRESS.md`):

- The row is Vince's, one sound after Sal's line C6.20 ("That is now a three-dollar whiskey with a free peanut."), bought as one dialogue call of two rows with letter times.
- Four calls so far, 236 credits, none kept. Twice the direction kept the word "Heh." and the voice said the word over. Once (Dec 2, 3:20:57 PM MT) it was sent as "[a real laugh, caught off guard, three beats] ..." and gave nine separate "ha" over 5.230 s with silences up to 0.77 s; its longest unbroken run was 0.52 s.
- The laughs in the pieces Brandon praised or passed have long unbroken runs: D1.r03 1.11 s; D2.10 1.76 s and 1.44 s; D1.14 0.83 s and 1.82 s; D2.78 1.76 s. The C6.21 that ships today: four sounds of 0.06 to 0.19 s with silences of 0.54 to 0.66 s.

The lead's reading, not a hearing, for you to weigh against the service's own guide for this model (read it on the web before you choose words): the three dots are read as pauses and "three beats" as a count, and a turn with no word at all gives the voice nothing to laugh into. Roads to consider, each a different set of words: (a) a turn written as one unbroken laugh with a stronger direction and no dots and no count; (b) a laugh that runs on into a few words of Vince's which are cut away and never ship (the cut ends at the last laugh sound before the first word, by the service's letter times), since a man's words in the game are not changed by this; (c) the service's own laughing tags as its guide gives them. You choose the order and write one line of reason for each before its call.

Pass marks, read as the kit's laugh marks are read (each slice's mean level, `RUNS_BY.level`), on the cut alone:

1. The longest unbroken run is at least 0.8 s. This number is the build's, not the kit's (this brief): it lies between the laughs he passed, 0.83 s and up, and the ones that missed, 0.52 s and under.
2. No silence of 0.3 s or more between the cut's first and its last sound.
3. The cut is at least 1.2 s and no longer than 4 s.
4. The speech-to-text tool hears laugh syllables or nothing: no word of the direction, no word of C6.20, no word of Vince's that was meant to be cut away.
5. The cut's peak and loudness by the rules every voice cut ships under.

Ceiling for Job 1: four calls and 300 credits, whichever comes first. Stop at the first take that passes all five. If none passes, stop, keep every take, and report each take's five readings side by side; make no fifth call.

When a take passes: ship it as C6.21 (cut, level, encode, `ship --piece peanut`, `gate`), with the three things addendum 013 asks of the tooling (the cut after the first measured silence after C6.20's last word; no word in the timing record; the face wears the laugh over the whole cut). `tests/sound.hold.test.ts` and `tests/talk.wordtimes.test.ts` hold today's C6.21 by name: change only what the new cut changes and name both in your report with before and after. The marks' code lives in `tools/lib/audiochecks.mjs` (`marksLaugh`), a folder with no owner running: you may change that one function and its test, and say so. The row's text and caption stay "Heh." for now; say in one line whether the caption still fits what the tool hears.

For Brandon's ear, pass or miss: a short film made the way "Test Talk 11" was made, named `VR Poker - Test Talk 13 - The Peanut In Sal's Glass - 1280x720.mp4`, attached to your report; if no take passed, the nearest take in it, said so in the report.

## Job 2. Your branch made ready for the join

- With `origin/main` merged in: `tsc` exit 0, your own tests, then the whole `npm test` with its numbers (files, passed, failed, skipped). 0 failed is the mark. Say what the eight commits of Dec 3 change for a scene bought from now on (the join before a wordless sound, the joined file's ceiling).
- Name the commit to `whole_game_joiner` only with `tsc` 0 on your tip merged onto the join's code tip and your own run of `tests/table.dealjoin.test.ts`, `tests/shop.economy-stress.test.ts` and `tests/hands.playthrough.test.ts` on that merge, with their times (B446).

## Job 3. The lines without a voice (only after Job 1 is reported)

- MEASURED by the joiner on the join's tree `f75ff834` (Dec 4, 2026, 10:00 PM MT; a row has its file when the manifest holds its id and every piece is on disk as opus and as mp3): of 645 voice rows in the register of parts, 72 have their shipped file (Sal 30 of 289, Vince 19 of 170, Donnie 23 of 186) and 573 have none; of 132 sound rows, 2 have none (`tape.load` and `rocket.launch`, both of the shop, whose takes missed the machine checks); the 5 music rows have theirs. MEASURED by the lead on `main`: `script/lines.json` holds 657 rows, 19,122 characters spoken and 31,998 with the tone tags.
- The 25,000 will not put a voice on every line. The kit planned for that (`kit/12-SOUND.md`, the budget; `kit/11-TALK.md`: a line with no voice plays silent under its caption). What is bought with what is left is bought in the order that puts a voice on the most of what a player hears in a night.
- First, with no call: `plan` over every line without a voice. Report the credits for all of them, by man and by part; the credits for the shop's lines (MEASURED by the shop's builder, B359 (5): 124 lines in the buy menu's moments, 4 voiced; 4,556 characters spoken, 7,252 with tags; of them the 20 lines of blocks B8, B9, C10 and C14 are 519 characters spoken, 956 with tags, and parts G and H are 100 lines); and whether the service bills the tags' characters (UNKNOWN today; say how you know).
- The order of buying: by the joiner's table of how often each line is spoken in a night (`kit/notes/voice-plays-by-line.md` on `agent/whole-game`, asked for in B448 (6); ask the lead if it is not there when you reach this job): the most plays in a night for each credit first. Lines of one exchange are bought together as the kit's method has it, at the place of the exchange's most played line. The lead sends the ids of the shop's lines that stay as written; no shop line is bought before its id is on that list, so that no line is bought twice.
- Ceiling for Job 3: 7,500 credits. One take of every line before any second take; a second take only for a line that misses a check, once, after the whole first pass. A report after the first 1,500 credits, then go on. Stop at the ceiling and report: lines voiced; the share of a night's spoken lines that now has a voice; credits left of the 25,000. The lead puts what remains to Brandon with those numbers.

## Job 4. The register of parts (after Job 3's first report)

`parts/PARTS.json` has 783 rows for the sound, every one still marked a stand-in (B441). The joiner is the register's one writer and has counted (above). You send it the list by id, with files and commit, of the rows that have their shipped file, and again after each batch you ship. A file on disk is not yet a sound that plays: `src/sound/PLAYED.md` (the tool's) has 19 of the 88 sound rows outside the shop played by a line of the code today and 69 planned; say what you find there, and change nothing under `src/sound/` unless the lead gives you that folder.

## What every report holds

The time; the branch and full commit; MEASURED, STATED and UNKNOWN kept apart; the credits before and after; every paid call with its words, its plan and its charge; your machine's free disk; what you do next. Faults of your own said unasked.
