# 02 · The subject

Project: VR Poker.

This file describes what is built. `kit/03-METHOD.md` says how to build it. Where words here and an approved image disagree, the approved image wins, except on a settled difference (`kit/06-ASSETS.md`).

More detail on four parts of the subject is in their own files: the talk (`kit/11-TALK.md`), the sound (`kit/12-SOUND.md`), the buy menu and hands on the men (`kit/13-SHOP.md`), and the faces and acting (`kit/14-FACES.md`).

## The world and subject

The back room of a bar, some night in the 1980s. A round card table under one green lamp, smoke in the air, a radio on a crate, kegs, a bead curtain with pink neon behind it. Three men are already playing five-card draw for cash: Big Sal, who owns the place and deals; Vince, across to your left; and Donnie, to your right, who brought you. You are Donnie's friend and new at the table. They call you "pal" or "new guy". You have no voice and no face, only two hands.

Everything is made the way a stop-motion film is made: puppets of matte clay with thumbprints and tool marks, real cloth on them, and a hand-built miniature room, at the size of real people in a real room.

The one rule that holds it together: the three men are alive, and everything you can reach is real. Nothing in the room is a button, and nothing a man does is a canned loop.

Brandon's words:

- Nov 30, 2026, 12:12 PM MT: "I think five card draws probably a good one. The game will need to feel super premium with like a great interface that's understandable for all users."
- Nov 30, 2026, 12:12 PM MT: "The atmosphere is also super important. First we need to settle on the art direction and style and then we really need to make sure it's like super refined intensely texture so it looks beautiful."
- Nov 30, 2026, 12:12 PM MT: "We are the game to be aware of certain things like if you have your car it's facing people they should comment on it or if you do a certain thing somebody should have a line on it."
- Nov 30, 2026, 12:47 PM MT, on the stop-motion look: "I chose it because it looked like the most doable within VR."
- Nov 30, 2026, 2:22 PM MT, on the pictures now approved: "Round four just finished and it looks great!"

- Consistency: one room, one table, one night at a time. The men keep their seats: Sal opposite the player, Vince on the player's left, Donnie on the player's right. Sal always deals. What has happened stays happened until the rules in `kit/13-SHOP.md`, section 7, bring it back: a spilled glass is spilled, a pulled lamp is dark, a man's money is the money he has.
- Scale and dimensions: real size. The table is `seat.tableDiameterM` across and `seat.tableHeightM` high. The men's heights compare as in picture L (`seat.heightsRelativeToVince`): Sal is clearly the shortest. Everything meant to be picked up is chunky rather than thin, and sits inside the dashed reach line of picture T (`seat.reachM`).
- Backdrop and environment: the room is closed. The only way out is the doorway behind Sal with the bead curtain and the neon, and nobody goes through it. No window shows the outside; the outside is heard (`kit/12-SOUND.md`).

## Core parts and behaviour

| Part or group | Approved reference(s) | What it is and how it looks | What moves or changes |
| --- | --- | --- | --- |
| Big Sal | P1, F1, L, V1 | The boss. Bald, short, heavy. Purple-grey pinstripe suit with a vest, purple tie, pocket square, rings. One cigar in his mouth (settled S4) | Everything in `kit/14-FACES.md`. He deals, takes and pays out the pot, sells from under the table |
| Vince | P2, F2, L, V3 | The slick one. Tall, lean, dark hair combed back. Black leather jacket over a tan turtleneck. A toothpick | Everything in `kit/14-FACES.md`. The toothpick rolls and stops |
| Donnie | P3, F3, L, V2 | The kid. Mullet and mustache. Black satin jacket with pale striped sleeves over a white T-shirt, a chain, jeans, white sneakers | Everything in `kit/14-FACES.md`. He never sits still |
| The room | V1, V2, V3 | Peeling plaster walls in two tones (settled S2), worn floor, the green lamp with its pull chain, ceiling fan, shelf of bottles with made-up labels, a calendar, a dartboard, a wall phone, crates and kegs, the radio, the doorway with beads and pink neon | The fan turns, smoke drifts and gathers under the lamp, the beads sway, the neon hums and flickers a little, the lamp swings when its chain is pulled and goes dark |
| The table | T, V1, V2, V3 | Round, green felt with stains and cigarette burns, a leather rail with a taped-over tear, a line stitched on the felt in front of the player. On it, by the numbers of picture T: cards, money, four whiskey glasses, the bottle, the ashtray, the lighter, two dice, the car keys, the deck, the discards, the pot | Every loose thing is a real object with weight. Cards are dealt, held, tossed and gathered. Money is pushed, pulled in and thrown. Glasses fill, empty, spill and tip |
| The two side spots | T, V2, V3 | Right, at table height: a side table with an open cigar box, a cutter, a matchbook, a bowl of peanuts. Left, at seat height: a wooden crate with a case of beer, an opener, a few caps | Beers come out and open, peanuts are eaten and thrown, a cigar is cut and lit |
| The player's hands | H3, H4, H5 | Two clay hands like the men's, in denim cuffs (settled S6, S9) | `kit/03-METHOD.md`, The hands |
| The buy menu and its things | none | The house card and the eighteen things it sells | `kit/13-SHOP.md` |
| The watch and the ranking card | none | A plain 1980s wrist watch at the edge of the left cuff, and a worn card of the poker hands | See Help, below |

