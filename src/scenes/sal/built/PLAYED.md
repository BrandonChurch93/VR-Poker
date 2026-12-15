# What plays what: the game and Sal's body file

Made by `npm run sal:played` (src/scenes/sal/built/played.tool.ts). Do not edit by hand: run the tool.
Read: the body's file (143 performances; its bytes and sha256 are not kept here, so a new body with the same performances and words gives the same table), and its record beside it; parts/PARTS.json; src/scenes/sal/puppet/actions.ts; src/scenes/sal/parts.ts.

The rule (src/scenes/sal/built/played.ts): parts.ts names the part of a puppet action; the file names its
performances `<part>.<number>`; where the puppet has as many variants as the file has performances, variant
v plays number v + 1; an action that began with a line whose act it is plays `sal.act.<line>.1`. Where the
puppet has one of an action and the file has several, it is not ruled which: the row stays UNKNOWN and number 1
plays until it is ruled (the lead, Dec 2, 2026). Anything else is UNKNOWN (no word says which) or NONE (nothing
to play): he then holds the home pose, step 0 of `sal.action.idle-at-the-table.1`. Nothing is guessed.

Counts: 156 rows of the game: 61 PLAYS (6 of them the live layer, no performance), 22 UNKNOWN (15 of them play number 1 until ruled), 73 NONE. 143 performances in the file: 50 played, 3 played as number 1 of a row not ruled, 9 built and never started (the other numbers of those rows), 6 with no word which row plays them, 75 that no code starts today.

The length: a performance is played one step of the file each puppet step, from the action's first tick.
If the puppet's action is shorter, the performance is cut where the action ends; if longer, its last step holds.

## A. From the game to the file

