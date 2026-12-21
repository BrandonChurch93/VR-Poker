# The words heard in each cut file of the voice rows

The speech-to-text check of `kit/addenda/009`, section 5 (the manager's call M24). STATED by a tool: faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; models small.en then medium.en. No ElevenLabs call and no credits. It is a tool's word, not a hearing: nobody in the build can hear.

- Each cut file is heard by itself. Compared: the row's `spoken` words with the words heard, letters and digits only, case aside, a number as digits or as words, and the spellings of `config/showcase.json, key elevenlabs.checks.sameWords`. Laugh and breath syllables are not words where the row asks for a wordless sound.
- Two hearings: a row the first model does not hear as its own words is heard by the second. If either hears the row's words, the row passes. A take is never failed on one hearing alone.
- A cue or a wordless sound has no words: its cut passes when no word of a row beside it is heard in it.
- Written by `node pipeline/sound/hear.mjs --cuts`.

Counts: 648 cut files heard; 614 pass (36 of them by the second hearing only); 1 a fault by both hearings; 7 a line voiced alone that both hear with the same other word; 34 not failed and named to listen to first.

## A fault by both hearings (1)

| Row | Piece | The row's words (`spoken`) | Heard by small.en (STATED by a tool) | Heard by medium.en (STATED by a tool) | What follows |
| --- | --- | --- | --- | --- | --- |
| `G4.24` | rest9 | W-w-what did I do? I didn't do anything! | What did I do? I didn't do anything! | What did I do? I didn't do anything! | a fault of the take: both hearings hear a word missing |

## A line voiced alone, both hearings hear the same other word: its one remake (kit/11-TALK.md, section 7) (7)

| Row | Piece | The row's words (`spoken`) | Heard by small.en (STATED by a tool) | Heard by medium.en (STATED by a tool) | What follows |
| --- | --- | --- | --- | --- | --- |
| `A6.53` | rest9 | Raise. Sorry, kid. | Race. Sorry, kid. | Race. Sorry, kid. | both hearings hear the same other word in a word's place, on a line voiced alone: the line's one remake |
| `A8.03` | rest9 | Pair for the new guy. | Prepare for the new guy! | Prepare for the new guy. | both hearings hear the same other word in a word's place, on a line voiced alone: the line's one remake |
| `A10.30` | rest9 | Aw, man. | Oh, man. | Oh, man... | both hearings hear the same other word in a word's place, on a line voiced alone: the line's one remake |
| `B5.02` | rest9 | Easy, twenty's the bet. Nobody needs a hero. | Easy. 20's the bet. Nobody needs a hero. | Easy. 20's the bet. Nobody needs a hero. | both hearings hear the same other word in a word's place, on a line voiced alone: the line's one remake |
| `B7.17` | rest9 | Raise. No reason. | Race. No reason. | Race. No reason. | both hearings hear the same other word in a word's place, on a line voiced alone: the line's one remake |
| `B9.06` | rest9 | Lou's in Florida now. | Lose in Florida now. | Lose in Florida now. | both hearings hear the same other word in a word's place, on a line voiced alone: the line's one remake |
| `E2.05` | rest9 | After the draw it's two stacks a bet. That's when it hurts. | After the draw, it's two stacks of bet, that's when it hurts. | After the draw, it's two stacks of bet. Heh, that's when it hurts. | both hearings hear the same other word in a word's place, on a line voiced alone: the line's one remake |

## Not failed, to listen to first, with what was heard (34)

| Row | Piece | The row's words (`spoken`) | Heard by small.en (STATED by a tool) | Heard by medium.en (STATED by a tool) | What follows |
| --- | --- | --- | --- | --- | --- |
| `D1.82` | bottle | New guy didn't hear that. | Nuke, I didn't hear that. | No guy didn't hear that. | the two hearings differ from the row and from each other: not a failed take, no remake unattended |
| `A1.02` | hand | Ante up, gentlemen. | Handy up, gentlemen! | Annie up, gentlemen! | the two hearings differ from the row and from each other: not a failed take, no remake unattended |
| `A5.07` | hand | One. | 1 | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A10.22a` | rest.A10.m03 | Now is good. | That was good. | That was good. | both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended |
| `A13.01` | rest.A13.m02 | Who dealt this? | WHO DELT THIS?! | WHO DELT THIS?! | both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended |
| `A4.07` | rest.A4.m03 | Sal, it's you. | So, it's you. | So, it's you. | both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended |
| `B12.14` | rest.B12.m03 | Shame. I'd already picked a color. | Shane, I'd already picked a color. | Shane, I'd already picked a color. | both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended |
| `B3.05` | rest.B3.m02 | Ohh, that one stung. I felt it from here. | Oh, that one stung! I felt it from here! | Oh, that one stung! I felt it from here! | both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended |
| `C10.05` | rest.C10.m02 | For the kid's debt. | for the kids dead. | for the kids dead. | both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended |
| `D1.157` | rest.D1.m14 | Jag älskar dig. | Yogelskade | Jörg Elsgårdet | the two hearings differ from the row and from each other: not a failed take, no remake unattended |
| `D2.36` | rest.D2.m02 | How'd she take it? | And she'd take it. | Don't you think it? | the two hearings differ from the row and from each other: not a failed take, no remake unattended |
| `D2.64` | rest.D2.m03 | I won it in spirit! | I WANT IT IN SPIRIT! | I WANT IT IN SPIRIT! | both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended |
| `D2.67` | rest.D2.m03 | Deal the cards! | DEAL THE CODDS! | Steal the cards! | the two hearings differ from the row and from each other: not a failed take, no remake unattended |
| `E1.06` | rest.E1.m01 | Pal. | P.A.L. | Pow. | the two hearings differ from the row and from each other: not a failed take, no remake unattended |
| `G4.16` | rest.G4.m10 | Get down! Get... oh. It's the little ones. | Get down! It's the little ones. | GET DOWN! Get- Ugh, it's the little ones. | the two hearings differ from the row and from each other: not a failed take, no remake unattended |
| `A1.01` | rest9 | Ante up. | Add the up! | Addy up! | the two hearings differ from the row and from each other: not a failed take, no remake unattended |
| `A5.08` | rest9 | Two. | 2 | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the first stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A5.09` | rest9 | Three. | 3 | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A6.05` | rest9 | Check. | Check. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A6.12` | rest9 | Bet. | Bet. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A6.18` | rest9 | Bet. | Bet. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A6.60` | rest9 | Again. | again. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A9.03` | rest9 | Nothing. | Nothing. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A9.07` | rest9 | Pair. | Pear | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A9.22` | rest9 | Trips. | Trips. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A10.23` | rest9 | Bah. | BWAH! | Bleh! | the two hearings differ from the row and from each other: not a failed take, no remake unattended |
| `B5.04` | rest9 | Brave. | BOOF! | Ralph. | the two hearings differ from the row and from each other: not a failed take, no remake unattended |
| `B9.05` | rest9 | Lou used to do that. | Lowe used to do that. | Lo used to do that. | the two hearings differ from the row and from each other: not a failed take, no remake unattended |
| `C9.04` | rest9 | I quit. | I quit. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `D3.07` | rest9 | Anyway. | ...anyway. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `E4.08` | rest9 | Here. | Here. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the first stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `D2.02` | weather | Oh, here we go. | Ah, here we go. | Ah, here we go. | both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended |
| `D2.04` | weather | A signal for what? | The signal for what? | The signal for what? | both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended |
| `D2.10` | weather | Allergies! | Oooooooh, heh, allergies! | Owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww | the two hearings differ from the row and from each other: not a failed take, no remake unattended |

## Passed, and named at the tail of those to listen to first (Decision B39) (5)

| Row | Piece | The row's words (`spoken`) | Heard by small.en (STATED by a tool) | Heard by medium.en (STATED by a tool) | What follows |
| --- | --- | --- | --- | --- | --- |
| `A6.66` | hand | Damn, fold. | Ah, damn, fold. | Damn. Fold. | passed: "ah" is heard where the row asks for a wordless sound and is not a word (Decision B39); named at the tail of those to listen to first |
| `A7.09` | hand | Vince, again. | Ah, Vince, again. | Ah, Vince again. | passed: "ah" is heard where the row asks for a wordless sound and is not a word (Decision B39); named at the tail of those to listen to first |
| `C4.05` | rest9 | Best sound there is. | Ah, ah, best sound there is. | Ah, ah, best sound there is. | passed: "ah" is heard where the row asks for a wordless sound and is not a word (Decision B39); named at the tail of those to listen to first |
| `D5.01` | rest9 | I love this game. | Ah, ah, I love this game. | Ah. Ah. I love this game. | passed: "ah" is heard where the row asks for a wordless sound and is not a word (Decision B39); named at the tail of those to listen to first |
| `F1.42` | rest9 | (no words: a cue or a wordless sound) | Ah! | Ah! | passed: "ah" is heard where the row asks for a wordless sound and is not a word (Decision B39); named at the tail of those to listen to first |

## Passed (614)

| Row | Piece | The row's words (`spoken`) | Heard by small.en (STATED by a tool) | Heard by medium.en (STATED by a tool) | What follows |
| --- | --- | --- | --- | --- | --- |
| `D1.79` | bottle | This is the good bottle. I save it for company. | This is the good bottle. I save it for company. | not needed | passed |
| `D1.80` | bottle | It's the cheap stuff. You pour it into the good bottle. | It's the cheap stuff. You pour it into the good bottle. | not needed | passed |
| `D1.81` | bottle | And company never knows. | And company never knows. | not needed | passed |
| `D1.01` | debt | Vince, about that forty I owe you. | Vince, about that 40 I owe you. | not needed | passed |
| `D1.02` | debt | Sixty. | 60. | not needed | passed |
| `D1.03` | debt | Sixty, right, I'm working on it. | 60 right I'm working on it | not needed | passed |
| `D1.04` | debt | I know. I'm watching you lose it. | I know. I'm watching you lose it. | not needed | passed |
| `D1.r01` | debt | (no words: a cue or a wordless sound) | Hahaha | not needed | passed |
| `A2.01` | hand | Five-card draw, nothing wild. | Five-card draw, nothing wild. | not needed | passed |
| `A3.07` | hand | Ten to you. | 10 to you. | not needed | passed |
| `A5.01` | hand | Cards, how many? | Guards, how many? | Cards! How many? | passed |
| `A5.07` | hand | One. | 1 | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A5.16` | hand | Gimme three — no, two... three. | Gimme three. No, two. Three. | not needed | passed |
| `A5.20` | hand | Dealer takes one. | Dealer takes one. | not needed | passed |
| `A5.27` | hand | Two for the new guy. | Two for the new guy. | not needed | passed |
| `A5.33` | hand | Bets are twenty now. | Bets are 20 now. | not needed | passed |
| `A6.11` | hand | Check, I'm setting a trap — forget I said that. | Check. I'm setting a trap. Forget I said that. | not needed | passed |
| `A6.22` | hand | Let's find out. | Let's find out. | not needed | passed |
| `A6.27` | hand | I'm betting, I got a feeling! | I'm betting! I got a feeling! | not needed | passed |
| `A6.34` | hand | Call. | Call. | not needed | passed |
| `A6.38` | hand | I'll pay to look. | I'll pay to look. | not needed | passed |
| `A6.43` | hand | Call, I can't help it. | Cole, I can't help it! | Call! I can't help it! | passed |
| `A6.48` | hand | Raise, it's my table. | Raze, it's my table! | Raise! It's my table! | passed |
| `A6.79` | hand | Aw, come on — out. | Aww, come on, out! | Aw, come on! Out! | passed |
| `A7.01` | hand | Show 'em. | Show'em! | not needed | passed |
| `A9.16` | hand | Two pair. Is that good? | Two pair. Is that good? | not needed | passed |
| `A10.18` | hand | That pays for the jacket. | That pays for the jacket. | not needed | passed |
| `A10.41` | hand | Damn! That was rent. | Damn, that was rent. | not needed | passed |
| `C14.01` | head | Kid — your friend touched the head. | Kid, your friend touched the head. | not needed | passed |
| `C14.02` | head | Nobody touches the head, pal! | Nobody touches the head, pal! | not needed | passed |
| `C14.03` | head | Lou touched the head. | Lou touched the head. | not needed | passed |
| `C14.04` | head | Florida. | Florida. | not needed | passed |
| `D1.11` | mustache | Be honest, the mustache — it's working, right? | Be honest, the mustache. It's working, right? | not needed | passed |
| `D1.12` | mustache | It looks like it's trying to leave. | It looks like it's trying to leave. | not needed | passed |
| `D1.13` | mustache | It took me eight months! | Took me eight months | It took me eight months! | passed |
| `D1.14` | mustache | Take eight more. | Ha ha ha ha! Take 8 more! | not needed | passed |
| `D1.r03` | mustache | (no words: a cue or a wordless sound) | Hahahaha | not needed | passed |
| `C6.19` | peanut | In the glass! He got it in the glass! | In the glass! He got it in the glass! | not needed | passed |
| `C6.20` | peanut | That is now a three-dollar whiskey with a free peanut. | That is now a $3 whiskey with a free peanut. | not needed | passed |
| `C6.21` | peanut | (no words: a cue or a wordless sound) | Ha ha ha ha ha ha ha! | not needed | passed |
| `C6.22` | peanut | Did Vince just laugh? | Did Vince just laugh? | not needed | passed |
| `C6.23` | peanut | Vince laughed! Somebody write it down! | Vince laughed! Somebody write it down! | not needed | passed |
| `C6.24` | peanut | No I didn't. | No, I didn't. | not needed | passed |
| `D2.70` | pride | I ever tell you about my horse? Sal's Pride. I owned a quarter of him. | I ever tell you about my horse, Sal's pride. I owned a quarter of him. | not needed | passed |
| `D2.71` | pride | You named him after yourself? | You named him after yourself? | not needed | passed |
| `D2.72` | pride | Fastest horse you ever saw — in the morning, in practice. | Fastest horse you ever saw in the morning in practice. | not needed | passed |
| `D2.73` | pride | And in the race? | And in the race? | not needed | passed |
| `D2.74` | pride | First race, he's out in front, ten lengths. | First race, he's out in front. Ten lengths! | not needed | passed |
| `D2.75` | pride | Then he sees a lady in the stands. Big hat, flowers on it. | Then he sees a lady in the stands, big hat, flowers on it. | not needed | passed |
| `D2.76` | pride | No. | No. | not needed | passed |
| `D2.77` | pride | He stops. Walks over. Eats the hat. | He stops, walks over, eats the hat. | not needed | passed |
| `D2.78` | pride | The whole hat? | The whole hat? | not needed | passed |
| `D2.79` | pride | The whole hat. I had to buy her a new one. Cost more than that horse made in his life. | The whole hat. I had to buy her a new one. Cost more than that horse made in his life. | not needed | passed |
| `D2.80` | pride | I had fifty on that horse. | I had 50 on that horse. | not needed | passed |
| `D2.81` | pride | You never told me that. | You never told me that. | not needed | passed |
| `D2.82` | pride | I was being polite. | I was being polite. | not needed | passed |
| `D2.83` | pride | Did he finish the race? | Did he finish the race? | not needed | passed |
| `D2.84` | pride | Eventually. Everybody had gone home. | Eventually, everybody had gone home. | not needed | passed |
| `D2.r04` | pride | (no words: a cue or a wordless sound) | Whew. | not needed | passed |
| `A10.22` | rest.A10.m03 | Vince, I can pay you back! Next week. | Vince, I can pay you back, next week. | not needed | passed |
| `A12.09` | rest.A12.m02 | Vince, can I borrow... no? Okay, I got it, I got it. | Vince, can I borrow... no? Okay, I got it, I got it. | not needed | passed |
| `A12.10` | rest.A12.m02 | Pay the sixty. Then ask. | Pay the 60, then ask. | not needed | passed |
| `A13.04` | rest.A13.m02 | You did. | You did. | not needed | passed |
| `A13.06` | rest.A13.m02 | Still you. | Still you. | not needed | passed |
| `A13.08` | rest.A13.m02 | It's you, uncle Sal. It's always been you. | It's you, Uncle Sal. It's always been you. | not needed | passed |
| `A13.08a` | rest.A13.m03 | I want to talk to the dealer. | I want to talk to the dealer. | not needed | passed |
| `A13.08b` | rest.A13.m03 | Go ahead. He never listens. | Go ahead, he never listens. | not needed | passed |
| `A4.09` | rest.A4.m03 | I know it's me, I'm thinking. | I know it's me! I'm thinking! | not needed | passed |
| `B12.04` | rest.B12.m01 | That's it? You're tapped? | That's it? You're tagged? | That's it? You're tapped? | passed |
| `B12.05` | rest.B12.m01 | Tell you what, those keys — put 'em in the middle, I deal you one more. | Tell you what, those keys? Put them in the middle. I'd deal you one more. | Tell you what, those keys? Put them in the middle. I deal you one more. | passed |
| `B12.06` | rest.B12.m01 | Pal, don't... do it. No, don't. | Pal, don't do it. No, don't. | not needed | passed |
| `B12.07` | rest.B12.m01 | What's he drive? | What's he drive? | not needed | passed |
| `B12.08` | rest.B12.m01 | It's nice! It's... it runs. | It's nice. It's... it runs. | not needed | passed |
| `B12.09` | rest.B12.m02 | Now it's a card game. | Now it's a card game! | not needed | passed |
| `B12.10` | rest.B12.m02 | I could use a second car. | I could use a second car. | not needed | passed |
| `B12.12` | rest.B12.m03 | Damn! He keeps the car! | Ha ha ha! Damn! He keeps the car! | not needed | passed |
| `B12.13` | rest.B12.m03 | Yes! Pal, you're driving me home! | Yes! Pal, you're driving me home! | not needed | passed |
| `B12.15` | rest.B12.m04 | Well, that's the car. Long walk, new guy. Take a peanut for the road. | Well, that's the car. Long walk, new guy. Take a peanut for the road. | not needed | passed |
| `B12.16` | rest.B12.m04 | I'll call you a cab. You got cab money? Right. | I'll call you a cab. You got cab money? Right. | not needed | passed |
| `B12.17` | rest.B12.m04 | Pleasure doing business. | Pleasure doing business. | not needed | passed |
| `B13.01` | rest.B13.m01 | Nothing?! He had nothing?! | Nothing?! He had NOTHING?! | not needed | passed |
| `B13.02` | rest.B13.m01 | He bluffed you, uncle Sal! | He bluffed you, Uncle Sal! | not needed | passed |
| `B13.05` | rest.B13.m02 | You tried to bluff me? I invented lying. | You tried to bluff me? I invented lying! | not needed | passed |
| `B13.06` | rest.B13.m02 | Gutsy, pal. Dumb, but gutsy. | Gutsy, pal. Dumb, but gutsy. | not needed | passed |
| `B2.01` | rest.B2.m01 | Look at that, the new guy can play. | Look at that! The new guy can play! | not needed | passed |
| `B2.02` | rest.B2.m01 | That's my buddy! I brought him! | That's my buddy! I brought him! | not needed | passed |
| `B2.03` | rest.B2.m01 | Beginner's luck. | Heh, begin his luck. | Heh. Beginner's luck. | passed |
| `B2.12` | rest.B2.m03 | Kid, who is this guy? You bring a shark to my table? | Kid, who is this guy? You bring a shark to my table? | not needed | passed |
| `B2.13` | rest.B2.m03 | I taught him everything he knows. | I taught him everything he knows. | not needed | passed |
| `B2.14` | rest.B2.m03 | Then how's he winning? | Then how's he winning? | not needed | passed |
| `B3.07` | rest.B3.m02 | Should have folded. | Tsk, tsk, should've folded. | Should have folded. | passed |
| `B6.08` | rest.B6.m03 | I've had shorter marriages. | I've had shorter marriages. | not needed | passed |
| `B6.r01` | rest.B6.m03 | (no words: a cue or a wordless sound) | Hahahaha | not needed | passed |
| `C10.06` | rest.C10.m02 | So now I only owe fifty? | So now I only owe 50? | not needed | passed |
| `C10.06a` | rest.C10.m02 | Sixty. That was interest. | 60. That was interest. | not needed | passed |
| `C10.10` | rest.C10.m04 | Kid, go get the cards. | Kid, go get the cards. | not needed | passed |
| `C10.11` | rest.C10.m04 | Why me? | Oh, why me? | Ugh, why me? | passed |
| `C10.12` | rest.C10.m04 | You're closest to the floor. | You're closest to the floor. | not needed | passed |
| `C10.13` | rest.C10.m04 | That's you, Sal. | That's you, Sal. | not needed | passed |
| `C12.04` | rest.C12.m02 | Don't worry about what's back there. | Don't worry about what's back there. | not needed | passed |
| `C12.05` | rest.C12.m02 | I've never been back there. I've asked. | I've never been back there. I've asked. | not needed | passed |
| `C15.03` | rest.C15.m01 | There he is. Now you look like you belong here. | Heh, there he is. Now you look like you belong here. | not needed | passed |
| `C15.04` | rest.C15.m01 | Can I have one? | Can I have one? | not needed | passed |
| `C15.05` | rest.C15.m01 | No. | No. | not needed | passed |
| `C2.03` | rest.C2.m02 | Whoa, whoa! That's a table, not a bathtub! | Whoa, whoa! That's a table, not a bathtub! | not needed | passed |
| `C2.04` | rest.C2.m02 | The felt's ruined. | The felt's ruined. | not needed | passed |
| `C2.05` | rest.C2.m02 | The felt was ruined in '74 — still. | The felt was ruined in 74, still. | not needed | passed |
| `C3.07` | rest.C3.m02 | To the game. | to the game. | not needed | passed |
| `C3.08` | rest.C3.m02 | To the game! | To the game! | not needed | passed |
| `C3.09` | rest.C3.m02 | The game. | The Game. | not needed | passed |
| `C6.01` | rest.C6.m01 | You're eating those? On purpose? | You're eating those on purpose? | not needed | passed |
| `C6.02` | rest.C6.m01 | They're fine, a peanut can't go bad. It's got a shell. | They're fine! A peanut can't go bad! It's got a shell! | not needed | passed |
| `C6.03` | rest.C6.m02 | Who threw that? Who threw... New guy! | Halt through that! Halt through- NO GUY! | Who threw that? Who threw- New guy! | passed |
| `C6.04` | rest.C6.m02 | Right off the head! | Hahaha! Right off the head! | not needed | passed |
| `C8.01` | rest.C8.m01 | Hey! Who turned out the... pal! | Hey! Who turned out the... Pal?! | not needed | passed |
| `C8.02` | rest.C8.m01 | Nobody touch the pot! Nobody touch the pot! | Nobody touch the pot! Nobody touch the pot! | not needed | passed |
| `C8.03` | rest.C8.m01 | I can still see your cards, kid. | I can still see your cards, kid. | not needed | passed |
| `C8.04` | rest.C8.m02 | Kid — the hand. | Kid. The Hand. | not needed | passed |
| `C8.05` | rest.C8.m02 | I was protecting it! | I was protecting it! | not needed | passed |
| `C8.r01` | rest.C8.m02 | (no words: a cue or a wordless sound) | Hah! | not needed | passed |
| `D1.05` | rest.D1.m02 | Doctor says I gotta quit the cigars. | Dr. says I gotta quit the cigars. | Mmm. Doctor says I gotta quit the cigars. | passed |
| `D1.06` | rest.D1.m02 | What'd you tell him? | What'd you tell him? | not needed | passed |
| `D1.07` | rest.D1.m02 | I told him I quit the doctor. | I told him I quit the doctor! | not needed | passed |
| `D1.r02` | rest.D1.m02 | (no words: a cue or a wordless sound) | Hahahaha | not needed | passed |
| `D1.08` | rest.D1.m03 | Kid, your friend doesn't say much. | Kid, your friend doesn't say much. | not needed | passed |
| `D1.09` | rest.D1.m03 | He's shy. | He's shy. | not needed | passed |
| `D1.10` | rest.D1.m03 | I like him already. | I like him already. | not needed | passed |
| `D1.15` | rest.D1.m05 | Vince, what do you actually do? | Vince, what do you actually do? | not needed | passed |
| `D1.16` | rest.D1.m05 | Consulting. | Consulting. | not needed | passed |
| `D1.17` | rest.D1.m05 | Consulting who? | Consulting who? | not needed | passed |
| `D1.18` | rest.D1.m05 | People who ask too many questions. | people who ask too many questions. | not needed | passed |
| `D1.19` | rest.D1.m06 | Whatever happened to Lou? He used to sit right there. | Whatever happened to Lou? He used to sit right there. | not needed | passed |
| `D1.20` | rest.D1.m06 | Lou moved to Florida. | Low move to Florida. | Lou moved to Florida. | passed |
| `D1.21` | rest.D1.m06 | Suddenly. | Suddenly... | not needed | passed |
| `D1.22` | rest.D1.m06 | Very suddenly. | very suddenly. | not needed | passed |
| `D1.42` | rest.D1.m07 | Vince, that thing Thursday. | Vince that thing Thursday | not needed | passed |
| `D1.43` | rest.D1.m07 | Handled. | handled | not needed | passed |
| `D1.44` | rest.D1.m07 | And the other thing? | Any other thing? | And the other thing? | passed |
| `D1.45` | rest.D1.m07 | Also handled. | Also handled. | not needed | passed |
| `D1.46` | rest.D1.m07 | What thing? | WHAT THING?! | not needed | passed |
| `D1.47` | rest.D1.m07 | Play your cards, kid. | Play your cards, kid. | not needed | passed |
| `D1.56` | rest.D1.m08 | Kid, your mother's got me on a diet. | Kid, your mother's got me on a diet. | not needed | passed |
| `D1.57` | rest.D1.m08 | How's that going? | How's that going? | not needed | passed |
| `D1.58` | rest.D1.m08 | I'm eating peanuts, aren't I? That's a vegetable. | I'm eating peanuts, aren't I? That's a vegetable! | not needed | passed |
| `D1.59` | rest.D1.m08 | It's a legume. | It's a legume. | not needed | passed |
| `D1.60` | rest.D1.m08 | Watch your mouth. This is a family bar. | Watch your mouth! This is a family bar! | not needed | passed |
| `D1.99` | rest.D1.m10 | Are these cards sticky? | Are these cards sticky? | not needed | passed |
| `D1.100` | rest.D1.m10 | They're seasoned. | They're seasoned! | not needed | passed |
| `D1.105` | rest.D1.m11 | I owned a piece of a racehorse once. | I owned a piece of a racehorse once. | not needed | passed |
| `D1.106` | rest.D1.m11 | Which piece? | Which piece? | not needed | passed |
| `D1.107` | rest.D1.m11 | The slow piece. | The slow piece. | not needed | passed |
| `D1.124` | rest.D1.m12 | Vince, you ever been in love? | Vince, you ever been in love? | not needed | passed |
| `D1.125` | rest.D1.m12 | Once. | once. | not needed | passed |
| `D1.126` | rest.D1.m12 | What happened? | What happened? | not needed | passed |
| `D1.127` | rest.D1.m12 | She testified. | She testified. | not needed | passed |
| `D1.149` | rest.D1.m13 | I'm a great dancer, ask anybody. | I'm a great dancer. Ask anybody. | not needed | passed |
| `D1.150` | rest.D1.m13 | I asked. | I asked. | not needed | passed |
| `D1.154` | rest.D1.m14 | I dated a Swedish girl once. She taught me to say "I love you" in Swedish. | I dated a Swedish girl once. She taught me to say, I love you in Swedish. | not needed | passed |
| `D1.155` | rest.D1.m14 | So say it. | So say it! | not needed | passed |
| `D1.156` | rest.D1.m14 | I forget. It was a long time ago, but I meant it. | I forget. It was a long time ago, but I meant it. | not needed | passed |
| `D1.158` | rest.D1.m14 | How do you know that? | How do you know that? | not needed | passed |
| `D1.159` | rest.D1.m14 | Consulting. | Consulting. | not needed | passed |
| `D1.164` | rest.D1.m15 | They're not... are they? | They're not, are they? | not needed | passed |
| `D1.165` | rest.D1.m15 | Where were we? | Whew, where were we? | not needed | passed |
| `D1.166` | rest.D1.m15 | You were losing. | You were losing. | not needed | passed |
| `D2.29` | rest.D2.m02 | I went out with a lady wrestler for a while — professional. The Velvet Hammer. | I went out with a lady wrestler for a while, professional, the Velvet Hammer. | not needed | passed |
| `D2.30` | rest.D2.m02 | You're making that up. | Hahaha, you're making that up. | not needed | passed |
| `D2.31` | rest.D2.m02 | I'm not! She could lift me over her head. She did it at dinner once. | I'm not! She could lift me over her head! She did it at dinner once. | not needed | passed |
| `D2.32` | rest.D2.m02 | Why? | Why? | not needed | passed |
| `D2.33` | rest.D2.m02 | I asked her to. It was our anniversary — two weeks. | I asked her to. It was our anniversary. Two weeks. | not needed | passed |
| `D2.34` | rest.D2.m02 | So what happened? | So what happened? | not needed | passed |
| `D2.35` | rest.D2.m02 | I broke up with her. Told her it wasn't working. | I broke up with her. Told her it wasn't working. | not needed | passed |
| `D2.37` | rest.D2.m02 | Real well, real mature. ...I woke up in the parking lot. | Real well. Real mature. I woke up in the parking lot. | not needed | passed |
| `D2.38` | rest.D2.m02 | She threw you out? | She threw you out? | not needed | passed |
| `D2.39` | rest.D2.m02 | Through a window — ground floor! It was ground floor. She cared. | Through a window, ground floor, it was ground floor. She cared. | not needed | passed |
| `D2.40` | rest.D2.m02 | I'd like to meet her. | I'd like to meet her. | not needed | passed |
| `D2.41` | rest.D2.m02 | I'd like to hire her. | Hahaha, I'd like to hire her! | not needed | passed |
| `D2.57` | rest.D2.m03 | You know how I got this bar, new guy? Poker game, one hand. | Ahem. You know how I got this bar new guy? Poker game. One hand. | not needed | passed |
| `D2.58` | rest.D2.m03 | Here it comes. | Phew, here it comes. | not needed | passed |
| `D2.59` | rest.D2.m03 | Guy puts up the deed. I'm holding a pair of threes. Threes! And I don't blink. | Guy puts up the deed, I'm holding a pair of threes, threes, and I don't blink. | not needed | passed |
| `D2.60` | rest.D2.m03 | I love this story. | I love this story! | not needed | passed |
| `D2.61` | rest.D2.m03 | He folds, just like that. I walk out owning a bar. | He folds, just like that. I walk out owning a bar. | not needed | passed |
| `D2.62` | rest.D2.m03 | He bought it. | He bought it. | not needed | passed |
| `D2.63` | rest.D2.m03 | Bank loan. I drove him there. | bank loan. I drove him there. | not needed | passed |
| `D2.65` | rest.D2.m03 | His mother co-signed. | is mother cosine. | His mother co-signed. | passed |
| `D2.66` | rest.D2.m03 | Wait, Grandma owns the bar? | Wait, Grandma owns the bar? | not needed | passed |
| `D2.68` | rest.D2.m03 | You're the dealer. | You're the dealer. | not needed | passed |
| `D2.69` | rest.D2.m03 | Then I'm dealing the cards! | Then I'm dealing the cards! | not needed | passed |
| `D2.97` | rest.D2.m05 | I had a dog once. | I had a dog once. | not needed | passed |
| `D2.98` | rest.D2.m05 | Yeah? What kind? | Yeah? What kind? | not needed | passed |
| `D2.99` | rest.D2.m05 | Big. | BIG. | not needed | passed |
| `D2.100` | rest.D2.m05 | What was his name? | What was his name? | not needed | passed |
| `D2.101` | rest.D2.m05 | Dog. | DOG | not needed | passed |
| `D2.102` | rest.D2.m05 | What happened to him? | What happened to him? | not needed | passed |
| `D2.103` | rest.D2.m05 | He left. | He left. | not needed | passed |
| `D2.104` | rest.D2.m05 | He left? Dogs don't leave. | He left. Dogs don't leave. | not needed | passed |
| `D2.105` | rest.D2.m05 | This one packed. | This one packed. | not needed | passed |
| `D2.106` | rest.D2.m05 | (no words: a cue or a wordless sound) | Ha! | not needed | passed |
| `D2.107` | rest.D2.m05 | Wait, was that a joke? Did Vince make a joke? | Wait, was that a joke? Did Vince make a joke? | not needed | passed |
| `D2.108` | rest.D2.m05 | No. | No. | not needed | passed |
| `D2.109` | rest.D2.m06 | Vince, tell the new guy about the boat. | Vince, tell the new guy about the boat! | not needed | passed |
| `D2.110` | rest.D2.m06 | No. | No. | not needed | passed |
| `D2.111` | rest.D2.m06 | Come on, it's a great story. | Come on, it's a great story! | not needed | passed |
| `D2.112` | rest.D2.m06 | There was a boat. Now there isn't. | There was a boat, now there isn't. | not needed | passed |
| `D2.113` | rest.D2.m06 | He tells it better when he's had a few. | He tells it better when he's had a few. | not needed | passed |
| `D2.114` | rest.D2.m06 | No he doesn't. That was the long version. | No, he doesn't. That was the long version. | not needed | passed |
| `D3.08` | rest.D3.m02 | Where was I? | Where was I? | not needed | passed |
| `D3.09` | rest.D3.m02 | Lying. | Lying | not needed | passed |
| `D3.14` | rest.D3.m04 | I'll finish that later. It gets better. | I'll finish that later. It gets better. | not needed | passed |
| `D3.14a` | rest.D3.m04 | It doesn't. | It doesn't. | not needed | passed |
| `D3.27` | rest.D3.m06 | You believe me, right, pal? | You believe me, right pal? | not needed | passed |
| `D3.30` | rest.D3.m06 | He believes me, I can tell. He's got honest eyes. | He believes me, I can tell. He's got honest eyes. | not needed | passed |
| `E1.01` | rest.E1.m01 | There he is! Guys, this is my buddy I was telling you about. | There he is! Guys, this is my buddy I was telling you about! | not needed | passed |
| `E1.02` | rest.E1.m01 | The one with the money? | The one with the money? | not needed | passed |
| `E1.03` | rest.E1.m01 | The one who... yeah, that one. | The one who... yeah, that one. | not needed | passed |
| `E1.04` | rest.E1.m01 | Sit! You're sitting, good. I'm Sal — my bar, my table, my deck. | Sit! You're sitting. Good. I'm Sal. My bar, my table, my deck. | not needed | passed |
| `E1.05` | rest.E1.m01 | That's Vince. | That's Vince. | not needed | passed |
| `E1.07` | rest.E1.m01 | The kid you know. Sorry about that. | The kid you know. Sorry about that. | not needed | passed |
| `E1.08` | rest.E1.m01 | Uncle Sal! | Hahaha, Uncle Sal! | not needed | passed |
| `E1.09` | rest.E1.m01 | Kid, your friend got a name? | Kid, your friend got a name? | not needed | passed |
| `E1.10` | rest.E1.m01 | Sure he's got a name. | Sure, he's got a name. | not needed | passed |
| `E1.11` | rest.E1.m01 | What is it? | What is it? | not needed | passed |
| `E1.12` | rest.E1.m01 | I just call him pal. | I just call him pal. | not needed | passed |
| `E1.13` | rest.E1.m01 | New guy it is. | New guy it is! | not needed | passed |
| `E1.14` | rest.E1.m02 | Five-card draw, that's two hundred in front of you. Every stack is ten bucks. | Five-card draw, that's 200 in front of you. Every stack is 10 bucks. | not needed | passed |
| `E1.19` | rest.E1.m02 | And don't touch the pot. | and don't touch the pot. | not needed | passed |
| `E1.20` | rest.E1.m02 | Yeah, the last guy touched the pot. | Yeah, the last guy touched the pot. | not needed | passed |
| `E1.21` | rest.E1.m02 | We don't talk about the last guy. | We don't talk about the last guy. | not needed | passed |
| `E1.22` | rest.E1.m02 | You forget what beats what, there's a card by your elbow. Or check your watch. | You forget what beats what, there's a card by your elbow. Or check your watch. | not needed | passed |
| `E1.23` | rest.E1.m02 | Alright, ante up! | Alright, ante up! | not needed | passed |
| `E3.02` | rest.E3.m01 | New guy — not so new anymore. | Heh, new guy, not so new anymore! | not needed | passed |
| `E3.04` | rest.E3.m01 | Pal! Saved your seat. | POW! Saved your seat! | Pal! Saved your seat! | passed |
| `E3.07` | rest.E3.m01 | You came back. Huh. | You came back, huh? | not needed | passed |
| `E4.04` | rest.E4.m01 | You know something, new guy? You're alright. | You know something, new guy? You're alright. | not needed | passed |
| `E4.05` | rest.E4.m01 | He's alright. | He's alright. | not needed | passed |
| `E4.06` | rest.E4.m01 | I told you he's alright! | I told you he's alright! | not needed | passed |
| `E5.01` | rest.E5.m01 | Careful, I've seen your work. | Careful, I've seen your work. | not needed | passed |
| `E5.02` | rest.E5.m01 | Everybody lift your cards, he's pouring. | Everybody lift your cards, he's pouring! | not needed | passed |
| `E5.08` | rest.E5.m03 | Do the peanut thing again. I want to see Vince laugh. | Do the peanut thing again. I want to see Vince laugh. | not needed | passed |
| `E5.09` | rest.E5.m03 | I didn't laugh. | I didn't laugh. | not needed | passed |
| `E8.05` | rest.E8.m03 | He's puffing. | He's puffing. | not needed | passed |
| `E8.06` | rest.E8.m03 | I am not puffing! | I AM NOT PUFFING! | not needed | passed |
| `E8.07` | rest.E8.m04 | Nobody reads Vince. Twenty years I've known him. I don't even know his last name. | Nobody reads Vince. 20 years I've known him. I don't even know his last name. | not needed | passed |
| `E8.08` | rest.E8.m04 | You never asked. | You never asked. | not needed | passed |
| `E9.03` | rest.E9.m02 | Tell nobody about this place. Tell them it's a laundromat. | Tell nobody about this place. Tell them it's a laundromat. | not needed | passed |
| `E9.04` | rest.E9.m02 | Later, pal! Call me! ...You don't have my number. I'll call you. | Later pal, call me. You don't have my number. I'll call you. | not needed | passed |
| `E9.05` | rest.E9.m02 | Next week, pal. | next week, pal. | not needed | passed |
| `G2.04` | rest.G2.m04 | You're charging him for the beer? Uncle Sal! | You're charging him for the beer? I'll go sell! | You're charging him for the beer? Uncle Sal?! | passed |
| `G2.05` | rest.G2.m04 | I'm charging him for the rent. The beer's free. | I'm charging him for the rent. The beer's free. | not needed | passed |
| `G2.07` | rest.G2.m06 | A new bowl! When did we ever get a new bowl? | A new bowl! When did we ever get a new bowl? | not needed | passed |
| `G2.08` | rest.G2.m06 | When somebody paid for one. | when somebody paid for one. | not needed | passed |
| `G3.02` | rest.G3.m02 | Not bad. | Not bad. | not needed | passed |
| `G3.03` | rest.G3.m02 | From Vince, pal, that's a trophy. | From Vince, pal. That's a trophy. | not needed | passed |
| `G3.17` | rest.G3.m16 | That's my tape! Pal, you bought my tape! | That's my tape! Pal, you bought my tape! | not needed | passed |
| `G3.18` | rest.G3.m16 | He bought the box. The tape I couldn't give away. | He bought the box, the tape I couldn't give away. | not needed | passed |
| `G3.19` | rest.G3.m17 | That's me! I made that! Turn it up, turn it up! | That's me! I made that! Turn it up! Turn it up! | not needed | passed |
| `G3.20` | rest.G3.m17 | Turn it down. | Ugh, turn it down! | not needed | passed |
| `G3.21` | rest.G3.m17 | Turn it off. | Turn it off. | not needed | passed |
| `G3.22` | rest.G3.m18 | Hey! It was just getting to the good part! | Hey! It was just getting to the good part! | not needed | passed |
| `G3.23` | rest.G3.m18 | There's a good part? | There's a good part? | not needed | passed |
| `G4.01` | rest.G4.m01 | Is that my hairspray? | Is that my hairspray? | not needed | passed |
| `G4.02` | rest.G4.m01 | Not anymore. | Not anymore. | not needed | passed |
| `G4.05` | rest.G4.m04 | Whoa, whoa! That's super dangerous! What are you doing, man? | Whoa, whoa! That's super dangerous! What are you doing, man? | not needed | passed |
| `G4.06` | rest.G4.m04 | He made a flamethrower. At my table. Out of the kid's hairspray. | He made a flamethrower at my table out of the kid's hairspray. | not needed | passed |
| `G4.07` | rest.G4.m04 | It's a good one. | It's a good one. | not needed | passed |
| `G4.10` | rest.G4.m07 | The hair! Is it on fire? Somebody look at the hair! | The hair! Is it on fire? Somebody look at the hair! | not needed | passed |
| `G4.11` | rest.G4.m07 | It didn't move. It never moves. | It didn't move. It never moves. | not needed | passed |
| `G4.12` | rest.G4.m08 | That is a road flare! You see a road in here? | That is a road flare! You see a road in here? | not needed | passed |
| `G4.13` | rest.G4.m08 | Everybody looks so cool right now. | Everybody looks so cool right now. | not needed | passed |
| `G4.14` | rest.G4.m08 | I can't see my cards. | I can't see my cards. | not needed | passed |
| `G4.17` | rest.G4.m10 | Are we playing? | Are we playin'? | Are we playing? | passed |
| `G4.18` | rest.G4.m11 | It's chasing me! Uncle Sal, it's chasing me! | It's chasing me! Uncle Sal, it's chasing me! | not needed | passed |
| `G4.19` | rest.G4.m11 | Not the bottles! Not the... it's fine. There's nothing good up there. | Not the bottles, not the... It's fine, there's nothing good up there. | not needed | passed |
| `G5.01` | rest.G5.m01 | Clippers — don't look at me, I got nothing left to cut. | Clippers don't look at me. I got nothing left to cut | not needed | passed |
| `G5.02` | rest.G5.m01 | Then why's he looking at me? Uncle Sal, why is he looking at me? | Then why's he looking at me? Uncle Sal, why is he looking at me? | not needed | passed |
| `G5.03` | rest.G5.m02 | Not the back! Pal, the back is the whole look! | Not the back! Pal, the back is the whole look! | not needed | passed |
| `G5.04` | rest.G5.m02 | Kid, you're gonna want a hat. | Ha ha, kid, you're gonna want a hat. | not needed | passed |
| `G5.r01` | rest.G5.m02 | (no words: a cue or a wordless sound) | HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA | not needed | passed |
| `G5.13` | rest.G5.m11 | What is that? What's... is that hair? That's hair! | What is that? Is that hair? That's hair! | What is that? What's... is that hair? That's hair! | passed |
| `G5.14` | rest.G5.m11 | Uncle Sal... you're beautiful. | Uncle Sal, you're beautiful. | not needed | passed |
| `G5.r02` | rest.G5.m11 | (no words: a cue or a wordless sound) | Huh... | not needed | passed |
| `A1.06` | rest9 | Ten bucks buys you five cards and a dream. | Ten bucks buys you five cards and a dream. | not needed | passed |
| `A1.10` | rest9 | One stack past the line, new guy. | One stack past the line, new guy. | not needed | passed |
| `A1.11` | rest9 | We're all waiting on your ten, new guy. | We're all waiting on your 10, new guy. | not needed | passed |
| `A2.03` | rest9 | Cards coming. | Cards coming! | not needed | passed |
| `A2.07` | rest9 | Fresh hand, fresh chance to lose to me. | Fresh hand, fresh chance to lose to me! | not needed | passed |
| `A3.01` | rest9 | On you, new guy. Knock or bet. | On you, new guy. Knock or bet. | not needed | passed |
| `A3.02` | rest9 | Your move, new guy. | Your move, new guy. | not needed | passed |
| `A3.10` | rest9 | Twenty to you. | 20 to you. | not needed | passed |
| `A3.13` | rest9 | Thirty to you. | 30 to you. | not needed | passed |
| `A3.16` | rest9 | Forty to you. | 40 to you. | not needed | passed |
| `A3.19` | rest9 | Sixty to you. | 60 to you. | not needed | passed |
| `A4.03` | rest9 | Kid, today! | KID, TODAY! | not needed | passed |
| `A5.05` | rest9 | New guy, how many? | New guy, how many? | not needed | passed |
| `A5.08` | rest9 | Two. | 2 | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the first stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A5.09` | rest9 | Three. | 3 | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A5.11` | rest9 | I'm good. | I'm good. | not needed | passed |
| `A5.13` | rest9 | One. | 1 | not needed | passed |
| `A5.14` | rest9 | Two. | 2 | not needed | passed |
| `A5.15` | rest9 | Three. | 3 | not needed | passed |
| `A5.18` | rest9 | I'm good. Yeah, I'm good. | I'm good. Yeah, I'm good. | not needed | passed |
| `A5.21` | rest9 | Dealer takes two. | Dealer takes two. | not needed | passed |
| `A5.22` | rest9 | Dealer takes three. | Dealer takes three. | not needed | passed |
| `A5.24` | rest9 | Dealer stands pat. | Dealer stands pat | not needed | passed |
| `A5.26` | rest9 | One for the new guy. | One for the new guy. | not needed | passed |
| `A5.28` | rest9 | Three for the new guy. | Three for the new guy. | not needed | passed |
| `A5.31` | rest9 | New guy stands pat. Somebody likes his cards. | New guy stands pat. Somebody likes his cards. | not needed | passed |
| `A5.32` | rest9 | Three's the limit, new guy. Take some back. | 3's the limit, new guy. Take some back. | Three's the limit, new guy. Take some back. | passed |
| `A6.01` | rest9 | Check. | Check. | not needed | passed |
| `A6.04` | rest9 | I'll check — for now. | I'll check, for now. | not needed | passed |
| `A6.05` | rest9 | Check. | Check. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A6.07` | rest9 | Nothing from me. | Nothing from me. | not needed | passed |
| `A6.08` | rest9 | Check. | Check! | not needed | passed |
| `A6.12` | rest9 | Bet. | Bet. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A6.15` | rest9 | Ten says I got you all beat. | Ten says I got you all beat! | not needed | passed |
| `A6.16` | rest9 | Twenty, let's lose the tourists. | 20. Let's lose the tourists. | not needed | passed |
| `A6.18` | rest9 | Bet. | Bet. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A6.23` | rest9 | Bet! | That! | Bet! | passed |
| `A6.29` | rest9 | Call. | Call. | not needed | passed |
| `A6.33` | rest9 | I'm in, it's all my money anyway. You're just holding it. | I'm in. It's all my money anyway. You're just holding it. | not needed | passed |
| `A6.39` | rest9 | Call. | Call. | not needed | passed |
| `A6.45` | rest9 | Raise. | RAISE | not needed | passed |
| `A6.50` | rest9 | Raise. | Raise. | not needed | passed |
| `A6.54` | rest9 | Raise! | RAISE! | not needed | passed |
| `A6.56` | rest9 | I raise. That's right, me! | I raise. That's right, me! | not needed | passed |
| `A6.58` | rest9 | Again, and that's the cap. | Again, and that's the cap! | not needed | passed |
| `A6.60` | rest9 | Again. | again. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A6.63` | rest9 | Raise it again, I'm not scared. I'm a little scared. | Raise it again! I'm not scared. I'm a little scared. | not needed | passed |
| `A6.64` | rest9 | Fold. | Fold. | not needed | passed |
| `A6.70` | rest9 | Fold. | Fold. | not needed | passed |
| `A6.73` | rest9 | Not this one. | Not this one. | not needed | passed |
| `A6.76` | rest9 | Fold. | Ugh... Ugh... Fold. | not needed | passed |
| `A6.82` | rest9 | Folding, mark the calendar. | Folding, mark the calendar. | not needed | passed |
| `A7.05` | rest9 | Moment of truth. | Moment of truth. | not needed | passed |
| `A7.06` | rest9 | Kid takes it. | Kid takes it. | not needed | passed |
| `A7.07` | rest9 | Pot goes to the kid. Unbelievable. | Pot goes to the kid. Unbelievable. | not needed | passed |
| `A7.08` | rest9 | Vince takes it. | Vince takes it. | not needed | passed |
| `A7.10` | rest9 | New guy takes it. | New guy takes it. | not needed | passed |
| `A7.11` | rest9 | Pot's yours, new guy. Rake it in. | Pot's yours, new guy! Rake it in! | not needed | passed |
| `A7.12` | rest9 | Mine. | Mine. | not needed | passed |
| `A7.13` | rest9 | Dealer wins, funny how that works. | Dealer wins. Funny how that works. | not needed | passed |
| `A7.14` | rest9 | Everybody's out. Take it down, new guy. | Everybody's out. Take it down new guy | not needed | passed |
| `A7.19` | rest9 | Same hand, high card settles it. | Same hand, high card settles it. | not needed | passed |
| `A7.21` | rest9 | Dead even, split it. | Dead even! Split it! | not needed | passed |
| `A8.01` | rest9 | New guy's got nothing. | New guy's got nothing. | not needed | passed |
| `A8.05` | rest9 | Two pair over here. | Two pair over here. | not needed | passed |
| `A8.07` | rest9 | Three of a kind. New guy's got trips. | Three of a kind. New guy's got trips. | not needed | passed |
| `A8.09` | rest9 | That's a straight. He's got a straight. | That's a straight! He's got a straight! | not needed | passed |
| `A8.10` | rest9 | Flush, all the same suit. How nice for you. | Flush. All the same suit. How nice for you. | not needed | passed |
| `A8.11` | rest9 | Full house, of course he does. | Full house, of course he does | not needed | passed |
| `A8.12` | rest9 | Four of a kind. Who dealt this? Nobody answer that. | Four of a kind! Who dealt this? Nobody answer that! | not needed | passed |
| `A8.13` | rest9 | Straight flush, in my bar. Somebody check his sleeves! | Straight flush, in my bar, somebody check his sleeves! | not needed | passed |
| `A9.01` | rest9 | Nothing! I had nothing and I'd do it again. | Nothing! I had nothing and I'd do it again! | not needed | passed |
| `A9.03` | rest9 | Nothing. | Nothing. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A9.05` | rest9 | I got nothing, but I looked good doing it. | I got nothing, but I looked good doing it. | not needed | passed |
| `A9.07` | rest9 | Pair. | Pear | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A9.09` | rest9 | Pair. | Pear. | PAIR | passed |
| `A9.11` | rest9 | Pair! | PAIR! | not needed | passed |
| `A9.13` | rest9 | Two pair. | Two pair! | not needed | passed |
| `A9.17` | rest9 | Two pair, baby. | Two pair, baby! | not needed | passed |
| `A9.20` | rest9 | Trips — count 'em. | Trips! Count'em! | not needed | passed |
| `A9.22` | rest9 | Trips. | Trips. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `A9.24` | rest9 | Trips! I got trips, look, trips! | Trips! I got trips! Look! Trips! | not needed | passed |
| `A9.25` | rest9 | Straight — five in a row, like ducks. | Straight five in a row like ducks | not needed | passed |
| `A9.26` | rest9 | Straight. | Straight | not needed | passed |
| `A9.27` | rest9 | Straight! Count it, I counted it twice. | Straight! Count it! I counted it twice! | not needed | passed |
| `A9.28` | rest9 | Flush — beautiful. | Flush, beautiful. | not needed | passed |
| `A9.29` | rest9 | Flush. | Flush. | not needed | passed |
| `A9.30` | rest9 | Flush! They all match! | Flush they all match | not needed | passed |
| `A9.31` | rest9 | Full house, this is why I own the building. | Full House! This is why I own the building! | not needed | passed |
| `A9.32` | rest9 | Full house. Sorry. | Full House, sorry. | not needed | passed |
| `A9.33` | rest9 | Full house! I love this game, I love you guys! | Full House! I love this game! I love you guys! | not needed | passed |
| `A9.34` | rest9 | Look at it, look at it! Somebody frame this. | Look at it! Look at it! Somebody frame this! | not needed | passed |
| `A9.35` | rest9 | You're not going to like this. | You're not going to like this. | not needed | passed |
| `A9.36` | rest9 | Nobody move, nobody breathe. Look at these cards. | Nobody move. Nobody breathe. Look at these cards. | not needed | passed |
| `A10.01` | rest9 | Come to papa. | Come to papa | not needed | passed |
| `A10.06` | rest9 | I'll take that. | I'll take that. | not needed | passed |
| `A10.08` | rest9 | Yes! | Yes! | not needed | passed |
| `A10.13` | rest9 | Look at that pile. That's a boat payment. | Look at that pile! That's a boat payment! | not needed | passed |
| `A10.20` | rest9 | I'm rich — temporarily. | I'm rich, temporarily. | not needed | passed |
| `A10.27` | rest9 | Hm. | Hmm | not needed | passed |
| `A10.34` | rest9 | Damn it! | DAMMIT! | not needed | passed |
| `A10.35` | rest9 | That was my money. That was all my money. | That was my money. That was all my money! | not needed | passed |
| `A10.37` | rest9 | Nobody talk to me for one hand. | Hmm, nobody talk to me for one hand. | not needed | passed |
| `A10.38` | rest9 | Damn. | Damn. | not needed | passed |
| `A10.39` | rest9 | Well played. | Well played. | not needed | passed |
| `A11.04` | rest9 | I can't believe that worked. | I can't believe that worked! | not needed | passed |
| `A11.05` | rest9 | You'll never know. | You'll never know. | not needed | passed |
| `A11.07` | rest9 | I was testing you. | I was testing you. | not needed | passed |
| `A11.11` | rest9 | Okay, so — I was lying. | Okay, so... I was lying. | not needed | passed |
| `A12.02` | rest9 | This is from the register, don't tell my accountant. I'm my accountant. | This is from the register. Don't tell my accountant. I'm my accountant. | not needed | passed |
| `A12.04` | rest9 | Don't ask. | Don't ask. | not needed | passed |
| `B1.01` | rest9 | New guy checks. | New guide checks. | New Guy Checks! | passed |
| `B1.03` | rest9 | Check from the quiet one. | Check from the quiet one! | not needed | passed |
| `B1.04` | rest9 | New guy bets. | New guy bets. | not needed | passed |
| `B1.06` | rest9 | Bet from the new guy. Look at him go. | Bet from the new guy! Look at him go! | not needed | passed |
| `B1.07` | rest9 | New guy calls. | New Guy Calls | not needed | passed |
| `B1.09` | rest9 | New guy pays to see it. | New guy pays to see it! | not needed | passed |
| `B1.10` | rest9 | New guy raises. | New guy raises. | not needed | passed |
| `B1.11` | rest9 | Raise from the new guy! | RAISE FROM THE NEW GUY! | not needed | passed |
| `B1.13` | rest9 | New guy's out. | New guys out. | not needed | passed |
| `B1.15` | rest9 | Folded. Smart or scared, can't tell yet. | Folded smart or scared can't tell yet | not needed | passed |
| `B2.04` | rest9 | Nice one, pal. | Nice one, pal. | not needed | passed |
| `B2.15` | rest9 | Three in a row. Nobody's that lucky. | Three in a row. Nobody's that lucky | not needed | passed |
| `B2.r01` | rest9 | (no words: a cue or a wordless sound) | Hahaha | not needed | passed |
| `B3.01` | rest9 | Tough break, pal. | Tough break, pal. | not needed | passed |
| `B3.09` | rest9 | You're due, pal. You're so due. | You're due, pal. You're so due. | not needed | passed |
| `B4.01` | rest9 | Five in a row. You come here to play or to watch? | Five in a row. You come here to play or to watch? | not needed | passed |
| `B4.04` | rest9 | I got furniture that bets more than you. | I got furniture that bets more than you! | not needed | passed |
| `B4.07` | rest9 | You can knock for free, new guy — free. I don't say that word a lot. | You can knock for free, new guy. Free. I don't say that word a lot. | not needed | passed |
| `B5.01` | rest9 | Whoa, whoa, it's ten. Take the rest back, hero. | Whoa, whoa! It's 10! Take the rest back, hero! | not needed | passed |
| `B5.07` | rest9 | Pal, no, pal... okay, pal, yes! | Pal, no, Pal! Okay, Pal, yes! | not needed | passed |
| `B5.09` | rest9 | You're raising me? In my bar? Good, I respect it. I'll remember it. | You're raising me? In my bar? Good. I respect it. I'll remember it. | not needed | passed |
| `B6.01` | rest9 | On you, new guy. | On you, new guy. | not needed | passed |
| `B6.04` | rest9 | Today, new guy. | Today, new guy. | not needed | passed |
| `B6.06` | rest9 | The cards won't change. | The cards won't change. | not needed | passed |
| `B7.01` | rest9 | I can see your cards. | I can see your cards. | not needed | passed |
| `B7.02` | rest9 | I can see your cards. I wouldn't worry, they're bad. | I can see your cards, I wouldn't worry, they're bad. | not needed | passed |
| `B7.03` | rest9 | Nice pair. | Nice pair. | not needed | passed |
| `B7.07` | rest9 | I'm not looking, I'm not looking... okay, I looked. | I'm not looking. I'm not looking. Okay, I looked. | not needed | passed |
| `B7.11` | rest9 | New guy, you're showing the whole table your hand. | New guy, you're showing the whole table your hand. | not needed | passed |
| `B7.16` | rest9 | I saw what I saw. I'm out. | I saw what I saw. I'm out. | not needed | passed |
| `B8.01` | rest9 | Private. | Private. | not needed | passed |
| `B8.03` | rest9 | You want to see them, you pay like everybody else. | You wanna see them, you pay like everybody else. | You want to see them, you pay like everybody else. | passed |
| `B8.06` | rest9 | No peeking! That's my move. | No peeking! That's my move! | not needed | passed |
| `B8.10` | rest9 | At my table we look at our own cards — mostly. | At my table, we look at our own cards, mostly. | not needed | passed |
| `B8.11` | rest9 | Once is curious, twice is cheating. There's no third. | Once is curious, twice is cheating, there's no third. | not needed | passed |
| `B9.01` | rest9 | Hey, hey! Hands out of the pot. | Hey, hey, hands out of the pot! | not needed | passed |
| `B9.04` | rest9 | New guy, I like you. Don't make me stop. | New guy? I like you. Don't make me stop. | not needed | passed |
| `B9.07` | rest9 | That's mine, I counted it. | That's mine. I counted it. | not needed | passed |
| `B9.09` | rest9 | You're robbing me? In my bar? While I'm sitting here? | You're robbing me? In my bar? While I'm sitting here? | not needed | passed |
| `B9.11` | rest9 | Buddy! I need that! That's all I got till Friday! | Buddy, I need that. That's all I got till Friday. | not needed | passed |
| `B10.01` | rest9 | Not your turn, new guy. | Not your turn, new guy. | not needed | passed |
| `B11.02` | rest9 | Flush beats a straight. Saved you some time. | Flush beats a straight, saved you some time. | not needed | passed |
| `B11.05` | rest9 | You got somewhere to be, new guy? | You got somewhere to be, new guy? | not needed | passed |
| `B12.19` | rest9 | No keys? Then it's good night, new guy. | No keys? Then it's good night, new guy. | not needed | passed |
| `B12.22` | rest9 | Look who found some money. | Look who found some money! | not needed | passed |
| `C1.01` | rest9 | That's the good stuff. Well, that's the stuff. | That's the good stuff. Well, that's the stuff. | not needed | passed |
| `C1.03` | rest9 | Pace yourself. | Pace yourself. | not needed | passed |
| `C1.07` | rest9 | Glass! We're not animals. We're mostly not animals. | Glass. We're not animals. We're mostly not animals. | not needed | passed |
| `C2.01` | rest9 | Help yourself, it's on the house. I'm the house, you're welcome. | Help yourself, it's on the house. I'm the house, you're welcome. | not needed | passed |
| `C2.09` | rest9 | Little more... little more... I'll say when. When! | Little more, little more, I'll say when, when! | not needed | passed |
| `C2.10` | rest9 | Obliged. | obliged. | not needed | passed |
| `C2.12` | rest9 | Thanks, pal! See, this is why I brought him. | Thanks, pal. See, this is why I brought him. | not needed | passed |
| `C3.06` | rest9 | To your health. You'll need it. | To your health, you'll need it. | not needed | passed |
| `C4.03` | rest9 | Those are for paying customers. Go ahead. | Those are for paying customers. Go ahead. | not needed | passed |
| `C4.04` | rest9 | Opener's on the crate. | Openers on the crate. | not needed | passed |
| `C5.02` | rest9 | Ohh! Man down! | Oh, man down! | not needed | passed |
| `C5.04` | rest9 | My drink! That was a full... that was half a drink! | My drink! That was a full, that was half a drink! | not needed | passed |
| `C5.05` | rest9 | You'll pour me another. | You'll pour me another. | not needed | passed |
| `C5.06` | rest9 | The jacket! Did it get the jacket? We're good, we're good. | The jacket! Did it get the jacket? We're good. We're good. | not needed | passed |
| `C6.07` | rest9 | Don't. | Don't. | not needed | passed |
| `C6.09` | rest9 | That's two, I'm counting. | That's two. I'm camping. | That's two. I'm counting. | passed |
| `C6.10` | rest9 | Thanks. | Thanks. | not needed | passed |
| `C6.11` | rest9 | Hey! Okay, you asked for it. | Hey! Okay, you asked for it! | not needed | passed |
| `C7.02` | rest9 | Wrong game, new guy. | Wrong game new guy | not needed | passed |
| `C7.05` | rest9 | Seven, lucky seven! Bet big, pal! | Seven! Lucky seven! Bet big, pal! | not needed | passed |
| `C7.09` | rest9 | I'll get it... I'm not getting it. | I'll get it, I'm not getting it. | not needed | passed |
| `C8.07` | rest9 | It's a lamp, not a toy. | It's a lamp, not a toy. | not needed | passed |
| `C9.01` | rest9 | Careful with that near my hair. There's a lot of hairspray in here. | Careful with that near my hair. There's a lot of hairspray in here | not needed | passed |
| `C9.03` | rest9 | Now that's respect. Kid, take notes. | Now that's respect. Kid, take notes. | not needed | passed |
| `C9.04` | rest9 | I quit. | I quit. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `C10.01` | rest9 | Finally, somebody paying me. | Finally, somebody paying me! | not needed | passed |
| `C10.07` | rest9 | Was that a fold or an assault? | Was that a fold or an assault? | not needed | passed |
| `C10.r01` | rest9 | (no words: a cue or a wordless sound) | HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA | not needed | passed |
| `C11.01` | rest9 | What? | What? | not needed | passed |
| `C11.04` | rest9 | You want a staring contest? I blink for nobody. | You want a staring contest? I blink for nobody. | not needed | passed |
| `C11.05` | rest9 | Damn. | Damn. | not needed | passed |
| `C11.06` | rest9 | Help you? | Help you? | not needed | passed |
| `C11.08` | rest9 | Still looking. | Still looking. | not needed | passed |
| `C11.10` | rest9 | What? Something on my face? Is it the mustache? It's the mustache. | What? Something on my face? Is it the mustache? It's the mustache. | not needed | passed |
| `C11.13` | rest9 | Okay, okay! I got nothing! Stop looking at me! | Okay, okay! I got nothing! Stop looking at me! | not needed | passed |
| `C11.14` | rest9 | Okay, fine! It's a good hand! Happy? | Okay, fine! It's a good hand! Happy? | not needed | passed |
| `C11.15` | rest9 | Kid! Don't tell him! | KID! Don't tell him! | not needed | passed |
| `C12.01` | rest9 | Going somewhere? | Going somewhere? | not needed | passed |
| `C14.07` | rest9 | The jacket. No. | The jacket. No. | not needed | passed |
| `D2.r02` | rest9 | (no words: a cue or a wordless sound) | Ha ha ha ha ha ha | not needed | passed |
| `D3.01` | rest9 | Anyway. | Anyway... | not needed | passed |
| `D3.04` | rest9 | Where was I? | Where was I? | not needed | passed |
| `D3.07` | rest9 | Anyway. | ...anyway. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the second stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `D3.10` | rest9 | Kid, finish the story. | Kid, finish the story. | not needed | passed |
| `D3.23` | rest9 | Pal, you listening? This is the good part. | Pal, you listening? This is the good part! | not needed | passed |
| `D3.24` | rest9 | New guy, eyes up! I'm talking. | New guy, eyes up! I'm talking! | not needed | passed |
| `D4.02` | rest9 | He sends a postcard. Well, he sent one. | He sends a postcard. Well, he sent one. | not needed | passed |
| `D4.03` | rest9 | He didn't get a vote. | He didn't get a vote. | not needed | passed |
| `D4.05` | rest9 | I heard he doesn't even like Florida. | I heard he doesn't even like Florida. | not needed | passed |
| `D5.05` | rest9 | This is nice. This is a nice night. | This is nice. This is a nice night. | not needed | passed |
| `D5.05a` | rest9 | Don't ruin it. | Don't ruin it. | not needed | passed |
| `D5.08` | rest9 | Kid, you're humming. | Ahem, kid, you're humming. | not needed | passed |
| `D5.08a` | rest9 | Sorry. | Sorry. | not needed | passed |
| `E2.01` | rest9 | See the line on the felt? Push one stack past it. That's your ante. | See the line on the felt push one stack past it. That's your auntie | See the line on the felt? Push one stack past it. That's your ante. | passed |
| `E2.02` | rest9 | On you. Knock on the table to check. Push a stack past the line to bet. | on you. Knock on the table to check. Push a stack past the line to bet. | not needed | passed |
| `E2.03` | rest9 | There's a bet. One stack to call, two to raise. Or toss your cards in to fold. | There's a bet. One stack to call, two to raise, or toss your cards into fold. | not needed | passed |
| `E2.04` | rest9 | Pinch the cards you don't want and slide 'em to me, up to three. Love 'em all, keep 'em all. | Pinch the cards you don't want and slide them to me, up to three. Love them all, keep them all. | not needed | passed |
| `E4.07` | rest9 | New guy, same time next week. That wasn't a question. | New guy, same time next week, that wasn't a question. | not needed | passed |
| `E4.08` | rest9 | Here. | Here. | not needed | passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the first stretch kept (kit/addenda/009, M27); named among those to listen to first |
| `E4.09` | rest9 | See that, pal? Vince gave you the peanuts. He never gives anybody the peanuts. | See that, pal? Vince gave you the peanuts. He never gives anybody the peanuts. | not needed | passed |
| `E5.04` | rest9 | Don't you dare. | Hahaha, don't you dare! | not needed | passed |
| `E8.01` | rest9 | Psst, pal — watch the cigar. | Psst, pal, watch the cigar. | not needed | passed |
| `E8.02` | rest9 | When Vince's toothpick stops... I'm just saying. | When Vince's toothpick stops, I'm just saying. | not needed | passed |
| `E9.01` | rest9 | Leaving? With my money? | leaving with my money? | not needed | passed |
| `F1.01` | rest9 | (no words: a cue or a wordless sound) | Heh heh heh. | not needed | passed |
| `F1.02` | rest9 | (no words: a cue or a wordless sound) | Ha ha ha ha! | not needed | passed |
| `F1.03` | rest9 | (no words: a cue or a wordless sound) | HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA | not needed | passed |
| `F1.04` | rest9 | (no words: a cue or a wordless sound) | HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA | not needed | passed |
| `F1.05` | rest9 | (no words: a cue or a wordless sound) | Hahaha | not needed | passed |
| `F1.06` | rest9 | (no words: a cue or a wordless sound) | Ugh! | not needed | passed |
| `F1.07` | rest9 | (no words: a cue or a wordless sound) | Bye! | BAH! | passed |
| `F1.08` | rest9 | (no words: a cue or a wordless sound) | Ahh... | not needed | passed |
| `F1.09` | rest9 | (no words: a cue or a wordless sound) | Ho-ho! | not needed | passed |
| `F1.10` | rest9 | (no words: a cue or a wordless sound) | ahem | not needed | passed |
| `F1.11` | rest9 | (no words: a cue or a wordless sound) | ahem | not needed | passed |
| `F1.12` | rest9 | (no words: a cue or a wordless sound) | Phew | not needed | passed |
| `F1.14` | rest9 | (no words: a cue or a wordless sound) | Ahh... | not needed | passed |
| `F1.16` | rest9 | (no words: a cue or a wordless sound) | Ugh! | not needed | passed |
| `F1.17` | rest9 | (no words: a cue or a wordless sound) | Hmm... | not needed | passed |
| `F1.18` | rest9 | (no words: a cue or a wordless sound) | Hm. | not needed | passed |
| `F1.19` | rest9 | (no words: a cue or a wordless sound) | Hm? | not needed | passed |
| `F1.20` | rest9 | (no words: a cue or a wordless sound) | Hmm | not needed | passed |
| `F1.22` | rest9 | (no words: a cue or a wordless sound) | Ahh... | not needed | passed |
| `F1.23` | rest9 | (no words: a cue or a wordless sound) | Tch. | (nothing) | passed |
| `F1.24` | rest9 | (no words: a cue or a wordless sound) | Huh? | not needed | passed |
| `F1.25` | rest9 | (no words: a cue or a wordless sound) | ahem | not needed | passed |
| `F1.26` | rest9 | (no words: a cue or a wordless sound) | Ha! | not needed | passed |
| `F1.27` | rest9 | (no words: a cue or a wordless sound) | Whew! | not needed | passed |
| `F1.29` | rest9 | (no words: a cue or a wordless sound) | Ugh... | not needed | passed |
| `F1.31` | rest9 | (no words: a cue or a wordless sound) | Hahahaha | not needed | passed |
| `F1.32` | rest9 | (no words: a cue or a wordless sound) | HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA HA | not needed | passed |
| `F1.33` | rest9 | (no words: a cue or a wordless sound) | hahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahah Hahahahah Hahahahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah | not needed | passed |
| `F1.34` | rest9 | (no words: a cue or a wordless sound) | Ha ha ha ha ha ha ha! | not needed | passed |
| `F1.35` | rest9 | (no words: a cue or a wordless sound) | Hahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahah Hahahahah Hahahahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah Hahah | not needed | passed |
| `F1.36` | rest9 | (no words: a cue or a wordless sound) | Ahh... | not needed | passed |
| `F1.37` | rest9 | (no words: a cue or a wordless sound) | Ugh. | not needed | passed |
| `F1.38` | rest9 | (no words: a cue or a wordless sound) | Whew! | not needed | passed |
| `F1.41` | rest9 | (no words: a cue or a wordless sound) | Ugh. | not needed | passed |
| `F1.43` | rest9 | (no words: a cue or a wordless sound) | Pfft | not needed | passed |
| `F1.45` | rest9 | (no words: a cue or a wordless sound) | Ahh. | not needed | passed |
| `F1.46` | rest9 | (no words: a cue or a wordless sound) | Ahh... | not needed | passed |
| `G1.01` | rest9 | House card. Anything on it, I got it under the table. No refunds, no receipts, no questions. | House card. Anything on it? I got it under the table. No refunds, no receipts, no questions. | not needed | passed |
| `G1.02` | rest9 | With what? I don't do credit. Ask the kid. | With what? I don't do credit. As the kid. | With what? I don't do credit. Ask the kid. | passed |
| `G1.03` | rest9 | Another one? What happened to the... no. Don't tell me. | Another one? What happened to the... No, don't tell me. | not needed | passed |
| `G2.01` | rest9 | Funny thing, I found one just like it on the floor. That's the finder's fee. | Funny thing. I found one just like it on the floor. That's the finder's fee. | not needed | passed |
| `G2.02` | rest9 | The first bottle was on the house. This one's on you. | The first bottle was on the house. This one's on you. | not needed | passed |
| `G2.03` | rest9 | Careful with it, that's crystal... it's glass. It's a glass. | Careful with it. That's crystal. It's glass. It's a glass. | not needed | passed |
| `G2.06` | rest9 | Those are the honest ones. The other ones aren't on the card. | Those are the honest ones. The other ones aren't on the card. | not needed | passed |
| `G3.01` | rest9 | Darts — the board's on the wall. I'm not the board. | Darts the board's on the wall. I'm not the board | not needed | passed |
| `G3.04` | rest9 | What did I say? I said I'm not the board! | What did I say? I said I'm not the board! | not needed | passed |
| `G3.05` | rest9 | Like that. | Like that. | not needed | passed |
| `G3.06` | rest9 | Whoa! Watch the face, pal! I meet people with this face! | Whoa! Watch the face, pal! I meet people with this face! | not needed | passed |
| `G3.07` | rest9 | A pinky ball! Pal — over here! I'm open! | A pinkie ball! Pal! Over here! I'm open! | A pinky ball! Pal! Over here! I'm open! | passed |
| `G3.08` | rest9 | Got it! Go long, pal... go medium. You're in a chair. | Got it! Go long, pal. Go medium. You're in a chair. | not needed | passed |
| `G3.09` | rest9 | The head is not a backboard. | The head is not a backboard. | not needed | passed |
| `G3.10` | rest9 | Recess is over. | Recess is over. | not needed | passed |
| `G3.11` | rest9 | Quarters, for the jukebox I don't have. | Quarters for the jukebox. I don't have | not needed | passed |
| `G3.12` | rest9 | Keep it coming, pal! That's laundry money! | Keep it coming, pal! That's laundry money! | not needed | passed |
| `G3.13` | rest9 | No pictures of the back room, or of Vince. He's got a thing about it. | No pictures of the back room, or events, he's got a thing about it. | No pictures of the back room, or of Vince. He's got a thing about it. | passed |
| `G3.14` | rest9 | Hold on, I wasn't ready. Get the good side... they're both the good side. | Hold on, I wasn't ready. Get the good side. They're both the good side. | not needed | passed |
| `G3.15` | rest9 | I'll hold on to that. | Oh, hold on to that. | I'll hold on to that. | passed |
| `G3.16` | rest9 | Did I blink? I blinked. Do another one, I'll do the face. | Did I blink? I blinked. Do another one. I'll do the face. | not needed | passed |
| `G4.03` | rest9 | Ooh, get the back. A little higher... perfect. | Ooh, get the back. A little higher. Perfect. | not needed | passed |
| `G4.04` | rest9 | I'm bald! What's it gonna hold? | I'm bald! What's it gonna hold? | not needed | passed |
| `G4.08` | rest9 | I already had a light. | I already had a light. | not needed | passed |
| `G4.09` | rest9 | I said I quit. | I said I quit. | not needed | passed |
| `G4.15` | rest9 | Fireworks — I never sold you those. We never met. | Fireworks. I never sold you those. We never met. | not needed | passed |
| `G4.20` | rest9 | Buy another. | by another. | Buy another. | passed |
| `G4.21` | rest9 | The extinguisher I sell at cost. I call it insurance. | The extinguisher I sell at cost, I call it insurance. | not needed | passed |
| `G4.22` | rest9 | That was lit. | Phew. That was lit. | not needed | passed |
| `G4.23` | rest9 | Brisk. | Brisk. | not needed | passed |
| `G5.05` | rest9 | Eight months! That was eight months! | Eight months! That was eight months! | not needed | passed |
| `G5.06` | rest9 | Even it up. | Even it up. | not needed | passed |
| `G5.07` | rest9 | That's all I had! That was the whole collection! | That's all I had! That was the whole collection! | not needed | passed |
| `G5.08` | rest9 | There's nothing there! What are you mowing? | There's nothing there! What are you mowing? | not needed | passed |
| `G5.09` | rest9 | No, no, no! Not the hair! I had plans for that hair! | No, no, no! Not the hair! I had plans for that hair! | not needed | passed |
| `G5.10` | rest9 | Hair tonic, works every time... what? Don't look at me like that. | Hairtonic. Works every time. What? Don't look at me like that! | Hair tonic. Works every time. What? Don't look at me like that! | passed |
| `G5.11` | rest9 | It's back! It's back, and it's better than before! Is it better? It's better. | It's back! It's back! And it's better than before! Is it better? It's better! | not needed | passed |
| `G5.12` | rest9 | We're even. | We're even. | not needed | passed |
| `G5.15` | rest9 | Whose deal is it... mine, it's always mine. I just wanted to do that. | Whose deal is it? Mine. It's always mine. I just wanted to do that. | not needed | passed |
| `G5.16` | rest9 | What, is it thinning? Is it thinning? Uncle Sal, is it thinning? | What? Is it thinning? Is it thinning? Uncle Sal, is it thinning? | not needed | passed |
| `G5.17` | rest9 | I have hair. | I have hair. | not needed | passed |
| `H1.01` | rest9 | You get one. That was the one. | You get one, that was the one. | not needed | passed |
| `H1.02` | rest9 | Feel better? | Feel better? | not needed | passed |
| `H1.03` | rest9 | Ow! What did I do... what did I do this time? | Ow! What did I do? What did I do this time? | not needed | passed |
| `H1.04` | rest9 | Hey! We settle things with cards in here. That's why there's cards! | Hey! We settle things with cards in here. That's why there's cards! | not needed | passed |
| `H1.05` | rest9 | Slow. | Slow | not needed | passed |
| `H1.06` | rest9 | He swung at me! I ducked! Did everybody see me duck? | He swung at me! I ducked! Did everybody see me duck? | not needed | passed |
| `H1.07` | rest9 | Yeah, yeah, I like you too. Play cards. | Yeah, yeah, I like you too. Play cards! | not needed | passed |
| `H1.08` | rest9 | We're not there yet. | We're not there yet. | not needed | passed |
| `H1.09` | rest9 | Thanks, pal, I needed that. | Thanks, pal. I needed that. | not needed | passed |
| `H1.10` | rest9 | Kid, get me a towel... a clean one... forget it. | Kid, get me a towel. A clean one. Forget it. | not needed | passed |
| `H1.11` | rest9 | You missed the glass. | You missed the glass. | not needed | passed |
| `H1.12` | rest9 | Ahh! Cold! Okay, okay. I probably had that coming. | Ah! Cold! Okay, okay. I probably had that coming. | Pfft! Ahh! Cold! Okay, okay. I probably had that coming. | passed |
| `H1.13` | rest9 | Hey, hey, hey! Do you know how long this takes? | Hey, hey, hey! Do you know how long this takes? | not needed | passed |
| `H1.14` | rest9 | Wrong head. | WRONG HEAD | not needed | passed |
| `H1.15` | rest9 | New rule. Nobody touches the hair. | New rule. Nobody touches the hair. | not needed | passed |
| `H1.16` | rest9 | Get your own. The box is right there. | Get your own. The box is right there. | not needed | passed |
| `H1.17` | rest9 | Easy, easy! That's real gold... it's gold colored. | Easy, easy. That's real gold. It's gold-colored. | not needed | passed |
| `H2.01` | rest9 | New guy, I'm a patient man. Ask anybody... don't ask Vince. | New guy, I'm a patient man. Ask anybody. Don't ask Vince. | not needed | passed |
| `H2.02` | rest9 | That's a fine, it's on the card... it's not on the card. It's still a fine. | That's a fine. It's on the card. It's not on the card. It's still a fine. | not needed | passed |
| `H2.03` | rest9 | There's another one. Keep going, new guy, you're my best customer. | There's another one! Keep going, new guy! You're my best customer! | not needed | passed |
| `H2.04` | rest9 | Last time. | Last time. | not needed | passed |
| `H2.05` | rest9 | You get it back after the hand. | You get it back after the hand. | not needed | passed |
| `H2.06` | rest9 | Okay, pal, now I'm getting mad. I'm serious. This is my serious face. | Okay, pal. Now I'm getting mad. I'm serious. This is my serious face. | not needed | passed |
| `H2.07` | rest9 | Ha! How do you like it... sorry. You okay? | Ha! How do you like it? Sorry. You okay? | not needed | passed |
| `H2.08` | rest9 | And I'll do it again... please don't make me do it again. | And I'll do it again. Please don't make me do it again. | not needed | passed |
| `D2.01` | weather | Did I ever tell you guys I dated the weather girl? Channel nine. | Did I ever tell you guys I dated the Weather Girl? Channel 9! | not needed | passed |
| `D2.03` | weather | True story, six weeks. And when she pointed at the map on TV? That was a signal — for me. | True story six weeks and when she pointed at the map on TV, that was a signal for me | not needed | passed |
| `D2.05` | weather | Like if she pointed at the coast, that meant she was thinking about me. | Like if she pointed at the coast, that meant she was thinking about me. | not needed | passed |
| `D2.06` | weather | Kid, she pointed at the coast because that's where the rain was. | Kid, she pointed at the coast because that's where the rain was. | not needed | passed |
| `D2.07` | weather | That's what she wanted the public to think. | That's what she wanted the public to think. | not needed | passed |
| `D2.08` | weather | Why'd it end? | Why did it end? | Why'd it end? | passed |
| `D2.09` | weather | She got transferred. She cried on the air. They said it was allergies. | She got transferred. She cried on the air. They said it was allergies. | not needed | passed |
| `D2.11` | weather | You're an idiot. | You're an idiot. | not needed | passed |
| `D2.12` | weather | I got it on tape! I'll bring the tape! | I got it on tape! I'll bring the tape! | not needed | passed |
| `D2.r01` | weather | (no words: a cue or a wordless sound) | Whew. | not needed | passed |