### What makes each man himself

The three men were described to Brandon in recommendation 6 (liked by Brandon Nov 30, 2026, 2:32 PM MT). Their voices are his: he designed and approved each one on Dec 1, 2026 (`elevenlabs.voices`).

| | Big Sal | Vince | Donnie |
| --- | --- | --- | --- |
| Who he is | Owns the bar. Shortest man in the room, loudest voice. Generous, and a sore loser | The slick one. Says little, and what he says is dry | The kid, Sal's nephew. Tells stories about girlfriends nobody believes |
| How he plays (`game.men`) | Bluffs big | Only bets when he has it | Plays every hand |
| His tell | He puffs faster when he is bluffing | The toothpick stops moving when his hand is good | He cannot stop grinning with good cards, and goes quiet when he is bluffing |
| With you | Runs the table, teaches you by needling you, warms up over the night | Watches you, uses what he sees, says one dry thing | Is on your side, loudly |
| How he moves | Takes up room: big hands, big gestures, a whole-body laugh | Still: small exact movements, long holds, the eyes do the work | Cannot sit still: quick, loose, leans in, talks with his hands |
| His own things | The cigar, the ashtray, the deck | The toothpick, his cuffs, his jacket | His hair, his chain, the peanuts |

A man's tell is in his face and hands, small and honest, so a player who watches can learn it. Late in the night the men tip you off about each other's tells in words (script block E8). A man you pour a drink for shows his tell more plainly for the next `game.pourTellHands` hands.

The tells are in the talk too (rule 12 of the script, and the note of script block E8). Donnie starts a story only when he is not bluffing, and drops to one-word calls when he is. Sal's biggest lines come when he has nothing, and his plain ones when he has it. How the engine keeps this: `kit/11-TALK.md`, section 4, rule 12.

### How the men play

The planner's call (Dec 1, 2026): this block is starting rules and starting numbers, open to tuning inside each man's stated character (the row "How he plays" above; `kit/01-BRIEF.md`, Open to tuning). The numbers are in `game.men`. Every choice a man makes comes from the seeded generator (`kit/05-ARCHITECTURE.md`).

- Strong and weak. A strong hand is two pair or better. A weak hand is less than a pair. A man is bluffing when he bets or raises with less than a pair, from that move until the hand ends or the draw gives him a pair or better. A good hand, in the tells, is a strong hand. The tells and the conditions of the talk (`kit/11-TALK.md`, section 3) use these words in this meaning.
- `looseness`: how often a man stays in with a weak hand. It is the share of his hands below a pair with which he calls a bet before the draw.
- `bluff`: how often he bets or raises with less than a pair. It is the chance that he does, each time he holds less than a pair and a bet or a raise is open to him. Facing a bet with less than a pair, the bluff is drawn first and the call second.
- The draw. Every man keeps what he has made and swaps the rest: three cards to a pair, two to three of a kind, one to two pair, none to a straight or better. With less than a pair each man does it his own way.
- Sal with less than a pair: if he is bluffing he takes one card, to look like two pair. If not, he keeps his two highest cards and takes three.
- Vince with less than a pair: by the book. Holding four cards of one suit, or four in a row that can be finished at either end, he takes one. If not, he keeps his two highest cards and takes three.
- Donnie with less than a pair: he chases. Holding four cards of one suit, or four toward any straight, he takes one. Holding three of one suit, he takes two. If not, he keeps his two highest cards and takes three.
- The rest of a man's choices (when he bets a made hand, when he raises, what he calls after the draw) are set by the build inside the same row, and logged.
- Money. Each man starts a night with `game.menStartMoney` dollars. The men never go broke. A man who cannot cover what he is about to pay (an ante, a bet, a call, a raise, his stacks against the keys) first pulls out `game.menTopUp` dollars more, with his line the first time in a night and without a word after that (block A12). So a man is never all in.