| Row of the game | Plays | Performance | Steps in the file | Seconds in the file | Seconds of the puppet's action | The performance's own words (the body's record) | Why |
| --- | --- | --- | --- | --- | --- | --- | --- |
| action idle #0 | UNKNOWN | `sal.action.idle-at-the-table.1` | 44 | 2.93 | 0.30 | idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md) | not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. The first step of number 1 is held (the home pose): the puppet's idle has no end, and the breath on top is the face player's |
| action call the ante #0 | UNKNOWN | `sal.action.call-the-ante.1` | 33 | 2.20 | 0.45 | leans in and pats the felt toward the middle twice with his flat right hand, where the antes go, and holds it there | not ruled which: the puppet has 1 of it, the file has 3 of sal.action.call-the-ante. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action shuffle #0 | PLAYS | `sal.action.shuffle.1` | 60 | 4.00 | 3.80 | overhand: the deck in his left hand, the right lifts packets off and drops them back, four times, then squares it | variant v plays sal.action.shuffle.<v + 1> (3 and 3) |
| action shuffle #1 | PLAYS | `sal.action.shuffle.2` | 74 | 4.93 | 3.80 | riffle on the felt, then squared in his hands: two halves under his hands, thumbs lift and let go, he pushes the halves together, takes the deck up into his left hand, his right hand closes over it and squares it twice, and he sets it back | variant v plays sal.action.shuffle.<v + 1> (3 and 3) |
| action shuffle #2 | PLAYS | `sal.action.shuffle.3` | 53 | 3.53 | 3.80 | a riffle and a cut: he riffles once, lifts the top half out to his right, sets it down and puts the rest on it | variant v plays sal.action.shuffle.<v + 1> (3 and 3) |
| action deal #0 | PLAYS | `sal.action.deal.1` | 63 | 4.20 | 4.80 | Sal's deal: picks up the deck, one round of four cards (left man, player, right man, himself). The round is played five times for five cards each. | variant v plays sal.action.deal.<v + 1> (3 and 3) |
| action deal #1 | PLAYS | `sal.action.deal.2` | 73 | 4.87 | 4.80 | Sal's deal, slow: he lays each card down flat in front of each man, then squares the deck | variant v plays sal.action.deal.<v + 1> (3 and 3) |
| action deal #2 | PLAYS | `sal.action.deal.3` | 57 | 3.80 | 4.80 | Sal's deal, fast: the deck hand turns to each man and the card is flicked off the top | variant v plays sal.action.deal.<v + 1> (3 and 3) |
| action take a fold #0 | NONE |  |  |  | 0.90 |  | parts.ts names no part for this action |
| action deal the draw #0 | UNKNOWN | `sal.action.deal-the-draw.1` | 62 | 4.13 | 1.35 | the draw, flicked: two cards to the man on his left, one to the player, then his own | not ruled which: the puppet has 1 of it, the file has 3 of sal.action.deal-the-draw. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action dealer draws #0 | UNKNOWN | `sal.action.deal-the-draw.1` | 62 | 4.13 | 1.35 | the draw, flicked: two cards to the man on his left, one to the player, then his own | not ruled which: the puppet has 1 of it, the file has 3 of sal.action.deal-the-draw. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action call for the cards #0 | NONE |  |  |  | 0.90 |  | parts.ts names no part for this action |
| action read a hand #0 | NONE |  |  |  | 0.90 |  | parts.ts names no part for this action |
| action push the pot #0 | PLAYS | `sal.action.push-the-pot.1` | 37 | 2.47 | 2.30 | to the player: both hands come down at the pile's near edge (0.1675 m from the pot's middle, Sal's side) and press it away from him | variant v plays sal.action.push-the-pot.<v + 1> (3 and 3) |
| action push the pot #1 | PLAYS | `sal.action.push-the-pot.2` | 38 | 2.53 | 2.30 | to the man on his left: his right hand stands at the pile's edge on the side away from that man and sweeps it to his left | variant v plays sal.action.push-the-pot.<v + 1> (3 and 3) |
| action push the pot #2 | PLAYS | `sal.action.push-the-pot.3` | 38 | 2.53 | 2.30 | to the man on his right: his left hand stands at the pile's edge on the side away from that man and sweeps it to his right | variant v plays sal.action.push-the-pot.<v + 1> (3 and 3) |
| action gather the cards #0 | UNKNOWN | `sal.action.pull-in-the-pot.1` | 34 | 2.27 | 1.80 | both arms out, rakes it home | not ruled which: the puppet has 1 of it, the file has 3 of sal.action.pull-in-the-pot. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action slide stacks back #0 | UNKNOWN | `sal.action.push-the-pot.1` | 37 | 2.47 | 0.90 | to the player: both hands come down at the pile's near edge (0.1675 m from the pot's middle, Sal's side) and press it away from him | not ruled which: the puppet has 1 of it, the file has 3 of sal.action.push-the-pot. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action break a roll #0 | NONE |  |  |  | 0.90 |  | parts.ts names no part for this action |
| action offer the keys hand #0 | NONE |  |  |  | 1.20 |  | parts.ts names no part for this action |
| action take the keys #0 | NONE |  |  |  | 1.20 |  | parts.ts names no part for this action |
| action take the money #0 | NONE |  |  |  | 0.90 |  | parts.ts names no part for this action |
| action nudge #0 | NONE |  |  |  | 0.80 |  | parts.ts names no part for this action |
| action wave it back #0 | NONE |  |  |  | 0.80 |  | parts.ts names no part for this action |
| action ante #0 | PLAYS | `sal.action.push-a-bet.1` | 36 | 2.40 | 0.90 | takes a stack and pushes it over the line | variant v plays sal.action.push-a-bet.<v + 1> (3 and 3) |
| action ante #1 | PLAYS | `sal.action.push-a-bet.2` | 35 | 2.33 | 0.90 | lifts the chips and tosses them in | variant v plays sal.action.push-a-bet.<v + 1> (3 and 3) |
| action ante #2 | PLAYS | `sal.action.push-a-bet.3` | 52 | 3.47 | 0.90 | pushes two stacks, one after the other | variant v plays sal.action.push-a-bet.<v + 1> (3 and 3) |
| action push a bet #0 | PLAYS | `sal.action.push-a-bet.1` | 36 | 2.40 | 0.90 | takes a stack and pushes it over the line | variant v plays sal.action.push-a-bet.<v + 1> (3 and 3) |
| action push a bet #1 | PLAYS | `sal.action.push-a-bet.2` | 35 | 2.33 | 0.90 | lifts the chips and tosses them in | variant v plays sal.action.push-a-bet.<v + 1> (3 and 3) |
| action push a bet #2 | PLAYS | `sal.action.push-a-bet.3` | 52 | 3.47 | 0.90 | pushes two stacks, one after the other | variant v plays sal.action.push-a-bet.<v + 1> (3 and 3) |
| action call #0 | PLAYS | `sal.action.call.1` | 36 | 2.40 | 0.90 | sets the chips down short of the line and taps them | variant v plays sal.action.call.<v + 1> (3 and 3) |
| action call #1 | PLAYS | `sal.action.call.2` | 42 | 2.80 | 0.90 | raps the table twice with his knuckles, then pays | variant v plays sal.action.call.<v + 1> (3 and 3) |
| action call #2 | PLAYS | `sal.action.call.3` | 39 | 2.60 | 0.90 | tosses the chips in without leaning | variant v plays sal.action.call.<v + 1> (3 and 3) |
| action raise #0 | PLAYS | `sal.action.raise.1` | 46 | 3.07 | 0.95 | pushes a stack far over the line and points at it | variant v plays sal.action.raise.<v + 1> (3 and 3) |
| action raise #1 | PLAYS | `sal.action.raise.2` | 55 | 3.67 | 0.95 | calls, holds, then pushes more | variant v plays sal.action.raise.<v + 1> (3 and 3) |
| action raise #2 | PLAYS | `sal.action.raise.3` | 48 | 3.20 | 0.95 | tosses chips in, then a second handful | variant v plays sal.action.raise.<v + 1> (3 and 3) |
| action match the keys #0 | UNKNOWN | `sal.action.push-a-bet.1` | 36 | 2.40 | 0.90 | takes a stack and pushes it over the line | not ruled which: the puppet has 1 of it, the file has 3 of sal.action.push-a-bet. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action top up #0 | PLAYS | `sal.action.top-up-his-money.1` | 40 | 2.67 | 0.90 | his right hand goes into his jacket, comes out with the notes and lays them on his money | one in the puppet, one in the file |
| action take stacks back #0 | UNKNOWN | `sal.action.pull-in-the-pot.1` | 34 | 2.27 | 0.90 | both arms out, rakes it home | not ruled which: the puppet has 1 of it, the file has 3 of sal.action.pull-in-the-pot. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action look at his cards #0 | PLAYS | `sal.action.look-at-his-cards.1` | 53 | 3.53 | 1.35 | lifts the fan and reads it | variant v plays sal.action.look-at-his-cards.<v + 1> (3 and 3) |
| action look at his cards #1 | PLAYS | `sal.action.look-at-his-cards.2` | 40 | 2.67 | 1.35 | cards flat on the table: cups them and lifts their edge | variant v plays sal.action.look-at-his-cards.<v + 1> (3 and 3) |
| action look at his cards #2 | PLAYS | `sal.action.look-at-his-cards.3` | 53 | 3.53 | 1.35 | leans back with the fan, a second glance | variant v plays sal.action.look-at-his-cards.<v + 1> (3 and 3) |
| action knock #0 | PLAYS | `sal.action.check.1` | 29 | 1.93 | 0.70 | raps the table twice with his knuckles | the puppet has 3 of it, the file has one of sal.action.check: that one plays for each (B520) |
| action knock #1 | PLAYS | `sal.action.check.1` | 29 | 1.93 | 0.70 | raps the table twice with his knuckles | the puppet has 3 of it, the file has one of sal.action.check: that one plays for each (B520) |
| action knock #2 | PLAYS | `sal.action.check.1` | 29 | 1.93 | 0.70 | raps the table twice with his knuckles | the puppet has 3 of it, the file has one of sal.action.check: that one plays for each (B520) |
| action fold #0 | PLAYS | `sal.action.fold.1` | 33 | 2.20 | 0.85 | flicks the fan onto the discards | variant v plays sal.action.fold.<v + 1> (3 and 3) |
| action fold #1 | PLAYS | `sal.action.fold.2` | 36 | 2.40 | 0.85 | lays the cards down and shoves them away | variant v plays sal.action.fold.<v + 1> (3 and 3) |
| action fold #2 | PLAYS | `sal.action.fold.3` | 38 | 2.53 | 0.85 | drops the cards and opens both palms | variant v plays sal.action.fold.<v + 1> (3 and 3) |
| action ask for cards #0 | PLAYS | `sal.action.ask-for-cards.1` | 40 | 2.67 | 0.90 | holds up two fingers | variant v plays sal.action.ask-for-cards.<v + 1> (3 and 3) |
| action ask for cards #1 | PLAYS | `sal.action.ask-for-cards.2` | 40 | 2.67 | 0.90 | taps the table by his cards twice | variant v plays sal.action.ask-for-cards.<v + 1> (3 and 3) |
| action ask for cards #2 | PLAYS | `sal.action.ask-for-cards.3` | 44 | 2.93 | 0.90 | beckons with an open palm | variant v plays sal.action.ask-for-cards.<v + 1> (3 and 3) |
| action show his cards #0 | UNKNOWN |  |  |  | 1.20 |  | the puppet has 3 of it, the file has one of sal.action.show-his-cards. It waits: the table lays his cards down on the action's first ticks and the action lasts 18 puppet steps, and the performance lays them at its step 25 of 45, so he would lift and turn an empty hand before his mouth (MEASURED Dec 15, 2026). It takes his fan riding his left hold to that step (the table's) and the action lasting the performance (the night's pace). He holds the home pose |
| action show his cards #1 | UNKNOWN |  |  |  | 1.20 |  | the puppet has 3 of it, the file has one of sal.action.show-his-cards. It waits: the table lays his cards down on the action's first ticks and the action lasts 18 puppet steps, and the performance lays them at its step 25 of 45, so he would lift and turn an empty hand before his mouth (MEASURED Dec 15, 2026). It takes his fan riding his left hold to that step (the table's) and the action lasting the performance (the night's pace). He holds the home pose |
| action show his cards #2 | UNKNOWN |  |  |  | 1.20 |  | the puppet has 3 of it, the file has one of sal.action.show-his-cards. It waits: the table lays his cards down on the action's first ticks and the action lasts 18 puppet steps, and the performance lays them at its step 25 of 45, so he would lift and turn an empty hand before his mouth (MEASURED Dec 15, 2026). It takes his fan riding his left hold to that step (the table's) and the action lasting the performance (the night's pace). He holds the home pose |
| action pull in the pot #0 | PLAYS | `sal.action.pull-in-the-pot.1` | 34 | 2.27 | 1.80 | both arms out, rakes it home | variant v plays sal.action.pull-in-the-pot.<v + 1> (3 and 3) |
| action pull in the pot #1 | PLAYS | `sal.action.pull-in-the-pot.2` | 43 | 2.87 | 1.80 | one arm, two pulls | variant v plays sal.action.pull-in-the-pot.<v + 1> (3 and 3) |
| action pull in the pot #2 | PLAYS | `sal.action.pull-in-the-pot.3` | 44 | 2.93 | 1.80 | both arms, rakes it home and pats the pile | variant v plays sal.action.pull-in-the-pot.<v + 1> (3 and 3) |
| action laugh #0 | PLAYS | `sal.action.laugh.1` | 43 | 2.87 | 1.60 | throws himself back and rocks, slaps the table (no shoulder pulse of its own: the scene adds one beat for each pulse of the face, body.json laughBeat; the lead's ruling of Dec 2, 3:04 PM MT) | variant v plays sal.action.laugh.<v + 1> (3 and 3) |
| action laugh #1 | PLAYS | `sal.action.laugh.2` | 49 | 3.27 | 1.60 | doubles over the table and rocks, two slaps (no shoulder pulse of its own: the scene adds the beat, body.json laughBeat) | variant v plays sal.action.laugh.<v + 1> (3 and 3) |
| action laugh #2 | PLAYS | `sal.action.laugh.3` | 39 | 2.60 | 1.60 | rocks from side to side with his right hand on his belly (no shoulder pulse of its own: the scene adds the beat, body.json laughBeat) | variant v plays sal.action.laugh.<v + 1> (3 and 3) |
| action lean back #0 | PLAYS | `sal.action.lean-back.1` | 42 | 2.80 | 1.50 | leans back, hands at the table's edge | variant v plays sal.action.lean-back.<v + 1> (3 and 3) |
| action lean back #1 | PLAYS | `sal.action.lean-back.2` | 49 | 3.27 | 1.50 | leans back, hands on his belly | variant v plays sal.action.lean-back.<v + 1> (3 and 3) |
| action lean back #2 | PLAYS | `sal.action.lean-back.3` | 44 | 2.93 | 1.50 | leans back, his right hand at his lapel | variant v plays sal.action.lean-back.<v + 1> (3 and 3) |
| action lean in #0 | UNKNOWN | `sal.action.look-at-the-player.1` | 36 | 2.40 | 1.00 | leans in across the table (the body's part; the head is aimed live) | not ruled which: the puppet has 1 of it, the file has 3 of sal.action.look-at-the-player. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action nod #0 | NONE |  |  |  | 0.80 |  | parts.ts names no part for this action |
| action good night #0 | NONE |  |  |  | 2.00 |  | parts.ts names no part for this action |
| action sip #0 | PLAYS | `sal.action.sip.1` | 63 | 4.20 | 2.20 | lays his cards down, takes the glass and takes the cigar out, a sip, holds the glass before his chest a moment, puts both back, takes his cards | variant v plays sal.action.sip.<v + 1> (3 and 3) |
| action sip #1 | PLAYS | `sal.action.sip.2` | 75 | 5.00 | 2.20 | cigar out, swirls the glass, then a long sip | variant v plays sal.action.sip.<v + 1> (3 and 3) |
| action sip #2 | PLAYS | `sal.action.sip.3` | 58 | 3.87 | 2.20 | cigar out, a quick one: the glass up and he throws it back, his trunk going back with it | variant v plays sal.action.sip.<v + 1> (3 and 3) |
| action puff his cigar #0 | PLAYS | `sal.action.idle-at-the-table.1` | 44 | 2.93 | 2.00 | idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md) | explicitly mapped to sal.action.idle-at-the-table.1 (actions.json shows: ["puff his cigar"]) |
| action puff his cigar #1 | PLAYS | `sal.action.idle-at-the-table.4` | 54 | 3.60 | 2.00 | idle: a long deep puff on the cigar (kit/14-FACES.md: "puffs are a face and chest action"): he sits up as he draws, his chest and both shoulders rise high and hold, then he lets it out forward and low; his hands stay at home and the cigar stays in his mouth (the puff itself is the face's). Slower than his tell (kit/02-SUBJECT.md: "He puffs faster when he is bluffing") | explicitly mapped to sal.action.idle-at-the-table.4 (actions.json shows: ["puff his cigar"]) |
| action puff his cigar #2 | PLAYS | `sal.action.idle-at-the-table.5` | 46 | 3.07 | 2.00 | idle: two slow puffs with a turn (kit/14-FACES.md: "puffs are a face and chest action"; "One cigar in the corner of his mouth"): his trunk turns a little and his right shoulder rises with each draw, a long one and a shorter one; his hands stay at home and the cigar stays in his mouth (the puff itself is the face's). Each draw is held 8 steps or more; in his tell a draw is held 2 (kit/02-SUBJECT.md: "He puffs faster when he is bluffing") | explicitly mapped to sal.action.idle-at-the-table.5 (actions.json shows: ["puff his cigar"]) |
| action square the deck #0 | UNKNOWN | `sal.action.idle-at-the-table.1` | 44 | 2.93 | 1.20 | idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md) | not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action shoot his cuffs #0 | UNKNOWN | `sal.action.idle-at-the-table.1` | 44 | 2.93 | 1.60 | idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md) | not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action smooth his jacket #0 | UNKNOWN | `sal.action.idle-at-the-table.1` | 44 | 2.93 | 1.60 | idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md) | not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action fix his hair #0 | UNKNOWN |  |  |  | 1.40 |  | the puppet has 3 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. He holds the home pose |
| action fix his hair #1 | UNKNOWN |  |  |  | 1.40 |  | the puppet has 3 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. He holds the home pose |
| action fix his hair #2 | UNKNOWN |  |  |  | 1.40 |  | the puppet has 3 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. He holds the home pose |
| action play with his chain #0 | UNKNOWN | `sal.action.idle-at-the-table.1` | 44 | 2.93 | 1.60 | idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md) | not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action drum the rail #0 | UNKNOWN | `sal.action.idle-at-the-table.1` | 44 | 2.93 | 1.20 | idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md) | not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action eat a peanut #0 | UNKNOWN | `sal.action.idle-at-the-table.1` | 44 | 2.93 | 1.80 | idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md) | not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled |
| action serve #0 | NONE |  |  |  | 4.00 |  | parts.ts names no part for this action |
| look look at the player #0 | PLAYS |  |  |  |  |  | the live layer, no performance. A look is not an action of the puppet: it writes lookPoint, lookFromPoint and lookSince (src/scenes/sal/puppet/system.ts:377); faceAt reads them (src/faces/live.ts:605) and gives the head's and the eyes' turn; the built man lays them on each frame: faceAt src/scenes/sal/built/man.ts:2171, applyFace (the eyes) src/scenes/sal/built/man.ts:2412, applyBody (the bones neck and head) src/scenes/sal/built/man.ts:2447, and face.shoulders.yaw on the bone chest src/scenes/sal/built/man.ts:2456. The puppet's way of turning (variant 0) changes nothing on the built man. The file has 3 of sal.action.look-at-the-player, each a move of the trunk of its own: no code starts one today |
| look look at the player #1 | PLAYS |  |  |  |  |  | the live layer, no performance. A look is not an action of the puppet: it writes lookPoint, lookFromPoint and lookSince (src/scenes/sal/puppet/system.ts:377); faceAt reads them (src/faces/live.ts:605) and gives the head's and the eyes' turn; the built man lays them on each frame: faceAt src/scenes/sal/built/man.ts:2171, applyFace (the eyes) src/scenes/sal/built/man.ts:2412, applyBody (the bones neck and head) src/scenes/sal/built/man.ts:2447, and face.shoulders.yaw on the bone chest src/scenes/sal/built/man.ts:2456. The puppet's way of turning (variant 1) changes nothing on the built man. The file has 3 of sal.action.look-at-the-player, each a move of the trunk of its own: no code starts one today |
| look look at the player #2 | PLAYS |  |  |  |  |  | the live layer, no performance. A look is not an action of the puppet: it writes lookPoint, lookFromPoint and lookSince (src/scenes/sal/puppet/system.ts:377); faceAt reads them (src/faces/live.ts:605) and gives the head's and the eyes' turn; the built man lays them on each frame: faceAt src/scenes/sal/built/man.ts:2171, applyFace (the eyes) src/scenes/sal/built/man.ts:2412, applyBody (the bones neck and head) src/scenes/sal/built/man.ts:2447, and face.shoulders.yaw on the bone chest src/scenes/sal/built/man.ts:2456. The puppet's way of turning (variant 2) changes nothing on the built man. The file has 3 of sal.action.look-at-the-player, each a move of the trunk of its own: no code starts one today |
| look look at another man #0 | PLAYS |  |  |  |  |  | the live layer, no performance. A look is not an action of the puppet: it writes lookPoint, lookFromPoint and lookSince (src/scenes/sal/puppet/system.ts:377); faceAt reads them (src/faces/live.ts:605) and gives the head's and the eyes' turn; the built man lays them on each frame: faceAt src/scenes/sal/built/man.ts:2171, applyFace (the eyes) src/scenes/sal/built/man.ts:2412, applyBody (the bones neck and head) src/scenes/sal/built/man.ts:2447, and face.shoulders.yaw on the bone chest src/scenes/sal/built/man.ts:2456. The puppet's way of turning (variant 0) changes nothing on the built man. The file has 3 of sal.action.look-at-another-man, each a move of the trunk of its own: no code starts one today |
| look look at another man #1 | PLAYS |  |  |  |  |  | the live layer, no performance. A look is not an action of the puppet: it writes lookPoint, lookFromPoint and lookSince (src/scenes/sal/puppet/system.ts:377); faceAt reads them (src/faces/live.ts:605) and gives the head's and the eyes' turn; the built man lays them on each frame: faceAt src/scenes/sal/built/man.ts:2171, applyFace (the eyes) src/scenes/sal/built/man.ts:2412, applyBody (the bones neck and head) src/scenes/sal/built/man.ts:2447, and face.shoulders.yaw on the bone chest src/scenes/sal/built/man.ts:2456. The puppet's way of turning (variant 1) changes nothing on the built man. The file has 3 of sal.action.look-at-another-man, each a move of the trunk of its own: no code starts one today |
| look look at another man #2 | PLAYS |  |  |  |  |  | the live layer, no performance. A look is not an action of the puppet: it writes lookPoint, lookFromPoint and lookSince (src/scenes/sal/puppet/system.ts:377); faceAt reads them (src/faces/live.ts:605) and gives the head's and the eyes' turn; the built man lays them on each frame: faceAt src/scenes/sal/built/man.ts:2171, applyFace (the eyes) src/scenes/sal/built/man.ts:2412, applyBody (the bones neck and head) src/scenes/sal/built/man.ts:2447, and face.shoulders.yaw on the bone chest src/scenes/sal/built/man.ts:2456. The puppet's way of turning (variant 2) changes nothing on the built man. The file has 3 of sal.action.look-at-another-man, each a move of the trunk of its own: no code starts one today |
| tell sal_puffs_faster | UNKNOWN |  |  |  |  |  | a tell starts no action. The kit's word (kit/02-SUBJECT.md:51): "He puffs faster when he is bluffing". In the code it is the word sal_puffs_faster in world.men.Sal.tells (src/game/game.ts:1239), which makes his business come sooner (src/scenes/sal/puppet/system.ts:985, src/scenes/sal/character.ts:16) and the face's puff beats shorter (src/faces/CONTRACT.md:153). The file has 1 of sal.action.his-tell. Performances whose own words have "bluff" or "tell": sal.action.idle-at-the-table.4: "idle: a long deep puff on the cigar (kit/14-FACES.md: "puffs are a face and chest action"): he sits up as he draws, his chest and both shoulders rise high and hold, then he lets it out forward and low; his hands stay at home and the cigar stays in his mouth (the puff itself is the face's). Slower than his tell (kit/02-SUBJECT.md: "He puffs faster when he is bluffing")"; sal.action.idle-at-the-table.5: "idle: two slow puffs with a turn (kit/14-FACES.md: "puffs are a face and chest action"; "One cigar in the corner of his mouth"): his trunk turns a little and his right shoulder rises with each draw, a long one and a shorter one; his hands stay at home and the cigar stays in his mouth (the puff itself is the face's). Each draw is held 8 steps or more; in his tell a draw is held 2 (kit/02-SUBJECT.md: "He puffs faster when he is bluffing")"; sal.action.his-tell.1: "his tell (he puffs faster when he is bluffing): the body's share is the small rise of his shoulders with each of four quick puffs; the puff itself is the face's". Looked for a line of code that starts sal.action.his-tell: found none, so no code starts it today |
| act A9.13 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act A11.07 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act B5.01 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act C2.09 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act C6.02 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act C6.20 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act C8.02 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act C8.04 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act C9.03 | PLAYS | `sal.act.C9.03.1` | 30 | 2.00 |  | he leans in | parts.ts, ACTS: the line starts "lean in" when he is free; that action then plays the act's own performance |
| act C11.01 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act C11.04 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act C11.05 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act D1.20 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act D1.58 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act D2.10 | PLAYS | `sal.act.D2.10.1` | 44 | 2.93 |  | a big laugh first: thrown back and rocking, then over the table and a slap (no shoulder pulse of its own: the scene adds the beat, body.json laughBeat) | parts.ts, ACTS: the line starts "laugh" when he is free; that action then plays the act's own performance |
| act D2.34 | PLAYS | `sal.act.D2.34.1` | 33 | 2.20 |  | leaning in: a quick lean over the table, held long | parts.ts, ACTS: the line starts "lean in" when he is free; that action then plays the act's own performance |
| act D2.38 | PLAYS | `sal.act.D2.38.1` | 40 | 2.67 |  | laughing: rocks over the table four times (no shoulder pulse of its own: the scene adds the beat, body.json laughBeat) | parts.ts, ACTS: the line starts "laugh" when he is free; that action then plays the act's own performance |
| act E2.01 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act E5.04 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act E8.06 | PLAYS | `sal.act.E8.06.1` | 32 | 2.13 |  | he puffs: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md; the row asks no hand at his face) | parts.ts, ACTS: the line starts "puff his cigar" when he is free; that action then plays the act's own performance |
| act G3.04 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act G3.14 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act G4.08 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act G4.22 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act G5.04 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act G5.07 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act G5.13 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act G5.15 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act H1.04 | PLAYS | `sal.act.H1.04.1` | 27 | 1.80 |  | he leans back out of reach, and holds: back and to his own left, turned from the fist, shoulders up, his right hand off the table and open | parts.ts, ACTS: the line starts "lean back" when he is free; that action then plays the act's own performance |
| act H1.10 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act H1.15 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act H1.16 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act H2.02 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| act H2.03 | NONE |  |  |  |  |  | the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one) |
| answer use.lighter.flame.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.darts.hit.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.ball.head.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.ball.hit.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.quarters.hit.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.camera.shot.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.hairspray.spray.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.hairspray.fire.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.firecrackers.single.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.extinguisher.blast.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.clippers.sides.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.clippers.bald.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.clippers.newhair.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.clippers.skin.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.tonic.grow.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer use.tonic.nothing.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.slap.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.fist.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.pat.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.drink.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.hair.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.head.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.peanut.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.cards.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.cash.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.throw.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.cutter.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.grab.cigar.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.grab.glass.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.grab.cards.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer hands.grab.money.sal | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer temper.sal.2 | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |
| answer temper.sal.3 | NONE |  |  |  |  |  | the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with "sip", money_spent with "take the money" |

