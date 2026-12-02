# 004 · A word outside its cut is mended by cutting again

Project: VR Poker. Addendum 004, Dec 2, 2026, by the manager, who planned this kit.

This file is the manager's call M10 (Dec 2, 2026, sent to the build chat with this file; the build's log gives the time). It is about how the build is done and what a remake is bought for. On its topic it beats one item of `kit/11-TALK.md`, section 7 ("Takes: one"), as far as section 2 below says. Everything else in the kit stands.

## 1. What Brandon said

- Dec 1, 2026, about 5:08 PM MT: "It's 25K isn't enough to make all the sounds that don't include talking don't sacrifice the sound quality to make it work. Just let me know"

Nothing about cuts. This call is the manager's. It takes no quality away: it keeps a remake for a fault that a remake can mend.

## 2. The rule

- A scene is one call, and its rows are cut from it by the build. So a word can be clipped in two ways: the scene itself lacks it, or the build's own cut left part of it outside the row's file.
- A fault of the cut is mended at no cost. Where the timing data puts a spoken character of a row outside that row's cut, and the scene holds the sound, the row is cut again from the kept scene. No remake is bought, and it is not a failed take.
- How a row is cut. The cut starts at or before the start of the row's first word and ends at or after the end of its last word, by the timing data, and it lies in measured silence wherever the scene has one there. Where the two measures differ, the cut takes the wider of the two. It never takes in a spoken character of the row before or after it.
- A fault of the scene buys the one remake of `kit/12-SOUND.md`, section 4, as before: words that were sent and that the timing data does not hold; sound cut off at the scene's own start or end; two rows whose words touch or overlap so that no cut can keep both whole; another voice on a row; a direction read aloud; silence; a wrong word by a speech-to-text check.
- The fallback of `kit/11-TALK.md`, section 7 (one request a row, with the rows before and after as context), is for scenes that cannot be cut cleanly by this rule. It is not taken for a fault of the cut.
- The check "no word is clipped" is run on the rows as they are cut at last. A row that still fails after the cut was placed by this rule is a fault of the scene.
- The record of the scene says which rows were cut again and why, with the times before and after.

## 3. Why

MEASURED by the build on the first scene, `bottle`, Dec 2, 2026, 12:16 AM MT (`audio/records/talk.bottle.md`): the cuts were placed in silence by level, and by the timing data the words of two rows ran outside them, D1.80 by 0.03 s at its start and 0.13 s at its end, D1.82 by 0.03 s at its end. Nothing was missing from the scene: the silences on both sides were wide enough to hold those words. A second call would have cost the scene's characters again and would not have changed where the build cuts.

## 4. Added: what a spoken character is

Added Dec 2, 2026, after the second scene. This is the Builder's reading B11 (`kit/PROGRESS.md`), which the manager lets stand and puts here so that the kit says what the build does.

- A spoken character is a letter or a digit. A punctuation mark is not one.
- Why. MEASURED by the build on the scene `mustache` (`audio/records/talk.mustache.md`): the timing data gave the full stop that ends D1.12 the stretch 5.52 to 5.92 s. That stretch holds the silence after the word (5.58 to 5.85 s by level) and the first 0.08 s of Sal's laugh, the cue D1.r03. Counted as a spoken character, the full stop put the boundary on sound.
- So, wherever section 2 says "spoken character" or "word": the boundary between two rows lies in the longest measured silence between the last letter or digit of one row and the first letter or digit of the next, and the check "no word is clipped" reads letters and digits.
- The level half of the rule is unchanged: nothing louder than the silence line of `kit/12-SOUND.md`, section 6, is left outside a cut.
- A cue or a wordless sound has no spoken character. What is sent after its bracketed text (the Builder's B10) is part of its sound.

## 5. Added: a piece of the review set is not a scene by itself

Added Dec 2, 2026, after the piece `hand` was sent as one scene of 23 rows. This is the manager's call M17.

- `kit/11-TALK.md`, section 7: a conversation is made as one scene, and a conversation is a `sequence` moment or a reply chain; single calls of the game are made one line at a time. A piece of `script/review_set.json` is a list of rows to play to Brandon in order. It does not say how they are voiced. `kit/11-TALK.md`, section 8, has a piece put together from "the rows in order with the waits the game would use", with a silence wherever the game would wait for an action between two lines.
- MEASURED by the manager from `script/moments.json` and `script/review_set.json`: the 23 rows of `hand` come from 19 moments, every one of them `pick` or `who`; none is a `sequence`, none has a `reply_to`, and no entry among them has an `after`. Each of the seven other pieces is one `sequence` moment.
- So the rows of `hand` are voiced one line at a time, each as the game will play it: after a bet or a deal, not as an answer to the row before it in the list. The seven other pieces are scenes, as they were made.
- The scene bought as `hand` (439 credits) failed its cuts at 11 of its 22 joins (the buyer's numbers), and cutting again moved no cut. It was a call made the wrong way, and it is not made again. It counts among the takes not kept, and nothing of it ships, the rows whose cuts were clean included: a row said inside a run of 23 was performed as an answer to the row before it, and the piece must sound as the game will.
- Each of the 23 rows voiced alone is that row's take as `kit/11-TALK.md`, section 7, means it. A row that fails a machine check is remade alone, once, as that section says.
- The first line voiced alone is measured for its price a character, and the number goes in the credits line beside the price of a scene.
- Below the stop nothing changes: `kit/11-TALK.md`, section 7, holds as written. A `sequence` moment or a reply chain (a moment with a `reply_to`, with the line it answers) is a scene; every other row is voiced alone.