### The game

Five-card draw, for cash, with one deck of 52 cards (settled S8). The numbers are in `game` in the config; the words here say how it goes.

1. Money. Everything is counted in banded stacks. A stack is `game.stackValue` dollars and a roll is `game.rollValue`. The player starts each night with `game.startMoney` dollars, as `game.startRolls` roll and `game.startStacks` stacks. One grab is one bet. Sal breaks a roll into stacks when the player needs them.
2. The ante. Sal calls for it. Each player pushes `game.anteStacks` stack past the line in front of him. If the player has not paid, Sal reminds him at `game.anteNudgeSeconds`.
3. The deal. Sal shuffles and deals five cards to each player, face down. The player's five lie in a row at his edge and pick up as one fan.
4. First round of betting, in the order `game.order`. A bet is `game.betStacksBeforeDraw` stack. With no bet in front of him a player may check or bet. Facing a bet he may call, raise by one bet, or fold. At most `game.maxRaisesPerRound` raises a round. Anyone may open; no pair is needed.
5. The draw, in the same order. Each player still in gives up to `game.maxSwap` cards and Sal deals him new ones. Sal draws last and says what the dealer takes.
6. Second round of betting, in the same order. A bet is now `game.betStacksAfterDraw` stacks, one grab a stack.
7. The showdown. The players still in show their cards. Each man names his own hand (block A9) and Sal reads the player's (block A8). The best poker hand takes the pot: straight flush, four of a kind, full house, flush, straight, three of a kind, two pair, a pair, high card, with ties broken the usual way down to the last card. The ace plays high, and low only in the straight A-2-3-4-5. A dead-even tie splits the pot, and a stack that cannot be shared evenly stays in the middle for the next hand (`game.splitNote`). If everyone else folds, the last player takes the pot and does not have to show. A man who wins that way may show a bluff (block A11), and so may the player (block B13).
8. Sal pushes the pot to the winner, gathers the cards, and calls the next ante. The players' own cards are never left over from the hand before.