## B. From the file to the game

| Performance | Steps | Played by | The cigar (cigar.json) | The file's own words |
| --- | --- | --- | --- | --- |
| `sal.action.idle-at-the-table.1` | 44 | action puff his cigar #0 | in his mouth | idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md) |
| `sal.action.idle-at-the-table.2` | 71 | BUILT, NEVER STARTED: number 1 plays for action idle (1 in the puppet); action square the deck (1 in the puppet); action shoot his cuffs (1 in the puppet); action smooth his jacket (1 in the puppet); action fix his hair (3 in the puppet); action play with his chain (1 in the puppet); action drum the rail (1 in the puppet); action eat a peanut (1 in the puppet) | hand R from step 6, mouth from step 50 | idle: takes the cigar out from under it, his palm up at the corner of his mouth, leans across, taps the ash twice towards the ashtray, puts it back, his hand comes away to his right and down |
| `sal.action.idle-at-the-table.3` | 53 | BUILT, NEVER STARTED: number 1 plays for action idle (1 in the puppet); action square the deck (1 in the puppet); action shoot his cuffs (1 in the puppet); action smooth his jacket (1 in the puppet); action fix his hair (3 in the puppet); action play with his chain (1 in the puppet); action drum the rail (1 in the puppet); action eat a peanut (1 in the puppet) | in his mouth | idle: shifts his weight and drums his fingers |
| `sal.action.idle-at-the-table.4` | 54 | action puff his cigar #1 | in his mouth | idle: a long deep puff on the cigar (kit/14-FACES.md: "puffs are a face and chest action"): he sits up as he draws, his chest and both shoulders rise high and hold, then he lets it out forward and low; his hands stay at home and the cigar stays in his mouth (the puff itself is the face's). Slower than his tell (kit/02-SUBJECT.md: "He puffs faster when he is bluffing") |
| `sal.action.idle-at-the-table.5` | 46 | action puff his cigar #2 | in his mouth | idle: two slow puffs with a turn (kit/14-FACES.md: "puffs are a face and chest action"; "One cigar in the corner of his mouth"): his trunk turns a little and his right shoulder rises with each draw, a long one and a shorter one; his hands stay at home and the cigar stays in his mouth (the puff itself is the face's). Each draw is held 8 steps or more; in his tell a draw is held 2 (kit/02-SUBJECT.md: "He puffs faster when he is bluffing") |
| `sal.action.idle-at-the-table.6` | 58 | BUILT, NEVER STARTED: number 1 plays for action idle (1 in the puppet); action square the deck (1 in the puppet); action shoot his cuffs (1 in the puppet); action smooth his jacket (1 in the puppet); action fix his hair (3 in the puppet); action play with his chain (1 in the puppet); action drum the rail (1 in the puppet); action eat a peanut (1 in the puppet) | in his mouth | idle: squares the deck (kit/02-SUBJECT.md, His own things: "The cigar, the ashtray, the deck"): lays his cards down, takes the deck from the felt into his left hand, his right hand closes over it and squares it twice, sets it back, takes his cards |
| `sal.action.look-at-his-cards.1` | 53 | action look at his cards #0 | in his mouth | lifts the fan and reads it |
| `sal.action.look-at-his-cards.2` | 40 | action look at his cards #1 | in his mouth | cards flat on the table: cups them and lifts their edge |
| `sal.action.look-at-his-cards.3` | 53 | action look at his cards #2 | in his mouth | leans back with the fan, a second glance |
| `sal.action.push-a-bet.1` | 36 | action ante #0; action push a bet #0 | in his mouth | takes a stack and pushes it over the line |
| `sal.action.push-a-bet.2` | 35 | action ante #1; action push a bet #1 | in his mouth | lifts the chips and tosses them in |
| `sal.action.push-a-bet.3` | 52 | action ante #2; action push a bet #2 | in his mouth | pushes two stacks, one after the other |
| `sal.action.call.1` | 36 | action call #0 | in his mouth | sets the chips down short of the line and taps them |
| `sal.action.call.2` | 42 | action call #1 | in his mouth | raps the table twice with his knuckles, then pays |
| `sal.action.call.3` | 39 | action call #2 | in his mouth | tosses the chips in without leaning |
| `sal.action.raise.1` | 46 | action raise #0 | in his mouth | pushes a stack far over the line and points at it |
| `sal.action.raise.2` | 55 | action raise #1 | in his mouth | calls, holds, then pushes more |
| `sal.action.raise.3` | 48 | action raise #2 | in his mouth | tosses chips in, then a second handful |
| `sal.action.fold.1` | 33 | action fold #0 | in his mouth | flicks the fan onto the discards |
| `sal.action.fold.2` | 36 | action fold #1 | in his mouth | lays the cards down and shoves them away |
| `sal.action.fold.3` | 38 | action fold #2 | in his mouth | drops the cards and opens both palms |
| `sal.action.ask-for-cards.1` | 40 | action ask for cards #0 | in his mouth | holds up two fingers |
| `sal.action.ask-for-cards.2` | 40 | action ask for cards #1 | in his mouth | taps the table by his cards twice |
| `sal.action.ask-for-cards.3` | 44 | action ask for cards #2 | in his mouth | beckons with an open palm |
| `sal.action.pull-in-the-pot.1` | 34 | action pull in the pot #0 | in his mouth | both arms out, rakes it home |
| `sal.action.pull-in-the-pot.2` | 43 | action pull in the pot #1 | in his mouth | one arm, two pulls |
| `sal.action.pull-in-the-pot.3` | 44 | action pull in the pot #2 | in his mouth | both arms, rakes it home and pats the pile |
| `sal.action.sip.1` | 63 | action sip #0 | hand R from step 12, mouth from step 46 | lays his cards down, takes the glass and takes the cigar out, a sip, holds the glass before his chest a moment, puts both back, takes his cards |
| `sal.action.sip.2` | 75 | action sip #1 | hand R from step 14, mouth from step 59 | cigar out, swirls the glass, then a long sip |
| `sal.action.sip.3` | 58 | action sip #2 | hand R from step 13, mouth from step 45 | cigar out, a quick one: the glass up and he throws it back, his trunk going back with it |
| `sal.action.lean-back.1` | 42 | action lean back #0 | in his mouth | leans back, hands at the table's edge |
| `sal.action.lean-back.2` | 49 | action lean back #1 | in his mouth | leans back, hands on his belly |
| `sal.action.lean-back.3` | 44 | action lean back #2 | in his mouth | leans back, his right hand at his lapel |
| `sal.action.laugh.1` | 43 | action laugh #0 | in his mouth | throws himself back and rocks, slaps the table (no shoulder pulse of its own: the scene adds one beat for each pulse of the face, body.json laughBeat; the lead's ruling of Dec 2, 3:04 PM MT) |
| `sal.action.laugh.2` | 49 | action laugh #1 | in his mouth | doubles over the table and rocks, two slaps (no shoulder pulse of its own: the scene adds the beat, body.json laughBeat) |
| `sal.action.laugh.3` | 39 | action laugh #2 | in his mouth | rocks from side to side with his right hand on his belly (no shoulder pulse of its own: the scene adds the beat, body.json laughBeat) |
| `sal.action.look-at-the-player.1` | 36 | NUMBER 1, not ruled which: action lean in #0 | in his mouth | leans in across the table (the body's part; the head is aimed live) |
| `sal.action.look-at-the-player.2` | 34 | BUILT, NEVER STARTED: number 1 plays for action lean in (1 in the puppet); flagged by a look at the player (parts.ts, look) and by "lean in" | in his mouth | sits back, his shoulders down, and lays his right hand flat on the felt, palm down, and holds so |
| `sal.action.look-at-the-player.3` | 37 | BUILT, NEVER STARTED: number 1 plays for action lean in (1 in the puppet); flagged by a look at the player (parts.ts, look) and by "lean in" | in his mouth | leans in and taps the table |
| `sal.action.look-at-another-man.1` | 36 | UNKNOWN: flagged by a look at another man (parts.ts, look) | in his mouth | turns his chest to the man on his left |
| `sal.action.look-at-another-man.2` | 36 | UNKNOWN: flagged by a look at another man (parts.ts, look) | in his mouth | turns his chest to the man on his right |
| `sal.action.look-at-another-man.3` | 38 | UNKNOWN: flagged by a look at another man (parts.ts, look) | in his mouth | leans on his right forearm towards the man on his right |
| `sal.action.deal.1` | 63 | action deal #0 | in his mouth | Sal's deal: picks up the deck, one round of four cards (left man, player, right man, himself). The round is played five times for five cards each. |
| `sal.action.deal.2` | 73 | action deal #1 | in his mouth | Sal's deal, slow: he lays each card down flat in front of each man, then squares the deck |
| `sal.action.deal.3` | 57 | action deal #2 | in his mouth | Sal's deal, fast: the deck hand turns to each man and the card is flicked off the top |
| `sal.action.shuffle.1` | 60 | action shuffle #0 | in his mouth | overhand: the deck in his left hand, the right lifts packets off and drops them back, four times, then squares it |
| `sal.action.shuffle.2` | 74 | action shuffle #1 | in his mouth | riffle on the felt, then squared in his hands: two halves under his hands, thumbs lift and let go, he pushes the halves together, takes the deck up into his left hand, his right hand closes over it and squares it twice, and he sets it back |
| `sal.action.shuffle.3` | 53 | action shuffle #2 | in his mouth | a riffle and a cut: he riffles once, lifts the top half out to his right, sets it down and puts the rest on it |
| `sal.action.deal-the-draw.1` | 62 | NUMBER 1, not ruled which: action deal the draw #0; action dealer draws #0 | in his mouth | the draw, flicked: two cards to the man on his left, one to the player, then his own |
| `sal.action.deal-the-draw.2` | 66 | BUILT, NEVER STARTED: number 1 plays for action deal the draw (1 in the puppet); action dealer draws (1 in the puppet) | in his mouth | the draw, laid down: one card to the player, two to the man on his right, then his own |
| `sal.action.deal-the-draw.3` | 63 | BUILT, NEVER STARTED: number 1 plays for action deal the draw (1 in the puppet); action dealer draws (1 in the puppet) | in his mouth | the draw, off the deck hand: one card each to the left man, the player and the right man, then two of his own |
| `sal.trial.draw.take-the-deck-up.1` | 12 | NEVER: no code starts it today | in his mouth | TRIAL, a piece of the draw (the lead's M83, way B: the draw as a chain of pieces, not one row): his hand takes the deck from the felt up into his left hand. It ends held in deck_hold; the next piece joins it with no step between |
| `sal.trial.draw.one-card-to-you.1` | 7 | NEVER: no code starts it today | in his mouth | TRIAL, a piece of the draw (M83, way B): one card flicked to the player. It begins and ends in deck_hold and draws no step of its start pose |
| `sal.trial.draw.one-card-to-donnie.1` | 7 | NEVER: no code starts it today | in his mouth | TRIAL, a piece of the draw (M83, way B): one card flicked to the man on his left. It begins and ends in deck_hold and draws no step of its start pose |
| `sal.trial.draw.one-card-to-vince.1` | 7 | NEVER: no code starts it today | in his mouth | TRIAL, a piece of the draw (M83, way B): one card flicked to the man on his right (Vince). It begins and ends in deck_hold and draws no step of its start pose |
| `sal.trial.draw.one-card-to-sal.1` | 7 | NEVER: no code starts it today | in his mouth | TRIAL, a piece of the draw (M83, way B): one card flicked to himself (Sal). It begins and ends in deck_hold and draws no step of its start pose |
| `sal.trial.draw.put-the-deck-down.1` | 12 | NEVER: no code starts it today | in his mouth | TRIAL, a piece of the draw (M83, way B): sets the deck back on the felt from deck_hold to table with no lead step. Also used in Sal's row when Sal draws 0 |
| `sal.trial.draw.sweep-donnie.1` | 15 | NEVER: no code starts it today | in his mouth | TRIAL, a piece of the draw (M83, way B, way (ii)): after putting the deck down, sweeps Donnie's old cards to the discard pile, from table to table with no lead step |
| `sal.trial.draw.sweep-you.1` | 15 | NEVER: no code starts it today | in his mouth | TRIAL, a piece of the draw (M83, way B, way (ii)): after putting the deck down, sweeps the player's old cards from the near side of the pot to the discard pile, from table to table with no lead step |
| `sal.trial.draw.sweep-vince.1` | 15 | NEVER: no code starts it today | in his mouth | TRIAL, a piece of the draw (M83, way B, way (ii)): after putting the deck down, sweeps Vince's old cards toward the discard pile, from table to table with no lead step |
| `sal.trial.draw.sweep-sal.1` | 15 | NEVER: no code starts it today | in his mouth | TRIAL, a piece of the draw (M83, way B, way (ii)): after putting the deck down, sweeps Sal's own old cards to the discard pile, from table to table with no lead step |
| `sal.action.call-the-ante.1` | 33 | NUMBER 1, not ruled which: action call the ante #0 | in his mouth | leans in and pats the felt toward the middle twice with his flat right hand, where the antes go, and holds it there |
| `sal.action.call-the-ante.2` | 40 | BUILT, NEVER STARTED: number 1 plays for action call the ante (1 in the puppet) | in his mouth | raps the table twice with his knuckles and opens a palm to the table |
| `sal.action.call-the-ante.3` | 34 | BUILT, NEVER STARTED: number 1 plays for action call the ante (1 in the puppet) | in his mouth | his finger goes round the table, from the man on his left to the man on his right |
| `sal.action.ante.1` | 33 | NEVER: no code starts it today | in his mouth | pays his own ante (src/game/game.ts `ante_paid`; config game.anteStacks: one stack): pushes one stack over the line with two fingers and taps it once |
| `sal.action.ante.2` | 33 | NEVER: no code starts it today | in his mouth | pays his own ante: lifts one stack between thumb and fingers, holds it over the line and lets it fall |
| `sal.action.ante.3` | 31 | NEVER: no code starts it today | in his mouth | pays his own ante: takes one stack, sits back and flips it in from where he sits |
| `sal.action.match-the-keys.1` | 42 | NEVER: no code starts it today | in his mouth | matches the keys (kit/02-SUBJECT.md: "each man puts `game.keysMatchStacks` stacks in the middle against the keys"; the config says 5): lays his cards down, takes his stacks in both hands, pushes them over the line together, opens his hands and leaves the stacks there, takes his cards |
| `sal.action.top-up-his-money.1` | 40 | action top up #0 | in his mouth | his right hand goes into his jacket, comes out with the notes and lays them on his money |
| `sal.action.show-his-cards.1` | 45 | UNKNOWN: action show his cards (3 in the puppet) | in his mouth | lifts the fan, turns its faces to the table and lays it down |
| `sal.action.swap-cards.1` | 47 | UNKNOWN: flagged with "ask for cards" (parts.ts): the puppet has one action for the ask and the swap | in his mouth | picks cards out of his fan with his right hand and lays them face down on the felt |
| `sal.action.check.1` | 29 | action knock #0; action knock #1; action knock #2 | in his mouth | raps the table twice with his knuckles |
| `sal.action.his-tell.1` | 37 | UNKNOWN: flagged when a tell shows (parts.ts, tell) | in his mouth | his tell (he puffs faster when he is bluffing): the body's share is the small rise of his shoulders with each of four quick puffs; the puff itself is the face's |
| `sal.action.push-the-pot.1` | 37 | action push the pot #0 | in his mouth | to the player: both hands come down at the pile's near edge (0.1675 m from the pot's middle, Sal's side) and press it away from him |
| `sal.action.push-the-pot.2` | 38 | action push the pot #1 | in his mouth | to the man on his left: his right hand stands at the pile's edge on the side away from that man and sweeps it to his left |
| `sal.action.push-the-pot.3` | 38 | action push the pot #2 | in his mouth | to the man on his right: his left hand stands at the pile's edge on the side away from that man and sweeps it to his right |
| `sal.act.A9.13.1` | 30 | NEVER: no code starts it today | in his mouth | laying them down: lifts the fan and lays it on the felt |
| `sal.act.A11.07.1` | 30 | NEVER: no code starts it today | in his mouth | he sits back, slow, and holds (the body's part only: which man called is the game's, and where he looks is aimed live) |
| `sal.act.B5.01.1` | 28 | NEVER: no code starts it today | in his mouth | he slides the extra back: his right hand, flat on the felt, slides a card away from him |
| `sal.act.C2.09.1` | 43 | NEVER: no code starts it today | in his mouth | while you pour: his right hand beckons twice, palm up, then goes flat, palm down, at his last word |
| `sal.act.C6.02.1` | 26 | NEVER: no code starts it today | in his mouth | he sits up, his shoulders rise and his right hand opens palm up over the table, held (the row names no move of the body; this is the smallest that carries its how: defensive) |
| `sal.act.C6.20.1` | 57 | NEVER: no code starts it today | in his mouth | studying the glass: his left hand lifts the glass and turns it, sets it down; his right hand stays on the table (the row asks no hand at his face) |
| `sal.act.C8.02.1` | 29 | NEVER: no code starts it today | in his mouth | in the dark: he leans over the table and his right hand shoots out to the near edge of the pot and stays there (his hand does not reach over the pile, as in E5.04; the pile is not moved by it) |
| `sal.act.C8.04.1` | 28 | NEVER: no code starts it today | in his mouth | Donnie is frozen with a hand over the pot: his trunk turns to the man on his right and holds |
| `sal.act.C9.03.1` | 30 | act C9.03 | in his mouth | he leans in |
| `sal.act.C11.01.1` | 24 | NEVER: no code starts it today | in his mouth | after 5 seconds: a short lean toward the player, held (where he looks is aimed live) |
| `sal.act.C11.04.1` | 40 | NEVER: no code starts it today | in his mouth | he stares back: he leans in over the table and holds, long (the stare is the face's) |
| `sal.act.C11.05.1` | 28 | NEVER: no code starts it today | in his mouth | he blinks first: he drops back in his chair and holds (the blink is the face's) |
| `sal.act.D1.20.1` | 23 | NEVER: no code starts it today | in his mouth | Sal and Vince trade a look first: his trunk turns to the man on his left, holds, comes back |
| `sal.act.D1.58.1` | 29 | NEVER: no code starts it today | in his mouth | to the man on his right, mouth full: his chest turns to him and his right hand opens palm up over the table (the chewing is the face's) |
| `sal.act.D2.10.1` | 44 | act D2.10 | in his mouth | a big laugh first: thrown back and rocking, then over the table and a slap (no shoulder pulse of its own: the scene adds the beat, body.json laughBeat) |
| `sal.act.D2.34.1` | 33 | act D2.34 | in his mouth | leaning in: a quick lean over the table, held long |
| `sal.act.D2.38.1` | 40 | act D2.38 | in his mouth | laughing: rocks over the table four times (no shoulder pulse of its own: the scene adds the beat, body.json laughBeat) |
| `sal.act.E2.01.1` | 33 | NEVER: no code starts it today | in his mouth | he points at the line: his right forefinger out towards the bet line, two jabs |
| `sal.act.E5.04.1` | 30 | NEVER: no code starts it today | in his mouth | he covers the pot with both arms: both arms out, the hands at the near side of the pot, held (his hands do not reach past the pile) |
| `sal.act.E8.06.1` | 32 | act E8.06 | in his mouth | he puffs: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md; the row asks no hand at his face) |
| `sal.act.G3.04.1` | 27 | NEVER: no code starts it today | in his mouth | he catches it: his right hand goes up open in front of his chest, under his chin's line, closes and comes down in front of him |
| `sal.act.G3.14.1` | 34 | NEVER: no code starts it today | in his mouth | he turns the other way: his chest turns to his left, then to his right and holds (the head's own turn is the head builder's) |
| `sal.act.G4.08.1` | 27 | NEVER: no code starts it today | in his mouth | sooty: he does not move (the soot and the cigar's glow are the skin's and the room's; a hold in the home pose) |
| `sal.act.G4.22.1` | 27 | NEVER: no code starts it today | in his mouth | frosted white: he does not move (the frost and the cigar gone out are the skin's and the room's; a hold in the home pose) |
| `sal.act.G5.04.1` | 30 | NEVER: no code starts it today | in his mouth | wiping his eyes: the flat of his right hand goes across in front of his eyes and back |
| `sal.act.G5.07.1` | 26 | NEVER: no code starts it today | in his mouth | a hand goes to the side of his head: his right hand goes up round the outside and stands flat beside his head, held |
| `sal.act.G5.13.1` | 32 | NEVER: no code starts it today | in his mouth | both hands go up to it: both hands go up round the outside of his head and stand open at the two sides of its top |
| `sal.act.G5.15.1` | 21 | NEVER: no code starts it today | in his mouth | he tosses his hair back first: the body's share is a quick small lean back with the shoulders up; the toss of the head is the face player's |
| `sal.act.H1.04.1` | 27 | act H1.04 | in his mouth | he leans back out of reach, and holds: back and to his own left, turned from the fist, shoulders up, his right hand off the table and open |
| `sal.act.H1.10.1` | 33 | NEVER: no code starts it today | in his mouth | dripping, he has not moved: a hold in the home pose |
| `sal.act.H1.15.1` | 31 | NEVER: no code starts it today | in his mouth | both hands shielding it (the hair, by the row's when and text): both hands go up round the outside of his head and stand open at the two sides of its top, he pulls back a little |
| `sal.act.H1.16.1` | 24 | NEVER: no code starts it today | in his mouth | he pulls his head back, the cigar in his teeth: a quick lean back, held; the head and the cigar are the face player's |
| `sal.act.H2.02.1` | 29 | NEVER: no code starts it today | in his mouth | STAND-IN (the lead, B108): he takes the money himself: his right hand goes out toward the player's money as far as the near edge of the pile, closes and comes back to him; the player's money is 0.443 m beyond his right hand (MEASURED, REACH.md) |
| `sal.act.H2.03.1` | 40 | NEVER: no code starts it today | in his mouth | STAND-IN (the lead, B108): 2nd time, he takes the money himself: the same reach, then his hand sets it on his own money and lifts and sets it once more, counting |
| `sal.answer.use.lighter.flame.sal.1` | 30 | NEVER: no code starts it today | in his mouth | he leans in to the flame (the act of line C9.03, 'he leans in': the same move) |
| `sal.answer.use.darts.hit.sal.1` | 27 | NEVER: no code starts it today | in his mouth | he catches the dart in front of his chest (the act of line G3.04, 'he catches it': the same move) |
| `sal.answer.use.ball.head.sal.1` | 28 | NEVER: no code starts it today | in his mouth | the ball off his head: he ducks at once, shoulders up, then his right hand goes up round the outside to the top of his head, holds there, and comes back (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line G3.09 that follows names no move) |
| `sal.answer.use.ball.hit.sal.1` | 27 | NEVER: no code starts it today | in his mouth | the ball off him, not caught: he jerks back at once and his right hand comes up open before his chest, too late; then he turns after the ball (kit/13-SHOP.md, section 6: 'The man flinches at once') |
| `sal.answer.use.quarters.hit.sal.1` | 31 | NEVER: no code starts it today | in his mouth | quarters reach him: he turns away to his left at once, his right shoulder to them, shoulders up, his cards lifted; he shakes them off, and looks down at the felt (kit/13-SHOP.md, section 6: 'The man flinches at once') |
| `sal.answer.use.camera.shot.sal.1` | 34 | NEVER: no code starts it today | in his mouth | the flash: he turns one way, then the other (the act of line G3.14, 'he turns his head the other way': the same move) |
| `sal.answer.use.hairspray.spray.sal.1` | 30 | NEVER: no code starts it today | in his mouth | hairspray lands on him: he leans away to his right at once, his face turned from it, his left shoulder up; then his right hand waves the mist off before his chest, twice (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line G4.04 that follows is 'outraged, baffled'). the engine names no hand and no side yet (engine_owner_five, Dec 2, 10:44 AM MT), so it is built from the player's seat: the player's right hand, which reaches Sal's own left |
| `sal.answer.use.hairspray.fire.sal.1` | 34 | NEVER: no code starts it today | in his mouth | the ball of fire reaches him: he throws himself back at once, far, shoulders up, his right hand up open before his chest; he comes back slowly (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line G4.08 that follows is a hold) |
| `sal.answer.use.firecrackers.single.sal.1` | 26 | NEVER: no code starts it today | in his mouth | a firecracker goes off at him: he jolts at once, shoulders high, both hands off the table; then he bends over the table to look where it went off (kit/13-SHOP.md, section 6: 'The man flinches at once') |
| `sal.answer.use.extinguisher.blast.sal.1` | 34 | NEVER: no code starts it today | in his mouth | the blast reaches him: he turns away to his left at once, his right shoulder into it, hunched, his right arm up before his chest, and holds so while it lasts; he comes back slowly (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line G4.22 that follows is a hold) |
| `sal.answer.use.clippers.sides.sal.1` | 26 | NEVER: no code starts it today | in his mouth | a hand goes to the side of his head, round the outside (the act of line G5.07: the same move) |
| `sal.answer.use.clippers.bald.sal.1` | 32 | NEVER: no code starts it today | in his mouth | the clippers on his bald top: he jerks down and to his right at once, shoulders up, then sits up with both palms open (kit/13-SHOP.md, section 6: 'The man flinches at once'; section 6: 'they buzz, slide off and leave no mark'; the line G5.08 that follows is 'baffled, loud') |
| `sal.answer.use.clippers.newhair.sal.1` | 36 | NEVER: no code starts it today | in his mouth | the clippers cut a strip of his new hair: he ducks at once, then both hands go up over the hair, round the outside, and he stays bent over it (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line G5.09 that follows is 'real anguish, pleading') |
| `sal.answer.use.clippers.skin.sal.1` | 28 | NEVER: no code starts it today | in his mouth | the clippers slide off him: he pulls away to his right at once, his left shoulder up and his cards hand lifted between; then he turns to his left to look at them (kit/13-SHOP.md, section 6: 'The man flinches at once'; 'they buzz, slide off and leave no mark'). the engine names no hand and no side yet (engine_owner_five, Dec 2, 10:44 AM MT), so it is built from the player's seat: the player's right hand, which reaches Sal's own left |
| `sal.answer.use.tonic.grow.sal.1` | 32 | NEVER: no code starts it today | in his mouth | both hands go up to the hair, round the outside (the act of line G5.13: the same move) |
| `sal.answer.use.tonic.nothing.sal.1` | 28 | NEVER: no code starts it today | in his mouth | the tonic on his whole new hair: he hunches under the drops at once, then sits back with his right palm turned up to the player (kit/13-SHOP.md, section 5: 'nothing grows; the man still answers') |
| `sal.answer.hands.slap.sal.1` | 33 | NEVER: no code starts it today | in his mouth | a slap on his cheek, built for his own LEFT cheek (the player's right hand): his trunk goes with it at once, to his own right; he holds there, then turns back to the player slowly and a little forward (kit/13-SHOP.md, section 6: 'The man flinches at once'; section 6: 'Light, more insult than injury'; the line H1.01 that follows is 'low, slow, very calm'). the engine names no hand and no side yet (engine_owner_five, Dec 2, 10:44 AM MT), so it is built from the player's seat: the player's right hand, which reaches Sal's own left |
| `sal.answer.hands.fist.sal.1` | 27 | NEVER: no code starts it today | in his mouth | a fast fist: he leans back out of reach, back and to his own left, turned from the fist, his right hand off the table and open (the act of line H1.04: the same move; section 6: 'dodged or blocked') |
| `sal.answer.hands.pat.sal.1` | 32 | NEVER: no code starts it today | in his mouth | a poke or a pat: he looks to the player, then his right hand comes up off the table and waves it off, twice, and goes back (kit/13-SHOP.md, section 6: 'The gentlest; often only a look'; the line H1.07 that follows is 'gruff, waving it off') |
| `sal.answer.hands.drink.sal.1` | 19 | NEVER: no code starts it today | in his mouth | a drink in his face: he holds still (the act of line H1.10, 'dripping, he has not moved': a hold at home) |
| `sal.answer.hands.hair.sal.1` | 31 | NEVER: no code starts it today | in his mouth | both hands shield the hair, round the outside (the act of line H1.15: the same move) |
| `sal.answer.hands.head.sal.1` | 30 | NEVER: no code starts it today | in his mouth | a pat or a rub on his bald head: he sinks under the hand at once, then draws back and to his right, out from under it, slowly, and holds there (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line C14.01 that follows is 'very quiet, very slow') |
| `sal.answer.hands.peanut.sal.1` | 37 | NEVER: no code starts it today | in his mouth | a peanut hits him: a small start at once, then he hunts: he turns to his left, to his right, and leans in to the player (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line C6.03 that follows is 'outraged, hunting, then finds you') |
| `sal.answer.hands.cards.sal.1` | 29 | NEVER: no code starts it today | in his mouth | thrown cards hit him: he jerks back at once, his own cards pulled up to his chest and his right hand up open before it; then he leans in with the right palm turned up over the table (kit/13-SHOP.md, section 6: 'The man flinches at once'; the line C10.07 that follows is 'dry, loud') |
| `sal.answer.hands.cash.sal.1` | 40 | NEVER: no code starts it today | in his mouth | thrown money reaches him: a small flinch, then his right hand goes out flat over it, draws it in to his own money, and he sits back with it (kit/13-SHOP.md, section 6: 'Money the player throws at a man is the man's to keep'; the line C10.01 that follows is 'dry, pleased') |
| `sal.answer.hands.throw.sal.1` | 29 | NEVER: no code starts it today | in his mouth | any other thrown thing reaches him: he turns his right shoulder back from it at once, his left shoulder up and his cards lifted; then he leans in and looks at the player (kit/13-SHOP.md, section 6: 'The man flinches at once') |
| `sal.answer.hands.cutter.sal.1` | 27 | NEVER: no code starts it today | in his mouth | the cutter held to his finger or cigar: he pulls back at once, his right hand closed and drawn up to his chest; then that hand goes out flat and pushes it away (kit/13-SHOP.md, section 6: 'held to a man's finger, cigar or toothpick it stays open, and he pulls back or pushes it away') |
| `sal.answer.hands.grab.cigar.sal.1` | 24 | NEVER: no code starts it today | in his mouth | he pulls his head back, the cigar in his teeth (the act of line H1.16: the same move) |
| `sal.answer.hands.grab.glass.sal.1` | 31 | NEVER: no code starts it today | in his mouth | the player takes hold of his glass: his left hand closes on the glass and holds on (kit/13-SHOP.md, section 6: 'He holds on, pulls back or covers them') |
| `sal.answer.hands.grab.cards.sal.1` | 27 | NEVER: no code starts it today | in his mouth | the player takes hold of his cards: he pulls back at once, then turns to his own left with the cards drawn up against his chest, away from the player, and holds on (kit/13-SHOP.md, section 6: 'He holds on, pulls back or covers them') |
| `sal.answer.hands.grab.money.sal.1` | 25 | NEVER: no code starts it today | in his mouth | the player takes hold of his money: his right hand comes down on his own money and holds on (kit/13-SHOP.md, section 6: 'He holds on, pulls back or covers them') |
| `sal.answer.temper.sal.2.1` | 40 | NEVER: no code starts it today | in his mouth | he warns: he leans in to the player slowly, shoulders set, raises one finger of his right hand over the table toward the player and marks the warning with it twice, holds, and sits back (kit/13-SHOP.md, section 6: 'Then he warns'; the line H2.01 that follows is 'low, even, a warning') |
| `sal.answer.temper.sal.3.1` | 29 | NEVER: no code starts it today | in his mouth | STAND-IN (the lead, B108): he has taken his fine: the reach toward the player's money as far as he can from his chair, and the hand drawn back (the same move as the stand-in of H2.02) |

## C. Plays, but the performance's own words say something else

For the body's builder; not mended here. The tool's test is a count of letters, not a reading: a row is listed when
its name is not the name of the performance's own part, and not one word of four letters or more of the row's name
(cut to its first four letters) is among the performance's own words in the body's record. A row not listed is
not thereby the same thing.

- action gather the cards #0 plays (number 1, not ruled) `sal.action.pull-in-the-pot.1`, whose own words are: "both arms out, rakes it home"
- action slide stacks back #0 plays (number 1, not ruled) `sal.action.push-the-pot.1`, whose own words are: "to the player: both hands come down at the pile's near edge (0.1675 m from the pot's middle, Sal's side) and press it away from him"
- action ante #0 plays `sal.action.push-a-bet.1`, whose own words are: "takes a stack and pushes it over the line"
- action ante #1 plays `sal.action.push-a-bet.2`, whose own words are: "lifts the chips and tosses them in"
- action ante #2 plays `sal.action.push-a-bet.3`, whose own words are: "pushes two stacks, one after the other"
- action match the keys #0 plays (number 1, not ruled) `sal.action.push-a-bet.1`, whose own words are: "takes a stack and pushes it over the line"
- action take stacks back #0 plays (number 1, not ruled) `sal.action.pull-in-the-pot.1`, whose own words are: "both arms out, rakes it home"
- action knock #0 plays `sal.action.check.1`, whose own words are: "raps the table twice with his knuckles"
- action knock #1 plays `sal.action.check.1`, whose own words are: "raps the table twice with his knuckles"
- action knock #2 plays `sal.action.check.1`, whose own words are: "raps the table twice with his knuckles"
- action square the deck #0 plays (number 1, not ruled) `sal.action.idle-at-the-table.1`, whose own words are: "idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md)"
- action shoot his cuffs #0 plays (number 1, not ruled) `sal.action.idle-at-the-table.1`, whose own words are: "idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md)"
- action smooth his jacket #0 plays (number 1, not ruled) `sal.action.idle-at-the-table.1`, whose own words are: "idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md)"
- action play with his chain #0 plays (number 1, not ruled) `sal.action.idle-at-the-table.1`, whose own words are: "idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md)"
- action drum the rail #0 plays (number 1, not ruled) `sal.action.idle-at-the-table.1`, whose own words are: "idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md)"
- action eat a peanut #0 plays (number 1, not ruled) `sal.action.idle-at-the-table.1`, whose own words are: "idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home (the puff itself is the face's, kit/14-FACES.md)"

## D. Built and never started

### No code starts it today: 75

- `sal.trial.draw.take-the-deck-up.1`: no code starts it today
- `sal.trial.draw.one-card-to-you.1`: no code starts it today
- `sal.trial.draw.one-card-to-donnie.1`: no code starts it today
- `sal.trial.draw.one-card-to-vince.1`: no code starts it today
- `sal.trial.draw.one-card-to-sal.1`: no code starts it today
- `sal.trial.draw.put-the-deck-down.1`: no code starts it today
- `sal.trial.draw.sweep-donnie.1`: no code starts it today
- `sal.trial.draw.sweep-you.1`: no code starts it today
- `sal.trial.draw.sweep-vince.1`: no code starts it today
- `sal.trial.draw.sweep-sal.1`: no code starts it today
- `sal.action.ante.1`: no code starts it today
- `sal.action.ante.2`: no code starts it today
- `sal.action.ante.3`: no code starts it today
- `sal.action.match-the-keys.1`: no code starts it today
- `sal.act.A9.13.1`: no code starts it today
- `sal.act.A11.07.1`: no code starts it today
- `sal.act.B5.01.1`: no code starts it today
- `sal.act.C2.09.1`: no code starts it today
- `sal.act.C6.02.1`: no code starts it today
- `sal.act.C6.20.1`: no code starts it today
- `sal.act.C8.02.1`: no code starts it today
- `sal.act.C8.04.1`: no code starts it today
- `sal.act.C11.01.1`: no code starts it today
- `sal.act.C11.04.1`: no code starts it today
- `sal.act.C11.05.1`: no code starts it today
- `sal.act.D1.20.1`: no code starts it today
- `sal.act.D1.58.1`: no code starts it today
- `sal.act.E2.01.1`: no code starts it today
- `sal.act.E5.04.1`: no code starts it today
- `sal.act.G3.04.1`: no code starts it today
- `sal.act.G3.14.1`: no code starts it today
- `sal.act.G4.08.1`: no code starts it today
- `sal.act.G4.22.1`: no code starts it today
- `sal.act.G5.04.1`: no code starts it today
- `sal.act.G5.07.1`: no code starts it today
- `sal.act.G5.13.1`: no code starts it today
- `sal.act.G5.15.1`: no code starts it today
- `sal.act.H1.10.1`: no code starts it today
- `sal.act.H1.15.1`: no code starts it today
- `sal.act.H1.16.1`: no code starts it today
- `sal.act.H2.02.1`: no code starts it today
- `sal.act.H2.03.1`: no code starts it today
- `sal.answer.use.lighter.flame.sal.1`: no code starts it today
- `sal.answer.use.darts.hit.sal.1`: no code starts it today
- `sal.answer.use.ball.head.sal.1`: no code starts it today
- `sal.answer.use.ball.hit.sal.1`: no code starts it today
- `sal.answer.use.quarters.hit.sal.1`: no code starts it today
- `sal.answer.use.camera.shot.sal.1`: no code starts it today
- `sal.answer.use.hairspray.spray.sal.1`: no code starts it today
- `sal.answer.use.hairspray.fire.sal.1`: no code starts it today
- `sal.answer.use.firecrackers.single.sal.1`: no code starts it today
- `sal.answer.use.extinguisher.blast.sal.1`: no code starts it today
- `sal.answer.use.clippers.sides.sal.1`: no code starts it today
- `sal.answer.use.clippers.bald.sal.1`: no code starts it today
- `sal.answer.use.clippers.newhair.sal.1`: no code starts it today
- `sal.answer.use.clippers.skin.sal.1`: no code starts it today
- `sal.answer.use.tonic.grow.sal.1`: no code starts it today
- `sal.answer.use.tonic.nothing.sal.1`: no code starts it today
- `sal.answer.hands.slap.sal.1`: no code starts it today
- `sal.answer.hands.fist.sal.1`: no code starts it today
- `sal.answer.hands.pat.sal.1`: no code starts it today
- `sal.answer.hands.drink.sal.1`: no code starts it today
- `sal.answer.hands.hair.sal.1`: no code starts it today
- `sal.answer.hands.head.sal.1`: no code starts it today
- `sal.answer.hands.peanut.sal.1`: no code starts it today
- `sal.answer.hands.cards.sal.1`: no code starts it today
- `sal.answer.hands.cash.sal.1`: no code starts it today
- `sal.answer.hands.throw.sal.1`: no code starts it today
- `sal.answer.hands.cutter.sal.1`: no code starts it today
- `sal.answer.hands.grab.cigar.sal.1`: no code starts it today
- `sal.answer.hands.grab.glass.sal.1`: no code starts it today
- `sal.answer.hands.grab.cards.sal.1`: no code starts it today
- `sal.answer.hands.grab.money.sal.1`: no code starts it today
- `sal.answer.temper.sal.2.1`: no code starts it today
- `sal.answer.temper.sal.3.1`: no code starts it today

### Built, never started: the other numbers of a row that plays number 1 until it is ruled: 9

- `sal.action.idle-at-the-table.2`: number 1 plays for action idle (1 in the puppet); action square the deck (1 in the puppet); action shoot his cuffs (1 in the puppet); action smooth his jacket (1 in the puppet); action fix his hair (3 in the puppet); action play with his chain (1 in the puppet); action drum the rail (1 in the puppet); action eat a peanut (1 in the puppet)
- `sal.action.idle-at-the-table.3`: number 1 plays for action idle (1 in the puppet); action square the deck (1 in the puppet); action shoot his cuffs (1 in the puppet); action smooth his jacket (1 in the puppet); action fix his hair (3 in the puppet); action play with his chain (1 in the puppet); action drum the rail (1 in the puppet); action eat a peanut (1 in the puppet)
- `sal.action.idle-at-the-table.6`: number 1 plays for action idle (1 in the puppet); action square the deck (1 in the puppet); action shoot his cuffs (1 in the puppet); action smooth his jacket (1 in the puppet); action fix his hair (3 in the puppet); action play with his chain (1 in the puppet); action drum the rail (1 in the puppet); action eat a peanut (1 in the puppet)
- `sal.action.look-at-the-player.2`: number 1 plays for action lean in (1 in the puppet); flagged by a look at the player (parts.ts, look) and by "lean in"
- `sal.action.look-at-the-player.3`: number 1 plays for action lean in (1 in the puppet); flagged by a look at the player (parts.ts, look) and by "lean in"
- `sal.action.deal-the-draw.2`: number 1 plays for action deal the draw (1 in the puppet); action dealer draws (1 in the puppet)
- `sal.action.deal-the-draw.3`: number 1 plays for action deal the draw (1 in the puppet); action dealer draws (1 in the puppet)
- `sal.action.call-the-ante.2`: number 1 plays for action call the ante (1 in the puppet)
- `sal.action.call-the-ante.3`: number 1 plays for action call the ante (1 in the puppet)

### No word says which row plays it: 6

- `sal.action.look-at-another-man.1`: flagged by a look at another man (parts.ts, look)
- `sal.action.look-at-another-man.2`: flagged by a look at another man (parts.ts, look)
- `sal.action.look-at-another-man.3`: flagged by a look at another man (parts.ts, look)
- `sal.action.show-his-cards.1`: action show his cards (3 in the puppet)
- `sal.action.swap-cards.1`: flagged with "ask for cards" (parts.ts): the puppet has one action for the ask and the swap
- `sal.action.his-tell.1`: flagged when a tell shows (parts.ts, tell)

All three: 90 of 143 performances are started by no code today.

## F. The lengths: the file's performance against the puppet's action

Every row of the game that plays a performance and whose two lengths differ by a puppet step or more. Kind is the
puppet's own word (src/scenes/sal/puppet/actions.ts): `game` is paced by the game; `react`, `business` and `rest` are
his own. Today the puppet's seconds rule: a longer performance is cut where the action ends (he goes to the home
pose, and a cigar in his hand is back in his mouth in one frame); a shorter one holds its last step. The steps of every
performance are in seconds.json beside this file, for the puppet to read (the lead, B191: not done yet).

### Kind `game`: 43 of 44 rows differ

| Row of the game | Performance | Seconds in the file | Seconds of the puppet's action | Today |
| --- | --- | --- | --- | --- |
| action call the ante #0 | `sal.action.call-the-ante.1` | 2.20 | 0.45 | cut 1.75 s before its end |
| action shuffle #0 | `sal.action.shuffle.1` | 4.00 | 3.80 | cut 0.20 s before its end |
| action shuffle #1 | `sal.action.shuffle.2` | 4.93 | 3.80 | cut 1.13 s before its end |
| action shuffle #2 | `sal.action.shuffle.3` | 3.53 | 3.80 | its last step holds 0.27 s |
| action deal #0 | `sal.action.deal.1` | 4.20 | 4.80 | its last step holds 0.60 s |
| action deal #2 | `sal.action.deal.3` | 3.80 | 4.80 | its last step holds 1.00 s |
| action deal the draw #0 | `sal.action.deal-the-draw.1` | 4.13 | 1.35 | cut 2.78 s before its end |
| action dealer draws #0 | `sal.action.deal-the-draw.1` | 4.13 | 1.35 | cut 2.78 s before its end |
| action push the pot #0 | `sal.action.push-the-pot.1` | 2.47 | 2.30 | cut 0.17 s before its end |
| action push the pot #1 | `sal.action.push-the-pot.2` | 2.53 | 2.30 | cut 0.23 s before its end |
| action push the pot #2 | `sal.action.push-the-pot.3` | 2.53 | 2.30 | cut 0.23 s before its end |
| action gather the cards #0 | `sal.action.pull-in-the-pot.1` | 2.27 | 1.80 | cut 0.47 s before its end |
| action slide stacks back #0 | `sal.action.push-the-pot.1` | 2.47 | 0.90 | cut 1.57 s before its end |
| action ante #0 | `sal.action.push-a-bet.1` | 2.40 | 0.90 | cut 1.50 s before its end |
| action ante #1 | `sal.action.push-a-bet.2` | 2.33 | 0.90 | cut 1.43 s before its end |
| action ante #2 | `sal.action.push-a-bet.3` | 3.47 | 0.90 | cut 2.57 s before its end |
| action push a bet #0 | `sal.action.push-a-bet.1` | 2.40 | 0.90 | cut 1.50 s before its end |
| action push a bet #1 | `sal.action.push-a-bet.2` | 2.33 | 0.90 | cut 1.43 s before its end |
| action push a bet #2 | `sal.action.push-a-bet.3` | 3.47 | 0.90 | cut 2.57 s before its end |
| action call #0 | `sal.action.call.1` | 2.40 | 0.90 | cut 1.50 s before its end |
| action call #1 | `sal.action.call.2` | 2.80 | 0.90 | cut 1.90 s before its end |
| action call #2 | `sal.action.call.3` | 2.60 | 0.90 | cut 1.70 s before its end |
| action raise #0 | `sal.action.raise.1` | 3.07 | 0.95 | cut 2.12 s before its end |
| action raise #1 | `sal.action.raise.2` | 3.67 | 0.95 | cut 2.72 s before its end |
| action raise #2 | `sal.action.raise.3` | 3.20 | 0.95 | cut 2.25 s before its end |
| action match the keys #0 | `sal.action.push-a-bet.1` | 2.40 | 0.90 | cut 1.50 s before its end |
| action top up #0 | `sal.action.top-up-his-money.1` | 2.67 | 0.90 | cut 1.77 s before its end |
| action take stacks back #0 | `sal.action.pull-in-the-pot.1` | 2.27 | 0.90 | cut 1.37 s before its end |
| action look at his cards #0 | `sal.action.look-at-his-cards.1` | 3.53 | 1.35 | cut 2.18 s before its end |
| action look at his cards #1 | `sal.action.look-at-his-cards.2` | 2.67 | 1.35 | cut 1.32 s before its end |
| action look at his cards #2 | `sal.action.look-at-his-cards.3` | 3.53 | 1.35 | cut 2.18 s before its end |
| action knock #0 | `sal.action.check.1` | 1.93 | 0.70 | cut 1.23 s before its end |
| action knock #1 | `sal.action.check.1` | 1.93 | 0.70 | cut 1.23 s before its end |
| action knock #2 | `sal.action.check.1` | 1.93 | 0.70 | cut 1.23 s before its end |
| action fold #0 | `sal.action.fold.1` | 2.20 | 0.85 | cut 1.35 s before its end |
| action fold #1 | `sal.action.fold.2` | 2.40 | 0.85 | cut 1.55 s before its end |
| action fold #2 | `sal.action.fold.3` | 2.53 | 0.85 | cut 1.68 s before its end |
| action ask for cards #0 | `sal.action.ask-for-cards.1` | 2.67 | 0.90 | cut 1.77 s before its end |
| action ask for cards #1 | `sal.action.ask-for-cards.2` | 2.67 | 0.90 | cut 1.77 s before its end |
| action ask for cards #2 | `sal.action.ask-for-cards.3` | 2.93 | 0.90 | cut 2.03 s before its end |
| action pull in the pot #0 | `sal.action.pull-in-the-pot.1` | 2.27 | 1.80 | cut 0.47 s before its end |
| action pull in the pot #1 | `sal.action.pull-in-the-pot.2` | 2.87 | 1.80 | cut 1.07 s before its end |
| action pull in the pot #2 | `sal.action.pull-in-the-pot.3` | 2.93 | 1.80 | cut 1.13 s before its end |

### Kind `react`: 7 of 7 rows differ

| Row of the game | Performance | Seconds in the file | Seconds of the puppet's action | Today |
| --- | --- | --- | --- | --- |
| action laugh #0 | `sal.action.laugh.1` | 2.87 | 1.60 | cut 1.27 s before its end |
| action laugh #1 | `sal.action.laugh.2` | 3.27 | 1.60 | cut 1.67 s before its end |
| action laugh #2 | `sal.action.laugh.3` | 2.60 | 1.60 | cut 1.00 s before its end |
| action lean back #0 | `sal.action.lean-back.1` | 2.80 | 1.50 | cut 1.30 s before its end |
| action lean back #1 | `sal.action.lean-back.2` | 3.27 | 1.50 | cut 1.77 s before its end |
| action lean back #2 | `sal.action.lean-back.3` | 2.93 | 1.50 | cut 1.43 s before its end |
| action lean in #0 | `sal.action.look-at-the-player.1` | 2.40 | 1.00 | cut 1.40 s before its end |

### Kind `business`: 12 of 12 rows differ

| Row of the game | Performance | Seconds in the file | Seconds of the puppet's action | Today |
| --- | --- | --- | --- | --- |
| action sip #0 | `sal.action.sip.1` | 4.20 | 2.20 | cut 2.00 s before its end |
| action sip #1 | `sal.action.sip.2` | 5.00 | 2.20 | cut 2.80 s before its end |
| action sip #2 | `sal.action.sip.3` | 3.87 | 2.20 | cut 1.67 s before its end |
| action puff his cigar #0 | `sal.action.idle-at-the-table.1` | 2.93 | 2.00 | cut 0.93 s before its end |
| action puff his cigar #1 | `sal.action.idle-at-the-table.4` | 3.60 | 2.00 | cut 1.60 s before its end |
| action puff his cigar #2 | `sal.action.idle-at-the-table.5` | 3.07 | 2.00 | cut 1.07 s before its end |
| action square the deck #0 | `sal.action.idle-at-the-table.1` | 2.93 | 1.20 | cut 1.73 s before its end |
| action shoot his cuffs #0 | `sal.action.idle-at-the-table.1` | 2.93 | 1.60 | cut 1.33 s before its end |
| action smooth his jacket #0 | `sal.action.idle-at-the-table.1` | 2.93 | 1.60 | cut 1.33 s before its end |
| action play with his chain #0 | `sal.action.idle-at-the-table.1` | 2.93 | 1.60 | cut 1.33 s before its end |
| action drum the rail #0 | `sal.action.idle-at-the-table.1` | 2.93 | 1.20 | cut 1.73 s before its end |
| action eat a peanut #0 | `sal.action.idle-at-the-table.1` | 2.93 | 1.80 | cut 1.13 s before its end |

### Kind `rest`: 1 of 1 rows differ

| Row of the game | Performance | Seconds in the file | Seconds of the puppet's action | Today |
| --- | --- | --- | --- | --- |
| action idle #0 | `sal.action.idle-at-the-table.1` | 2.93 | 0.30 | cut 2.63 s before its end |

## E. The rows that stay UNKNOWN: what the tool looked for and did not find

- action idle #0: not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. The first step of number 1 is held (the home pose): the puppet's idle has no end, and the breath on top is the face player's
- action call the ante #0: not ruled which: the puppet has 1 of it, the file has 3 of sal.action.call-the-ante. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action deal the draw #0: not ruled which: the puppet has 1 of it, the file has 3 of sal.action.deal-the-draw. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action dealer draws #0: not ruled which: the puppet has 1 of it, the file has 3 of sal.action.deal-the-draw. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action gather the cards #0: not ruled which: the puppet has 1 of it, the file has 3 of sal.action.pull-in-the-pot. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action slide stacks back #0: not ruled which: the puppet has 1 of it, the file has 3 of sal.action.push-the-pot. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action match the keys #0: not ruled which: the puppet has 1 of it, the file has 3 of sal.action.push-a-bet. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action take stacks back #0: not ruled which: the puppet has 1 of it, the file has 3 of sal.action.pull-in-the-pot. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action show his cards #0: the puppet has 3 of it, the file has one of sal.action.show-his-cards. It waits: the table lays his cards down on the action's first ticks and the action lasts 18 puppet steps, and the performance lays them at its step 25 of 45, so he would lift and turn an empty hand before his mouth (MEASURED Dec 15, 2026). It takes his fan riding his left hold to that step (the table's) and the action lasting the performance (the night's pace). He holds the home pose
- action show his cards #1: the puppet has 3 of it, the file has one of sal.action.show-his-cards. It waits: the table lays his cards down on the action's first ticks and the action lasts 18 puppet steps, and the performance lays them at its step 25 of 45, so he would lift and turn an empty hand before his mouth (MEASURED Dec 15, 2026). It takes his fan riding his left hold to that step (the table's) and the action lasting the performance (the night's pace). He holds the home pose
- action show his cards #2: the puppet has 3 of it, the file has one of sal.action.show-his-cards. It waits: the table lays his cards down on the action's first ticks and the action lasts 18 puppet steps, and the performance lays them at its step 25 of 45, so he would lift and turn an empty hand before his mouth (MEASURED Dec 15, 2026). It takes his fan riding his left hold to that step (the table's) and the action lasting the performance (the night's pace). He holds the home pose
- action lean in #0: not ruled which: the puppet has 1 of it, the file has 3 of sal.action.look-at-the-player. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action square the deck #0: not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action shoot his cuffs #0: not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action smooth his jacket #0: not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action fix his hair #0: the puppet has 3 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. He holds the home pose
- action fix his hair #1: the puppet has 3 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. He holds the home pose
- action fix his hair #2: the puppet has 3 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. He holds the home pose
- action play with his chain #0: not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action drum the rail #0: not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- action eat a peanut #0: not ruled which: the puppet has 1 of it, the file has 6 of sal.action.idle-at-the-table. Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none. Number 1 plays until it is ruled
- tell sal_puffs_faster: a tell starts no action. The kit's word (kit/02-SUBJECT.md:51): "He puffs faster when he is bluffing". In the code it is the word sal_puffs_faster in world.men.Sal.tells (src/game/game.ts:1239), which makes his business come sooner (src/scenes/sal/puppet/system.ts:985, src/scenes/sal/character.ts:16) and the face's puff beats shorter (src/faces/CONTRACT.md:153). The file has 1 of sal.action.his-tell. Performances whose own words have "bluff" or "tell": sal.action.idle-at-the-table.4: "idle: a long deep puff on the cigar (kit/14-FACES.md: "puffs are a face and chest action"): he sits up as he draws, his chest and both shoulders rise high and hold, then he lets it out forward and low; his hands stay at home and the cigar stays in his mouth (the puff itself is the face's). Slower than his tell (kit/02-SUBJECT.md: "He puffs faster when he is bluffing")"; sal.action.idle-at-the-table.5: "idle: two slow puffs with a turn (kit/14-FACES.md: "puffs are a face and chest action"; "One cigar in the corner of his mouth"): his trunk turns a little and his right shoulder rises with each draw, a long one and a shorter one; his hands stay at home and the cigar stays in his mouth (the puff itself is the face's). Each draw is held 8 steps or more; in his tell a draw is held 2 (kit/02-SUBJECT.md: "He puffs faster when he is bluffing")"; sal.action.his-tell.1: "his tell (he puffs faster when he is bluffing): the body's share is the small rise of his shoulders with each of four quick puffs; the puff itself is the face's". Looked for a line of code that starts sal.action.his-tell: found none, so no code starts it today
