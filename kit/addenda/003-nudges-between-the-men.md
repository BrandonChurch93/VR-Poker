# 003 · The two nudges between the men

Project: VR Poker. Addendum 003, Dec 2, 2026, by the manager, who planned this kit.

This file puts two of the manager's calls into the kit: M8 (Dec 1, 2026; logged by the build at 11:47 PM MT) and M9 (Dec 2, 2026, sent to the build chat with this file; the build's log gives the time). M8 is already built. M9 changes how M8 was built, in one point (section 3). On its topic this file beats the rows A4.m01 and "A4.m02, A4.m03" of the starting rules in `kit/11-TALK.md`, section 4, as far as section 2 below says. Everything else in the kit stands.

## 1. What Brandon said

Nothing about these two lines. Both calls are the manager's, made in his place, and he can reverse either. He was told of M8 on Dec 2, 2026, at about 12:03 AM MT. M9 goes to him in the next report.

## 2. M8: the lockout holds for the two nudges

- The two moments: A4.m01, Sal's nudge to Donnie (line A4.03, "Kid, today!"), and A4.m02, Vince's nudge to Sal (line A4.07, "Sal, it's you."), with Sal's answer A4.m03.
- Talk rule 4 holds for them: while the nudge's line was last said less than `talk.lockoutSeconds` ago, the nudge is left out. Nothing is said in its place. Sal's answer A4.m03 is not said either, because the line it answers was not said.
- For every other line of level 1 the build's reading stands: a call that tells the player something about the game (the ante, a bet, the limit, a hand, the pot) is said every time it comes due, and the lockout does not hold it back. That is talk rule 1.
- No line is added, changed or taken out of the script.
- Why. MEASURED by the build over 240 hands on paper (12 nights of 20, seeds 1 to 12), before M8 and after: "Kid, today!" came again inside the lockout 52 times before (shortest gap 3.0 s) and 0 times after (shortest gap 163.6 s); "Sal, it's you." 14 times before (6.7 s) and 0 after (216.0 s). A nudge said every few seconds is a fault a player hears as a fault; a game call said every hand is how a dealer talks.

## 3. M9: with the nudge left out, the man finishes his line

- The kit's own sentence decides it (`kit/11-TALK.md`, section 4, the starting rule of A4.m01): "A man does not move while he is saying a line: his turn waits for the end of that entry."
- So, when a nudge is left out by section 2: no line of level 1 or 2 has come due, and the rule of Interruption has nothing to act on. The line the man is saying is not stopped. He says that entry to its last word, and then he moves, with whatever wait the game already puts between the end of a line and a move.
- No silence stands in the place of the nudge. The build's first reading kept the nudge's time as an unsaid stretch and broke the man's line off at the word where the nudge would have cut it. That reading falls: a man who stops in the middle of a sentence for no cause the player can hear sounds like a fault.
- The exchange or the story the man is in was not cut, so it is not dropped for the night. It goes on by its own rules. If the man's own call for his move (a line of level 1) then stops a line that another man has started, that is Interruption as it always was.
- This holds for both moments: Donnie in A4.m01, Sal in A4.m02.
- Outside the lockout nothing changes: the nudge is said by the rule of Interruption, and then the man moves.

## 4. What the build does with it

- The times of a night change, so the three kept nights in `out/night/` are made again, and the count of section 2 is run again over the same 240 hands. Both nudges must still come 0 times inside the lockout.
- One test more over the hands of the rules test (`kit/11-TALK.md`, section 9): at a nudge that is left out, the line being said is not stopped, and the man does not move before that entry has ended.
- `out/talk/VR Poker - Trigger List.md` is printed again, so that the Test of A4.m01 and A4.m02 says what the engine does.
- Two numbers go to the manager on a `FOR THE MANAGER:` line, over the same 240 hands. The longest time a man's move waited for the end of his own line at a left-out nudge. And how many exchanges were dropped for the night at a left-out nudge under the first reading, against how many now. They are measurements, not limits.