All in (the planner's call, Dec 1, 2026). The player is all in when he is in a hand and has no money left on the table. He gets there by paying with his last stacks, an ante included. Facing a bet he cannot cover, he may fold, or push in all he has, and that puts him all in too. From then on, in that hand:

- No side pot is made.
- Nobody bets or raises again. A man who has not yet answered the player's amount calls it or folds.
- Whatever a man put in beyond the player's amount in that round is returned to him.
- The hand is dealt out: the draw, if it has not happened, and then the showdown. Sal does not ask the player for another bet.
- The first time in a night, Donnie has a line for it (block B5).

Running out. The player is out of money when an ante comes and he cannot pay it. It is never called in the middle of a hand: there he is all in. Sal offers one last hand for his car keys (block B12).

- If the player puts the keys past the line, he is dealt in. Nobody bets on this hand: each man puts `game.keysMatchStacks` stacks in the middle against the keys, then come the deal, the draw and the showdown.
- If he wins, he takes the pot and the keys and the night goes on.
- If he loses, the night is over.
- If his hand ties for the best, dead even, the hand is dealt again with the stacks and the keys still in the middle (the planner's call, Dec 1, 2026).
- If he keeps the keys for `game.keysHoldSeconds`, the night is over too: Sal says good night.
- The keys can only be staked when the player is out of money. Thrown or dropped at any other time they come back (`shop.alwaysComeBack`).

The end of a night. The men say their good nights, the lamp goes down, and the page offers one thing: sit down again. A new night starts with `game.startMoney` again, and the men remember that the player has been here before (`kit/11-TALK.md`, section 5). Brandon (Nov 30, 2026, 12:12 PM MT): "once you run out of money it's game over and you can start again."

Leaving. The player may leave at any time from the help on the watch (Help, below; block E9).

### How the player makes a move

All with the hands (recommendation 9, liked by Brandon Nov 30, 2026, 2:32 PM MT). A move counts when the hand has let go and nothing has changed for `game.commitSeconds`, so a fumble is not a bet.

| Move | What the player does | What happens |
| --- | --- | --- |
| Ante | Pushes one stack past the line | Sal moves on |
| Look at his cards | Picks up the row of five; they come up as one fan, faces to him | The name of the hand shows under the fan while the help is open |
| Check | Knocks on the table with knuckles or fingertips | Sal says it (block B1) |
| Bet, call, raise | Pushes stacks past the line. What crossed the line is counted when the move commits | Sal says what it was. Stacks beyond what the round allows are slid back to him. With too few, the stacks stay where they are, the turn is not over, and the nudges of `game.turnNudgeSeconds` run as for a slow turn (block B6): the script has no line of its own for it |
| All in | Facing a bet he cannot cover, pushes all he has past the line | It is not too few: he is all in (The game, All in). Sal says it as a call (block B1) |
| Fold | Tosses his cards past the line, or lays them face down there | Sal says it and takes them |
| Draw | Slides the cards he does not want, face down, toward Sal, up to `game.maxSwap`. Keeping all five: knocks | Sal deals him that many |
| Show down | Lays his cards face up on the felt, or turns the fan to face the men | Sal reads the hand (block A8) |
| Out of turn | Does any of these before his turn | Nothing counts; Sal says so (block B10) and the things go back |
| Takes too long | Nothing | The men say so at `game.turnNudgeSeconds`. The game never moves for him |

Fold or swap (the planner's call, Dec 1, 2026). Cards laid face down past the line are a fold in a betting round and a swap at the draw: the phase of the hand tells them apart.

The men say what is happening and what it costs, so the player never needs a panel to follow the hand.

### Help

Recommendation 9 (liked by Brandon Nov 30, 2026, 2:32 PM MT): a button on the wrist opens a short how-to and shows the name of the player's hand under his cards, and a worn hand-ranking card sits on the table.

- The watch: a plain 1980s wrist watch on the left wrist, at the edge of the cuff. It shows when the wrist is turned toward the face; in the poses of H3 to H5 the cuff covers it. Pressing it with a fingertip of the other hand opens the help, and pressing it again closes it.
- The help is a small card that folds out from the watch and stays on the wrist, in the lettering of the captions. It holds the how-to in a few lines (ante, check, bet, fold, draw, show), and two things to press and hold for a second: "Set my seat again" and "Leave the table".
- While the help is open, the name of the player's hand ("pair of kings") shows directly under his fan, fixed to it, in the same lettering.
- The ranking card: a worn card that lists the hands from best to worst. It lies on the player's side of the table, is picked up and read like any other thing, and is one of `shop.alwaysComeBack`. Its exact spot is found at the blockout and covers nothing in the key of picture T.
- The first night, Sal teaches each move the first time the player needs it (block E2). After that the short calls take over.
- The men notice the player reading the card or his wrist (block B11), and say good night when he leaves (block E9).

### What the player can do, and what they notice

Every row has lines in `script/lines.json`; the block is named. `kit/11-TALK.md` says how a happening becomes a line.

| What the player does | Block |
| --- | --- |
| Wins, wins big, wins several in a row | B2 |
| Loses, loses big, loses several in a row | B3 |
| Folds again and again (`game.triggers.foldsInARow`) | B4 |
| Bets big, or everything | B5 |
| Takes his time | B6 |
| Holds his cards where a man can see them. Vince uses what he sees: he may fold a losing hand or raise a winning one | B7 |
| Leans over to look at a neighbour's cards | B8 |
| Takes money from the pot or from a man's pile. The man takes it back | B9 |
| Reads the ranking card or his watch | B11 |
| Runs low, stakes the keys, goes bust | B12 |
| Shows a bluff after everyone has folded | B13 |
| Sips his whiskey; too many in a minute (`game.triggers.sipsInAMinute`) | C1 |
| Pours more, overfills his glass, pours for one of the men | C2 |
| Raises his glass or clinks it against a man's | C3 |
| Opens a beer and drinks it | C4 |
| Knocks a glass over | C5 |
| Eats a peanut, throws a peanut at someone | C6 |
| Rolls the dice | C7 |
| Pulls the lamp chain so the light goes out, and again so it comes back | C8 |
| Flicks the lighter | C9 |
| Throws cash, cards or anything else at a man | C10 |
| Stares at one man (`game.stareSeconds`, and `game.stareDuringHandSeconds` in a hand) | C11 |
| Looks around the room, leans away from the table, looks at the pink light | C12 |
| Gets too close: touches Sal's head or Vince's jacket | C14, and `kit/13-SHOP.md`, section 6 |
| Cuts, lights and smokes a cigar. Built last, after everything else works | C15 |
| Looks away while a man is telling a story | D3 |
| Buys something, and uses it | `kit/13-SHOP.md` |
| Puts his hands on a man | `kit/13-SHOP.md`, section 6 |

Whether or not the player does anything, the men talk: short exchanges, six longer stories told a piece at a time, a man called Lou who is not there, and things to fill a quiet moment (part D). A siren passes outside once in a while.

### States, variants, or progression

A night has a shape (part E of the script; `game.phases`).

1. The first night ever: the men are mid-hand when the player sits down. About a minute of introduction (block E1), with the joke that nobody knows the player's name. Then the first ante.
2. Every later night: a line or two of welcome back (block E3), then the ante.
3. Early hands: the men size the player up. Middle hands: they loosen. Late: they treat the player as one of them, bring up what he did earlier (block E5), and give away each other's tells (block E8). Late, Vince slides the player a bowl of peanuts of his own (line E4.08; `kit/13-SHOP.md`, section 5, The peanut bowls).
4. The end: bust on the keys hand, no keys, or leaving by the watch.

- Transition rules: nothing fades to black inside a night, and nothing pops into place. A thing that comes back is brought back in the world: Sal deals the cards again, slides the thing over, or it is simply there when the player next looks (`kit/13-SHOP.md`, section 7). Between nights the lamp goes down and comes up. A man is never seen frozen while something loads.
- Motion and physics rules: loose things fall, slide, roll, tip and come to rest like the real thing at its real weight, on the frame clock (`kit/05-ARCHITECTURE.md`). Liquid pours, fills and spills. Smoke rises from a lit cigar and from the ashtray and hangs under the lamp. The men are puppets and move pose to pose (`kit/14-FACES.md`); things in the room move smoothly.
- Fit and layering rules: nothing passes through anything. A hand closes on the thing it holds; cards lie on felt, not in it; a glass stands on the table and does not hover. A man's jacket does not cut through his arm when he reaches. The player's hands cannot pass through the table, a man or a wall: the clay hand stops at the surface while the real hand goes on (`kit/03-METHOD.md`, The hands).

## The app

See `kit/shared/HOUSE-RULES.md`, Seeing the work (rule 5a: a status carries the live address and screenshots). The portfolio button for a game reads "Play it"; nothing is sent to the portfolio in this plan (`kit/01-BRIEF.md`, Not in this project).

### The page and the seat

- First view: the room from the seat, as a frame of the game itself, the men looking at the player. One main button, "Sit down". Under it, small: How to play, Credits. Nothing covers the men.
- In a headset: "Sit down" starts the immersive session. The player is seated. The table is placed `seat.eyeAboveTableM` below the player's own eyes, at his real arm's reach, and can be set again from the watch. Tracked hands are used when the headset gives them; controllers work too (`kit/03-METHOD.md`, The hands).
- At a desktop browser: "Sit down" starts the same game with mouse hands (`kit/05-ARCHITECTURE.md`, Modes). It is there so that the game can be tested and shown without a headset, and it must be able to do every move in the tables above.
- On a phone or tablet: the picture of the room, one sentence that the game is played in a headset or at a desktop, and nothing that looks playable.
- Page controls: every control on the page works by keyboard, has an accessible name and shows focus. The page's surfaces are never pure black or pure white. The page's words live in `src/copy.ts`; no em dashes or exclamation points. The men's lines are the script's and are never edited by the build.
- No WebGL, or a failed start: the picture of the room and one sentence.
- Review menu, for Brandon and the build: address parameters, never shown on the page, that start at a chosen moment, deal chosen cards, play a chosen line or gag, pick the tier, and switch the captions (`kit/05-ARCHITECTURE.md`).

### Performance and audio in the app

- Quality levels: the three tiers in `tiers`. The page starts in `rough` in a headset and in `preview` at a desktop unless the address says otherwise. A tier changes how a thing is drawn, never what it is or where it is. Nothing is cut down to make a headset faster in this plan.
- Progressive loading: the page and its still first (`budgets.site.firstLoadMb`); the room, the men and the first night's lines while the player reads the button; the rest of the lines, the stories and the bought things as the night goes on. A line is never called before its sound and face are loaded: the talk engine picks another.
- App audio: silent until "Sit down" is pressed. Then the room, the radio and the men (`kit/12-SOUND.md`, section 8).
- Comfort: the horizon never moves, the player is never moved, nothing flashes the whole view, and the fireball, the flare and the lamp going out change the light in the room over at least a few frames.

## The units

A unit is one part of the project judged together. They are in `units` in the config.

See `kit/shared/HOUSE-RULES.md`, Seeing the work (rules 3 to 3d) and `kit/shared/quality-bar.md` (rules 29, 51, 54): each unit has 4 fixed stills and 1 fixed clip; during the build, quality judges on fixed test views before the build freezes; no unit is marked finished while quality hours remain.

| Unit | Built in | What it covers | Approved key(s) | Fixed stills and clip |
| --- | --- | --- | --- | --- |
| `sal` (the look sample) | Phase 3 | Sal whole, and with him the clay, the cloth, the lamp's light, the smoke, a moving face and a voice | P1, F1, L | `kit/07-QUALITY-BAR.md`, Judged views |
| `room` | Phase 4 | The back room from the seat | V1, V2, V3 | same |
| `table` | Phase 4 | The table, everything on it, and the two side spots | T, V1, V2, V3 | same |
| `hands` | Phase 4 | The player's two hands, their grips and how they move | H3, H4, H5 | same |
| `vince` | Phase 4 | Vince whole | P2, F2, L | same |
| `donnie` | Phase 4 | Donnie whole | P3, F3, L | same |
| `shop` | Phase 6 | The house card, its eighteen things, and what they do to the room and the men | None | same |

## Framing checks

Tested by program from the config, in `capture` from the seat (`seat`, `formats.seatFovDegrees`):

- Every numbered thing in the key of picture T is present, and within `seat.layoutToleranceM` of its place when seen from above.
- Every amber-numbered thing of T is inside `seat.reachM` of the player's edge; every white-numbered thing is outside it.
- The men's standing heights compare as `seat.heightsRelativeToVince`, within `seat.heightTolerance`.
- From the seat, looking straight ahead, Sal's head is in the middle third of the frame, Vince's in the left third and Donnie's in the right third, and each man's eyes are above the rail and below the lamp's rim, as in V1.
- A caption never covers a man's face or the player's cards.

## Settled differences and rejected directions

- Settled differences: S1 to S10, in `settled` in the config, each with where it comes from. See `kit/06-ASSETS.md`, Settled differences.
- Rejected directions from earlier rounds (`references/drafts/`):
  - Brick walls (Round 3). The walls are the peeling plaster of Round 4 (recommendation 2, liked by Brandon Nov 30, 2026, 2:32 PM MT).
  - Skin like smooth plastic (Round 3). The surface is matte handmade clay with thumbprints and tool marks, as in Round 1 picture C and Round 4.
  - Hands of realistic human skin, and the rolled shirt sleeve (Round 4, H1 and H2). Brandon (Nov 30, 2026, 12:57 PM MT): "we're going to have to get references for those hands. It's gonna need to match the character art of the other characters." The hands are the clay hands in denim cuffs of Round 5.
  - Gold blocks and pretzels on the table (Rounds 1 to 3): removed in the Round 4 pictures.
  - A leaf blower, a chainsaw and a seltzer bottle on the buy menu. Brandon (Dec 1, 2026, about 5:19 PM MT): "Let's get rid of the leaf blower, chainsaw, and the seltzer bottle."
  - Arcade or retro game sounds. Brandon (Dec 1, 2026, about 5:01 PM MT): "not like Arcadia, a retro, feel premium and realistic, not silly."
  - Generated music (`kit/01-BRIEF.md`, The soundtrack).
