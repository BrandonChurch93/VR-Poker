# The takes that fail two of three blind descriptions: the table for the manager

Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT). Every answer of every take is in `audio/records/SOUNDS-HEARD.md` and `audio/records/sounds-heard.json`; this file holds only the takes that fail two of three. The same rows as data: `audio/records/DESCRIBED.json`.

- STATED by a tool (`evaluate_audio`, no ElevenLabs credits), on a copy whose name says nothing, asked with a question that names nothing, one ask a call. A model's text, not a hearing. Nobody in the build can hear, and Brandon has not heard any of these.
- The rule (`kit/12-SOUND.md`, section 6; `kit/addenda/006`): a description that names something in `must_not`, or misses the thing in `sounds_like`, fails; a take fails only if two of three fail; it is then remade once. M19: no more than ten remakes on a description alone before the manager has seen the list; 1 is used (`beer.cap`).
- Which half of the rule: (a) a failing description names something in the row's `must_not`; (b) the failing descriptions only miss the thing in `sounds_like` (they name another thing).
- What is held until the manager answers: no ledger row of these takes is marked, no remake is bought on a description alone, every take stays in the shipped sets and is named to listen to first with the tool's words.
- `kit/addenda/009`, section 6 (the manager's call M25, Dec 2, 2026): a blind description fails no take and buys no remake by itself. No command marks these takes (Decision B37). Where all three answers name the same `must_not` thing the row is marked so below, and a remake of it is bought only on the manager's written answer, row by row.

## Counts

- Takes described: 220 (of them 2 failed and marked before this decision, the marks lifted by kit/addenda/009: `beer.cap`).
- Not failed at the first ask: 52.
- Not failed, with one fail of three (to listen to first): 4.
- Failed two of three, in this table: 162. (a) names something in `must_not`: 16. (b) only misses the thing in `sounds_like`: 146.
- Not run (every ask came back with no description): 0. Not decided (fewer than three descriptions came back and fewer than two fail): 0.
- Single asks that came back with no description for a file that measures as not silent: 108.
- Rows of `sound/sounds.json` with at least one take in this table: 68.
- Takes where two of the three answers name something in `must_not`: 7. Takes where ALL THREE name the same `must_not` thing: 4 (`glass.tip`, `table.knock`, `cards.pickup`).

## The table (162)

| Row | Piece | Kept take | The row asks for (`sounds_like`) | Must not be (`must_not`) | The three answers (STATED by the tool) | Half |
| --- | --- | --- | --- | --- | --- | --- |
| `bed.street` (keeps 1) | 1 | `bed.street.take1.wav` | a city street at night heard through a wall: a far wash of traffic, nothing close | birds, rain, crowds, anything that sounds like daytime | 1: Water flowing and splashing. (FAILS b)<br>2: A street sweeper truck operating. (FAILS b)<br>3: Rain (FAILS a) | (a) |
| `bed.radio_static` (keeps 1) | 1 | `bed.radio_static.take1.wav` | the soft hiss and faint crackle of an AM transistor radio between words | white noise blast, tuning squeals, digital artefacts | 1: Static and white noise. (FAILS a)<br>2: A train chugging. (FAILS b)<br>3: White noise. (FAILS a) | (a) |
| `bed.room_tone` (keeps 1) | 1 | `bed.room_tone.take1.wav` | the quiet of a closed back room late at night: faint air, a low building hum, a refrigerator compressor somewhere beyond the wall | hiss, wind, drones that sound musical, any event you could point at | 1: Airplane cabin humming. (FAILS b)<br>2: An engine running. (FAILS b)<br>3: A continuous engine hum. (FAILS b) | (b) |
| `money.drop` (keeps 4) | 1 | `money.drop.take1.wav` | a banded stack of bills landing on other bills: a dull papery pat | coins, chips clattering | 1: Paper tearing. (FAILS b)<br>2: Tearing paper. (FAILS b)<br>3: Paper tearing. (FAILS b) | (b) |
| `cards.riffle` (keeps 1) | 2 | `cards.riffle.take2.wav` | a worn deck riffled on felt, then the bridge falling together, done by a man who has done it ten thousand times | casino machine shuffler, plastic cards slapping, too fast to follow | 1: Flipping pages of a book (FAILS b)<br>2: Flipping through a book. (FAILS b)<br>3: Flipping pages. (FAILS b) | (b) |
| `money.rake` (keeps 1) | 2 | `money.rake.take2.wav` | a loose pile of stacks and bills dragged in across felt with both forearms | coins, a cash register, chips | 1: Scissors snipping. (FAILS b)<br>2: Scissors cutting paper. (FAILS b)<br>3: Sniffing. (FAILS b) | (b) |
| `money.rake` (keeps 1) | 1 | `money.rake.take1.wav` | a loose pile of stacks and bills dragged in across felt with both forearms | coins, a cash register, chips | 1: Sweeping a floor. (FAILS b)<br>2: A broom sweeping. (FAILS b)<br>3: Sweeping with a broom (FAILS b) | (b) |
| `glass.tip` (keeps 1) | 1 | `glass.tip.take1.wav` | a tumbler tipping onto felt, its drink spilling, the glass rolling a short arc and stopping | breaking glass | 1: A coin spinning, followed by glass breaking. (FAILS a)<br>2: Coin spinning and glass breaking. (FAILS a)<br>3: A coin spinning followed by glass breaking. (FAILS a) | (a). ALL THREE name the same `must_not` thing (break glass): with the manager, row by row |
| `glass.tip` (keeps 1) | 2 | `glass.tip.take2.wav` | a tumbler tipping onto felt, its drink spilling, the glass rolling a short arc and stopping | breaking glass | 1: Liquid bubbling and glass breaking. (FAILS a)<br>2: Slurping and a glass clinking. (FAILS b)<br>3: Glass being wiped, then shattering. (FAILS a) | (a) |
| `beer.crate` (keeps 1) | 2 | `beer.crate.take2.wav` | full beer bottles shifting and knocking glass on glass inside a wooden crate | empty bottles in a recycling bin | 1: A coin spinning and settling. (FAILS b)<br>2: A cup being set down on a table. (FAILS b)<br>3: A coin dropping and settling. (FAILS b) | (b) |
| `pour.overflow` (keeps 1) | 1 | `pour.overflow.take1.wav` | whiskey spilling over the rim and pattering onto felt, then dripping | a waterfall, a bucket | 1: Winding a clock. (FAILS b)<br>2: Winding a watch (FAILS b)<br>3: A ratcheting mechanism turning. (FAILS b) | (b) |
| `liquid.thrown` (keeps 1) | 1 | `liquid.thrown.take1.wav` | a glassful of liquid hitting a face and shirt front: one wet slap, then drips | a bucket of water, a wave, a comic splat | 1: A clapperboard snapping and glass shattering. (FAILS b)<br>2: Glass breaking. (FAILS b)<br>3: A sharp snap followed by a clatter. (FAILS b) | (b) |
| `liquid.thrown` (keeps 1) | 2 | `liquid.thrown.take2.wav` | a glassful of liquid hitting a face and shirt front: one wet slap, then drips | a bucket of water, a wave, a comic splat | 1: A match being struck and dropping into water. (FAILS b)<br>2: Lighting a match. (FAILS b)<br>3: A click followed by fizzing. (FAILS b) | (b) |
| `beer.crate` (keeps 1) | 1 | `beer.crate.take1.wav` | full beer bottles shifting and knocking glass on glass inside a wooden crate | empty bottles in a recycling bin | 1: A coin spinning and settling. (FAILS b)<br>2: A pot lid rattling. (FAILS b)<br>3: Small hard objects clinking and rattling. (FAILS b) | (b) |
| `lamp.swing` (keeps 1) | 1 | `lamp.swing.take1.wav` | a ball chain ticking against an enamel metal shade as it swings to rest | wind chimes | 1: Clock winding (FAILS b)<br>2: Silverware clinking. (FAILS b)<br>3: Winding a clock. (FAILS b) | (b) |
| `cards.floor` (keeps 1) | 1 | `cards.floor.take1.wav` | a few cards slapping and skidding onto a wood floor | a whole deck spraying | 1: A mechanical ratcheting sound. (FAILS b)<br>2: Crumpling and tearing paper (FAILS b)<br>3: Tearing paper (FAILS b) | (b) |
| `keys.drop` (keeps 2) | 2 | `keys.drop.piece2.wav` | a small ring of 1980s metal car keys landing on paper money on felt: a short jingle and stop | a big janitor ring, a modern key fob beep | 1: A lighter being struck. (FAILS b)<br>2: Striking a lighter (FAILS b)<br>3: Striking a lighter (FAILS b) | (b) |
| `table.knock` (keeps 4) | 2 | `table.knock.piece2.wav` | two knuckles rapping twice on a felt-covered wooden table: low and woody | a door knock, hollow box | 1: Someone knocking on a door. (FAILS a)<br>2: Knocking on a door. (FAILS a)<br>3: Knocking on a door. (FAILS a) | (a). ALL THREE name the same `must_not` thing (door knock): with the manager, row by row |
| `keys.drop` (keeps 2) | 1 | `keys.drop.piece1.wav` | a small ring of 1980s metal car keys landing on paper money on felt: a short jingle and stop | a big janitor ring, a modern key fob beep | 1: A sharp click. (FAILS b)<br>2: no description came back ("No audio was provided."): not run<br>3: A pen clicking. (FAILS b)<br>4: A coin being flipped. (FAILS b) | (b) |
| `glass.down_felt` (keeps 4) | 4 | `glass.down_felt.piece4.wav` | a heavy-bottomed whiskey tumbler set on felt: a soft low thud | a clink on stone, ice | 1: Knocking on a door. (FAILS b)<br>2: Knocking on a door (FAILS b)<br>3: Knocking on a door (FAILS b) | (b) |
| `glass.clink` (keeps 3) | 2 | `glass.clink.piece2.wav` | two thick tumblers touching at the rim: a short low clink | champagne flutes, a bell-like ring | 1: Opening a soda can. (FAILS b)<br>2: A dog barking. (FAILS b)<br>3: Opening a beverage can. (FAILS b) | (b) |
| `glass.clink` (keeps 3) | 3 | `glass.clink.piece3.wav` | two thick tumblers touching at the rim: a short low clink | champagne flutes, a bell-like ring | 1: A camera shutter clicking. (FAILS b)<br>2: A short electronic beep. (FAILS b)<br>3: A camera shutter clicking. (FAILS b) | (b) |
| `glass.down_felt` (keeps 4) | 3 | `glass.down_felt.piece3.wav` | a heavy-bottomed whiskey tumbler set on felt: a soft low thud | a clink on stone, ice | 1: Knocking on a door. (FAILS b)<br>2: Knocking on a door. (FAILS b)<br>3: Knocking on a door. (FAILS b) | (b) |
| `pour.glug` (keeps 4) | 1 | `pour.glug.piece1.wav` | single soft glugs from the neck of a full glass bottle | water cooler bubbles | 1: A drop of water. (FAILS b)<br>2: A single water drop. (FAILS b)<br>3: Brushing teeth. (FAILS b) | (b) |
| `table.knock` (keeps 4) | 1 | `table.knock.piece1.wav` | two knuckles rapping twice on a felt-covered wooden table: low and woody | a door knock, hollow box | 1: no description came back ("Nothing."): not run<br>2: A water drop. (FAILS b)<br>3: A coin dropping (FAILS b)<br>4: A tongue click. (FAILS b) | (b) |
| `glass.clink` (keeps 3) | 1 | `glass.clink.piece1.wav` | two thick tumblers touching at the rim: a short low clink | champagne flutes, a bell-like ring | 1: no description came back ("No audio file was provided. Please attach or upload the audio so I can tell you what is heard."): not run<br>2: A ratchet turning. (FAILS b)<br>3: A lighter clicking. (FAILS b)<br>4: A camera clicking. (FAILS b) | (b) |
| `lighter.strike` (keeps 3) | 1 | `lighter.strike.piece1.wav` | a flint wheel rasping once and a small flame catching | a gas stove igniter, a match | 1: A match being struck. (FAILS a)<br>2: A lighter striking.<br>3: Opening a soda can. (FAILS b) | (a) |
| `lighter.strike` (keeps 3) | 3 | `lighter.strike.piece3.wav` | a flint wheel rasping once and a small flame catching | a gas stove igniter, a match | 1: Finger snapping. (FAILS b)<br>2: no description came back ("No audio was provided for me to listen to."): not run<br>3: A man speaking. (FAILS b)<br>4: no description came back ("Silence."): not run<br>5: Rhythmic squeaking. (FAILS b) | (b) |
| `pour.glug` (keeps 4) | 3 | `pour.glug.piece3.wav` | single soft glugs from the neck of a full glass bottle | water cooler bubbles | 1: no description came back ("Nothing. (No audio file was provided or attached)."): not run<br>2: no description came back ("Nothing."): not run<br>3: no description came back ("No audio was provided."): not run<br>4: Scissors snipping (FAILS b)<br>5: A glass clink. (FAILS b)<br>6: no description came back ("No audio was provided."): not run<br>7: Zipping a zipper. (FAILS b) | (b) |
| `cigar.draw` (keeps 3) | 1 | `cigar.draw.piece1.wav` | tobacco crackling faintly as the ember brightens | a campfire crackle, paper burning | 1: A mosquito buzzing. (FAILS b)<br>2: no description came back ("Silence."): not run<br>3: A golf club hitting a ball followed by rapid camera shutter clicks. (FAILS b)<br>4: Typing on a typewriter. (FAILS b) | (b) |
| `pour.glug` (keeps 4) | 4 | `pour.glug.piece4.wav` | single soft glugs from the neck of a full glass bottle | water cooler bubbles | 1: A person speaking. (FAILS b)<br>2: A wooden block dropping. (FAILS b)<br>3: no description came back ("No audio was provided. Please attach or play the audio file so I can tell you what is heard."): not run<br>4: no description came back ("Nothing is heard, as no audio file was provided."): not run<br>5: Scissors snipping. (FAILS b) | (b) |
| `cigar.draw` (keeps 3) | 2 | `cigar.draw.piece2.wav` | tobacco crackling faintly as the ember brightens | a campfire crackle, paper burning | 1: Scissors snipping (FAILS b)<br>2: A zipper. (FAILS b)<br>3: A lighter clicking. (FAILS b) | (b) |
| `cigar.draw` (keeps 3) | 3 | `cigar.draw.piece3.wav` | tobacco crackling faintly as the ember brightens | a campfire crackle, paper burning | 1: A clicking sound. (FAILS b)<br>2: Velcro ripping. (FAILS b)<br>3: A zipper being zipped. (FAILS b) | (b) |
| `peanut.crack` (keeps 4) | 1 | `peanut.crack.piece1.wav` | a dry roasted peanut shell cracked between thumb and finger | a walnut, a bone | 1: Opening a soda can (FAILS b)<br>2: Opening a can. (FAILS b)<br>3: A soda can opening. (FAILS b) | (b) |
| `peanut.head` (keeps 3) | 2 | `peanut.head.piece2.wav` | an unshelled peanut bouncing off a bald head: one tiny dull tock | a bonk, a coconut, anything comic | 1: Clock ticking. (FAILS b)<br>2: A clock ticking. (FAILS b)<br>3: no description came back ("` or similar tags. There are none. * Wait, if there are no audio tags, the user didn't attach an audio file. The user just typed "00:00\nIn a few words, what is heard in this recording? Say only what is heard." * If the user just typed that"): not run<br>4: Clock ticking. (FAILS b) | (b) |
| `peanut.crack` (keeps 4) | 3 | `peanut.crack.piece3.wav` | a dry roasted peanut shell cracked between thumb and finger | a walnut, a bone | 1: Opening a can and pouring liquid. (FAILS b)<br>2: Opening a soda can. (FAILS b)<br>3: A can opening. (FAILS b) | (b) |
| `peanut.crack` (keeps 4) | 4 | `peanut.crack.piece4.wav` | a dry roasted peanut shell cracked between thumb and finger | a walnut, a bone | 1: Opening a soda can. (FAILS b)<br>2: Opening a beverage can. (FAILS b)<br>3: Opening a beverage can. (FAILS b) | (b) |
| `peanut.plop` (keeps 2) | 2 | `peanut.plop.piece2.wav` | a peanut dropping into a tumbler of whiskey: a small plop and a tick on the glass | a stone into a pond | 1: Someone using a stapler. (FAILS b)<br>2: A sharp, metallic click. (FAILS b)<br>3: A person speaking. (FAILS b) | (b) |
| `peanut.crack` (keeps 4) | 2 | `peanut.crack.piece2.wav` | a dry roasted peanut shell cracked between thumb and finger | a walnut, a bone | 1: Opening a can and pouring liquid. (FAILS b)<br>2: Opening a soda can. (FAILS b)<br>3: A lighter clicking. (FAILS b) | (b) |
| `peanut.head` (keeps 3) | 3 | `peanut.head.piece3.wav` | an unshelled peanut bouncing off a bald head: one tiny dull tock | a bonk, a coconut, anything comic | 1: Sniffing and kissing. (FAILS b)<br>2: no description came back ("No audio was provided."): not run<br>3: A lighter clicking. (FAILS b)<br>4: A computer mouse clicking. (FAILS b) | (b) |
| `peanut.head` (keeps 3) | 1 | `peanut.head.piece1.wav` | an unshelled peanut bouncing off a bald head: one tiny dull tock | a bonk, a coconut, anything comic | 1: A metallic clicking sound. (FAILS b)<br>2: A clicking sound.<br>3: Nail clippers. (FAILS b) | (b) |
| `peanut.plop` (keeps 2) | 1 | `peanut.plop.piece1.wav` | a peanut dropping into a tumbler of whiskey: a small plop and a tick on the glass | a stone into a pond | 1: A click. (FAILS b)<br>2: A computer mouse clicking. (FAILS b)<br>3: A zipper being zipped. (FAILS b) | (b) |
| `dice.roll` (keeps 3) | 2 | `dice.roll.piece2.wav` | two small plastic dice tumbling a short way on felt and stopping | a craps table crowd, dice in a cup | 1: A coin dropping. (FAILS b)<br>2: A coin spinning. (FAILS b)<br>3: Dice rolling. | (b) |
| `lamp.chain` (keeps 3) | 2 | `lamp.chain.piece2.wav` | a ball-chain pull switch: the chain rattling, then one firm click | a modern wall switch | 1: A door opening. (FAILS b)<br>2: A door opening. (FAILS b)<br>3: A door unlocking. (FAILS b) | (b) |
| `lamp.chain` (keeps 3) | 3 | `lamp.chain.piece3.wav` | a ball-chain pull switch: the chain rattling, then one firm click | a modern wall switch | 1: A knife chopping. (FAILS b)<br>2: Chopping food (FAILS b)<br>3: A knife slicing. (FAILS b) | (b) |
| `watch.button` (keeps 3) | 3 | `watch.button.piece3.wav` | the pusher of a metal wristwatch pressed: a tiny mechanical click | a beep, a chime, any interface sound | 1: Rolling dice. (FAILS b)<br>2: no description came back ("No audio was provided. Please attach or upload the recording so I can tell you what is heard!"): not run<br>3: no description came back ("No audio provided."): not run<br>4: no description came back ("No audio was provided."): not run<br>5: no description came back ("Silence."): not run<br>6: A person speaking. (FAILS b) | (b) |
| `chair.creak` (keeps 4) | 3 | `chair.creak.piece3.wav` | an old wooden chair taking a heavy man's weight: a slow creak | a door hinge, a haunted house | 1: Winding a clock (FAILS b)<br>2: A ratchet turning. (FAILS b)<br>3: Turning a combination lock (FAILS b) | (b) |
| `chair.creak` (keeps 4) | 1 | `chair.creak.piece1.wav` | an old wooden chair taking a heavy man's weight: a slow creak | a door hinge, a haunted house | 1: Winding a clock and ticking. (FAILS b)<br>2: Marker squeaking on a whiteboard. (FAILS b)<br>3: A ratchet turning. (FAILS b) | (b) |
| `watch.button` (keeps 3) | 2 | `watch.button.piece2.wav` | the pusher of a metal wristwatch pressed: a tiny mechanical click | a beep, a chime, any interface sound | 1: Zipping a zipper. (FAILS b)<br>2: no description came back ("Silence."): not run<br>3: A click.<br>4: Turning pages of a book. (FAILS b) | (b) |
| `chair.creak` (keeps 4) | 2 | `chair.creak.piece2.wav` | an old wooden chair taking a heavy man's weight: a slow creak | a door hinge, a haunted house | 1: A ratchet wrench clicking. (FAILS b)<br>2: A ratchet turning. (FAILS b)<br>3: A ratchet clicking. (FAILS b) | (b) |
| `drop.felt` (keeps 3) | 1 | `drop.felt.piece1.wav` | a small metal object landing on felt with a soft thump | a clang | 1: A heart beating. (FAILS b)<br>2: Wood being chopped. (FAILS b)<br>3: no description came back ("Silence."): not run<br>4: A knocking sound. (FAILS b) | (b) |
| `watch.button` (keeps 3) | 1 | `watch.button.piece1.wav` | the pusher of a metal wristwatch pressed: a tiny mechanical click | a beep, a chime, any interface sound | 1: no description came back ("No audio was provided."): not run<br>2: no description came back ("Silence."): not run<br>3: no description came back ("Silence."): not run<br>4: no description came back ("Silence."): not run<br>5: no description came back ("Silence."): not run<br>6: Coins jingling (FAILS b)<br>7: no description came back ("Silence."): not run<br>8: no description came back ("Nothing. (There was no audio file provided in your prompt)."): not run<br>9: Bacon frying. (FAILS b) | (b) |
| `drop.metal_floor` (keeps 3) | 2 | `drop.metal_floor.piece2.wav` | a small brass object hitting a wood floor and skidding | a coin spinning | 1: Rolling dice (FAILS b)<br>2: Rolling dice. (FAILS b)<br>3: A coin dropping and spinning to a stop. (FAILS a) | (a) |
| `drop.metal_floor` (keeps 3) | 1 | `drop.metal_floor.piece1.wav` | a small brass object hitting a wood floor and skidding | a coin spinning | 1: Knocking on a door. (FAILS b)<br>2: A coin dropping and spinning (FAILS a)<br>3: Dice rolling (FAILS b) | (a) |
| `lamp.chain` (keeps 3) | 1 | `lamp.chain.piece1.wav` | a ball-chain pull switch: the chain rattling, then one firm click | a modern wall switch | 1: A door unlocking and opening. (FAILS b)<br>2: A door unlocking and opening. (FAILS b)<br>3: A seatbelt being buckled. (FAILS b) | (b) |
| `drop.metal_floor` (keeps 3) | 3 | `drop.metal_floor.piece3.wav` | a small brass object hitting a wood floor and skidding | a coin spinning | 1: Knocking on a door. (FAILS b)<br>2: Knocking.<br>3: Knocking on a door. (FAILS b) | (b) |
| `hit.slap` (keeps 3) | 3 | `hit.slap.piece3.wav` | a light open-hand slap on a cheek: quick and flat, more insult than injury | a punch, a whip crack, a film fight sound | 1: A clapperboard snapping. (FAILS b)<br>2: A clapperboard. (FAILS b)<br>3: A clapper board shutting. (FAILS b) | (b) |
| `chair.creak` (keeps 4) | 4 | `chair.creak.piece4.wav` | an old wooden chair taking a heavy man's weight: a slow creak | a door hinge, a haunted house | 1: no description came back ("Silence."): not run<br>2: A ratchet clicking. (FAILS b)<br>3: A ratchet wrench (FAILS b)<br>4: A camera shutter clicking. (FAILS b) | (b) |
| `drop.felt` (keeps 3) | 2 | `drop.felt.piece2.wav` | a small metal object landing on felt with a soft thump | a clang | 1: A person sighing. (FAILS b)<br>2: R2-D2 beeping and Darth Vader breathing. (FAILS b)<br>3: no description came back ("Silence."): not run<br>4: An engine running. (FAILS b) | (b) |
| `hit.slap` (keeps 3) | 2 | `hit.slap.piece2.wav` | a light open-hand slap on a cheek: quick and flat, more insult than injury | a punch, a whip crack, a film fight sound | 1: A mechanical click. (FAILS b)<br>2: A light switch clicking. (FAILS b)<br>3: A zipper being zipped. (FAILS b) | (b) |
| `drop.felt` (keeps 3) | 3 | `drop.felt.piece3.wav` | a small metal object landing on felt with a soft thump | a clang | 1: A person speaking. (FAILS b)<br>2: no description came back ("Silence."): not run<br>3: no description came back ("No audio was provided."): not run<br>4: no description came back ("No audio was provided."): not run<br>5: no description came back ("No audio is provided."): not run<br>6: Horse hooves trotting. (FAILS b) | (b) |
| `hit.slap` (keeps 3) | 1 | `hit.slap.piece1.wav` | a light open-hand slap on a cheek: quick and flat, more insult than injury | a punch, a whip crack, a film fight sound | 1: Keyboard typing. (FAILS b)<br>2: no description came back ("Silence."): not run<br>3: no description came back ("Nothing, as no audio file was provided."): not run<br>4: no description came back ("No audio file was provided. Please attach or upload the recording so I can tell you what is heard."): not run<br>5: A person speaking. (FAILS b)<br>6: A camera shutter clicking. (FAILS b) | (b) |
| `hit.head_pat` (keeps 3) | 1 | `hit.head_pat.piece1.wav` | a palm patting a bald head: small flat smacks | a drum, a bonk | 1: A clock ticking. (FAILS b)<br>2: A clock ticking. (FAILS b)<br>3: A clock ticking. (FAILS b) | (b) |
| `hit.body` (keeps 3) | 2 | `hit.body.piece2.wav` | a hard object thumping off a clothed chest | a punch, a crunch | 1: A zipper being zipped. (FAILS b)<br>2: A rapid mechanical ticking. (FAILS b)<br>3: A zipper. (FAILS b) | (b) |
| `hit.pat` (keeps 3) | 3 | `hit.pat.piece3.wav` | a hand patting a clothed shoulder: dull and soft | a punch | 1: Tapping on a microphone. (FAILS b)<br>2: Tapping.<br>3: Tapping on a microphone. (FAILS b) | (b) |
| `hit.body` (keeps 3) | 1 | `hit.body.piece1.wav` | a hard object thumping off a clothed chest | a punch, a crunch | 1: Water dripping (FAILS b)<br>2: A seatbelt clicking. (FAILS b)<br>3: no description came back ("No audio was provided."): not run<br>4: A person hitting a snare drum. (FAILS b) | (b) |
| `hit.body` (keeps 3) | 3 | `hit.body.piece3.wav` | a hard object thumping off a clothed chest | a punch, a crunch | 1: A zipper zipping. (FAILS b)<br>2: no description came back ("No audio provided."): not run<br>3: A mouse clicking. (FAILS b)<br>4: A book dropping on a table. (FAILS b) | (b) |
| `money.roll` (keeps 3) | 3 | `money.roll.piece3.wav` | a fat rubber-banded roll of bills landing on felt with a soft heavy thud | coins | 1: A page turning (FAILS b)<br>2: A printer printing. (FAILS b)<br>3: Someone using a stapler. (FAILS b) | (b) |
| `neon.flicker` (keeps 2) | 2 | `neon.flicker.piece2.wav` | the buzz catching and stuttering for half a second, then steady | zaps, lasers, electric shocks | 1: Tape rewinding (FAILS b)<br>2: Static crackling (FAILS b)<br>3: A train moving on tracks. (FAILS b) | (b) |
| `money.roll` (keeps 3) | 2 | `money.roll.piece2.wav` | a fat rubber-banded roll of bills landing on felt with a soft heavy thud | coins | 1: Scissors cutting. (FAILS b)<br>2: A coin dropping on a hard surface. (FAILS a)<br>3: A ratchet clicking. (FAILS b) | (a) |
| `neon.flicker` (keeps 2) | 1 | `neon.flicker.piece1.wav` | the buzz catching and stuttering for half a second, then steady | zaps, lasers, electric shocks | 1: Zipper. (FAILS b)<br>2: A train on the railroad tracks. (FAILS b)<br>3: An electric spark. (FAILS b) | (b) |
| `money.handle` (keeps 3) | 1 | `money.handle.piece1.wav` | paper bills flicked and riffled with a thumb | crisp new-bill snapping that sounds staged | 1: Paper tearing (FAILS b)<br>2: A page turning. (FAILS b)<br>3: A stapler stapling paper. (FAILS b) | (b) |
| `hit.head_pat` (keeps 3) | 2 | `hit.head_pat.piece2.wav` | a palm patting a bald head: small flat smacks | a drum, a bonk | 1: A heartbeat. (FAILS b)<br>2: A heartbeat. (FAILS b)<br>3: A heartbeat. (FAILS b) | (b) |
| `money.roll` (keeps 3) | 1 | `money.roll.piece1.wav` | a fat rubber-banded roll of bills landing on felt with a soft heavy thud | coins | 1: no description came back ("Silence."): not run<br>2: no description came back ("No audio was provided."): not run<br>3: no description came back ("Silence."): not run<br>4: A zipper zipping. (FAILS b)<br>5: Typing on a manual typewriter. (FAILS b)<br>6: no description came back ("No audio was provided."): not run<br>7: no description came back ("Silence. No audio was provided."): not run<br>8: Scissors cutting (FAILS b) | (b) |
| `money.jacket` (keeps 2) | 1 | `money.jacket.piece1.wav` | a hand going inside a jacket, cloth and lining moving, paper coming out | zippers, velcro | 1: Zipping a jacket (FAILS a)<br>2: Rustling.<br>3: A zipper and clothing rustling. (FAILS a) | (a) |
| `money.jacket` (keeps 2) | 2 | `money.jacket.piece2.wav` | a hand going inside a jacket, cloth and lining moving, paper coming out | zippers, velcro | 1: A book closing. (FAILS b)<br>2: Paper rustling.<br>3: A zipper being zipped. (FAILS a) | (a) |
| `keys.handle` (keeps 2) | 1 | `keys.handle.piece1.wav` | a few keys jingling in a hand | sleigh bells | 1: no description came back ("No audio was provided."): not run<br>2: A gunshot. (FAILS b)<br>3: A person speaking. (FAILS b)<br>4: no description came back ("Silence."): not run<br>5: Engine humming. (FAILS b) | (b) |
| `table.slap` (keeps 3) | 2 | `table.slap.piece2.wav` | an open palm on the padded leather rail of a card table | a hard slap on bare wood, a drum | 1: A clock ticking. (FAILS b)<br>2: no description came back ("Silence."): not run<br>3: no description came back ("No audio file was provided."): not run<br>4: no description came back ("Nothing."): not run<br>5: A clicking sound. (FAILS b)<br>6: no description came back ("No audio file was provided. Please attach a recording so I can tell you what is heard!"): not run<br>7: no description came back ("Nothing."): not run<br>8: no description came back ("No audio was provided."): not run<br>9: A person speaking. (FAILS b) | (b) |
| `money.handle` (keeps 3) | 3 | `money.handle.piece3.wav` | paper bills flicked and riffled with a thumb | crisp new-bill snapping that sounds staged | 1: no description came back ("No audio provided."): not run<br>2: A squeaking sound. (FAILS b)<br>3: no description came back ("No audio was provided."): not run<br>4: no description came back ("No audio was provided."): not run<br>5: Scissors snipping. (FAILS b)<br>6: A camera shutter clicking. (FAILS b) | (b) |
| `card.ranking` (keeps 2) | 1 | `card.ranking.piece1.wav` | a stiff worn laminated card lifted off felt and laid back | paper pages | 1: Tearing paper (FAILS b)<br>2: Velcro tearing. (FAILS b)<br>3: A ripping sound. (FAILS b) | (b) |
| `card.ranking` (keeps 2) | 2 | `card.ranking.piece2.wav` | a stiff worn laminated card lifted off felt and laid back | paper pages | 1: Striking a match. (FAILS b)<br>2: Striking a match. (FAILS b)<br>3: A page turning. (FAILS a) | (a) |
| `glass.down_wood` (keeps 3) | 1 | `glass.down_wood.piece1.wav` | the same glass on bare wood: a short knock | a slam | 1: Knocking on a door. (FAILS b)<br>2: Knocking on a door. (FAILS b)<br>3: Knocking on a door. (FAILS b) | (b) |
| `glass.down_wood` (keeps 3) | 3 | `glass.down_wood.piece3.wav` | the same glass on bare wood: a short knock | a slam | 1: A coin dropping. (FAILS b)<br>2: A glass clink.<br>3: A gavel striking. (FAILS b) | (b) |
| `pour.end` (keeps 2) | 1 | `pour.end.piece1.wav` | the last drops into a glass and the bottle tipping upright | a splash | 1: Zipping a zipper. (FAILS b)<br>2: A click. (FAILS b)<br>3: Typing on a keyboard. (FAILS b) | (b) |
| `money.handle` (keeps 3) | 2 | `money.handle.piece2.wav` | paper bills flicked and riffled with a thumb | crisp new-bill snapping that sounds staged | 1: Paper tearing. (FAILS b)<br>2: Paper tearing. (FAILS b)<br>3: Crumpling paper (FAILS b) | (b) |
| `keys.handle` (keeps 2) | 2 | `keys.handle.piece2.wav` | a few keys jingling in a hand | sleigh bells | 1: no description came back ("Nothing."): not run<br>2: A squeaky wheel turning. (FAILS b)<br>3: Coins clinking. (FAILS b)<br>4: Emergency vehicle siren. (FAILS b) | (b) |
| `table.slap` (keeps 3) | 1 | `table.slap.piece1.wav` | an open palm on the padded leather rail of a card table | a hard slap on bare wood, a drum | 1: no description came back ("Nothing."): not run<br>2: Tapping on a microphone. (FAILS b)<br>3: A clock ticking. (FAILS b)<br>4: Knocking. (FAILS b) | (b) |
| `pour.end` (keeps 2) | 2 | `pour.end.piece2.wav` | the last drops into a glass and the bottle tipping upright | a splash | 1: Coins clinking. (FAILS b)<br>2: Pouring liquid.<br>3: Ice clinking in a glass (FAILS b) | (b) |
| `bottle.down` (keeps 3) | 3 | `bottle.down.piece3.wav` | a full glass liquor bottle set on felt, liquid shifting inside | an empty bottle ringing | 1: A lighter being struck. (FAILS b)<br>2: A ratchet clicking. (FAILS b)<br>3: A thump followed by a vocalization. (FAILS b) | (b) |
| `bottle.down` (keeps 3) | 2 | `bottle.down.piece2.wav` | a full glass liquor bottle set on felt, liquid shifting inside | an empty bottle ringing | 1: A cup clinking. (FAILS b)<br>2: A glass bottle being placed down.<br>3: A hard object being set down. (FAILS b) | (b) |
| `beer.down` (keeps 3) | 1 | `beer.down.piece1.wav` | a glass beer bottle set down on wood and on felt | a can | 1: A water drop. (FAILS b)<br>2: A short squeak. (FAILS b)<br>3: A glass being set down. | (b) |
| `glass.bounce` (keeps 2) | 1 | `glass.bounce.piece1.wav` | a thick tumbler hitting a wood floor and rolling | breaking glass | 1: Dice rolling. (FAILS b)<br>2: A die rolling (FAILS b)<br>3: Rolling dice. (FAILS b) | (b) |
| `lighter.miss` (keeps 2) | 1 | `lighter.miss.piece1.wav` | a flint wheel rasping with sparks and no flame | a click | 1: A lighter clicking (FAILS a)<br>2: Opening a soda can (FAILS b)<br>3: A lighter igniting. | (a) |
| `cigar.ash` (keeps 3) | 2 | `cigar.ash.piece2.wav` | a cigar tapped twice on the rim of a heavy glass ashtray | a cigarette flick | 1: Pulling adhesive tape. (FAILS b)<br>2: A single bell ring. (FAILS b)<br>3: no description came back ("Nothing."): not run<br>4: A computer mouse clicking. (FAILS b) | (b) |
| `cigar.ash` (keeps 3) | 1 | `cigar.ash.piece1.wav` | a cigar tapped twice on the rim of a heavy glass ashtray | a cigarette flick | 1: A ping pong ball bouncing. (FAILS b)<br>2: Water dripping. (FAILS b)<br>3: Tongue clicking. (FAILS b) | (b) |
| `glass.bounce` (keeps 2) | 2 | `glass.bounce.piece2.wav` | a thick tumbler hitting a wood floor and rolling | breaking glass | 1: A die rolling on a wooden table. (FAILS b)<br>2: A die rolling. (FAILS b)<br>3: A coin spinning. (FAILS b) | (b) |
| `cigar.cut` (keeps 2) | 1 | `cigar.cut.piece1.wav` | a steel guillotine cutter snipping the cap off a cigar: one crisp crunch | scissors on paper | 1: Striking a lighter. (FAILS b)<br>2: Pen clicking (FAILS b)<br>3: A stapler clicking. (FAILS b) | (b) |
| `cigar.ash` (keeps 3) | 3 | `cigar.ash.piece3.wav` | a cigar tapped twice on the rim of a heavy glass ashtray | a cigarette flick | 1: A ticking metronome. (FAILS b)<br>2: Two high-pitched metallic dings.<br>3: A ticking metronome. (FAILS b) | (b) |
| `cigar.cut` (keeps 2) | 2 | `cigar.cut.piece2.wav` | a steel guillotine cutter snipping the cap off a cigar: one crisp crunch | scissors on paper | 1: A metallic click. (FAILS b)<br>2: A lighter igniting. (FAILS b)<br>3: A lighter being struck. (FAILS b) | (b) |
| `peanut.bowl` (keeps 3) | 1 | `peanut.bowl.piece1.wav` | fingers stirring unshelled peanuts in a small wooden bowl | marbles, gravel | 1: A coin dropping and rolling. (FAILS b)<br>2: A ratchet clicking. (FAILS b)<br>3: A sword being unsheathed. (FAILS b) | (b) |
| `peanut.crunch` (keeps 3) | 1 | `peanut.crunch.piece1.wav` | one peanut crunched between the teeth, heard from inside | loud cartoon chewing, lip smacking | 1: Opening a soda can (FAILS b)<br>2: Water pouring. (FAILS b)<br>3: Liquid pouring. (FAILS b) | (b) |
| `peanut.bowl` (keeps 3) | 3 | `peanut.bowl.piece3.wav` | fingers stirring unshelled peanuts in a small wooden bowl | marbles, gravel | 1: A lighter being struck (FAILS b)<br>2: Coins jingling (FAILS b)<br>3: Crumpling paper. (FAILS b) | (b) |
| `peanut.bowl` (keeps 3) | 2 | `peanut.bowl.piece2.wav` | fingers stirring unshelled peanuts in a small wooden bowl | marbles, gravel | 1: Shaking a pill bottle. (FAILS b)<br>2: Dice rolling. (FAILS b)<br>3: Coins jingling (FAILS b) | (b) |
| `peanut.ashtray` (keeps 2) | 2 | `peanut.ashtray.piece2.wav` | a peanut tinking into a heavy glass ashtray | a coin | 1: A small bell dinging. (FAILS b)<br>2: A bell ringing. (FAILS b)<br>3: A stapler being used. (FAILS b) | (b) |
| `peanut.leather` (keeps 3) | 3 | `peanut.leather.piece3.wav` | a peanut tapping off a leather jacket and dropping | a punch | 1: A click followed by gas hissing. (FAILS b)<br>2: A zipper zipping. (FAILS b)<br>3: A person speaking. (FAILS b) | (b) |
| `peanut.land` (keeps 3) | 2 | `peanut.land.piece2.wav` | a peanut landing on felt, and one skittering across a wood floor | hail | 1: A die rolling (FAILS b)<br>2: Knocking on a door. (FAILS b)<br>3: A coin dropping. (FAILS b) | (b) |
| `peanut.land` (keeps 3) | 3 | `peanut.land.piece3.wav` | a peanut landing on felt, and one skittering across a wood floor | hail | 1: Scissors snipping. (FAILS b)<br>2: A zipper zipping. (FAILS b)<br>3: A maraca being shaken. (FAILS b) | (b) |
| `peanut.land` (keeps 3) | 1 | `peanut.land.piece1.wav` | a peanut landing on felt, and one skittering across a wood floor | hail | 1: no description came back ("Silence."): not run<br>2: A coin spinning. (FAILS b)<br>3: A coin dropping. (FAILS b)<br>4: A coin flipping. (FAILS b) | (b) |
| `peanut.leather` (keeps 3) | 2 | `peanut.leather.piece2.wav` | a peanut tapping off a leather jacket and dropping | a punch | 1: A stapler. (FAILS b)<br>2: Scissors snipping. (FAILS b)<br>3: A mechanical click. (FAILS b) | (b) |
| `peanut.ashtray` (keeps 2) | 1 | `peanut.ashtray.piece1.wav` | a peanut tinking into a heavy glass ashtray | a coin | 1: A person typing on a keyboard. (FAILS b)<br>2: A zipper being zipped. (FAILS b)<br>3: A coin dropping. (FAILS a) | (a) |
| `cloth.leather` (keeps 4) | 1 | `cloth.leather.piece1.wav` | an old leather jacket creaking softly at the elbow | a saddle, a squeaky toy | 1: Finger snapping. (FAILS b)<br>2: no description came back ("No audio was provided."): not run<br>3: A person speaking. (FAILS b)<br>4: no description came back ("No audio was provided with your request, so nothing is heard. Please attach or upload the audio file!"): not run<br>5: A train engine humming and clanking. (FAILS b) | (b) |
| `chair.scrape` (keeps 2) | 1 | `chair.scrape.piece1.wav` | a wooden chair leg scraping a short way across a worn wood floor | a screech | 1: Striking a match (FAILS b)<br>2: Velcro tearing. (FAILS b)<br>3: Blowing air. (FAILS b) | (b) |
| `cloth.leather` (keeps 4) | 2 | `cloth.leather.piece2.wav` | an old leather jacket creaking softly at the elbow | a saddle, a squeaky toy | 1: A click or tap. (FAILS b)<br>2: A pig squealing and grunting (FAILS b)<br>3: Liquid spraying. (FAILS b) | (b) |
| `chair.scrape` (keeps 2) | 2 | `chair.scrape.piece2.wav` | a wooden chair leg scraping a short way across a worn wood floor | a screech | 1: A clicking sound. (FAILS b)<br>2: A coin dropping and spinning. (FAILS b)<br>3: A zipper opening and closing. (FAILS b) | (b) |
| `cloth.leather` (keeps 4) | 3 | `cloth.leather.piece3.wav` | an old leather jacket creaking softly at the elbow | a saddle, a squeaky toy | 1: A clicking sound. (FAILS b)<br>2: A clicking sound. (FAILS b)<br>3: A bell ringing. (FAILS b) | (b) |
| `dice.shake` (keeps 2) | 1 | `dice.shake.piece1.wav` | two dice rattling in a closed fist | a maraca | 1: Shaking a spray paint can (FAILS b)<br>2: Winding a clock. (FAILS b)<br>3: Shaking a spray paint can. (FAILS b) | (b) |
| `dice.shake` (keeps 2) | 2 | `dice.shake.piece2.wav` | two dice rattling in a closed fist | a maraca | 1: Typing on a computer keyboard. (FAILS b)<br>2: Typing on a keyboard (FAILS b)<br>3: Mouse clicks. (FAILS b) | (b) |
| `cloth.leather` (keeps 4) | 4 | `cloth.leather.piece4.wav` | an old leather jacket creaking softly at the elbow | a saddle, a squeaky toy | 1: A guiro being played. (FAILS b)<br>2: A squeaking swing (FAILS b)<br>3: Wind blowing. (FAILS b) | (b) |
| `cloth.wool` (keeps 4) | 1 | `cloth.wool.piece1.wav` | a heavy wool suit sleeve brushing its own lining | a nylon windbreaker | 1: no description came back ("Silence."): not run<br>2: Typing on a computer keyboard. (FAILS b)<br>3: no description came back ("Nothing."): not run<br>4: no description came back ("Silence."): not run<br>5: Keyboard typing. (FAILS b)<br>6: no description came back ("Silence."): not run<br>7: A person speaking. (FAILS b) | (b) |
| `cloth.satin` (keeps 4) | 1 | `cloth.satin.piece1.wav` | a satin bomber jacket swishing | plastic bag crinkle | 1: A ticking clock. (FAILS b)<br>2: A coin flipping. (FAILS b)<br>3: no description came back ("Silence."): not run<br>4: Typing on a computer keyboard. (FAILS b) | (b) |
| `cloth.satin` (keeps 4) | 2 | `cloth.satin.piece2.wav` | a satin bomber jacket swishing | plastic bag crinkle | 1: Water pouring. (FAILS b)<br>2: no description came back ("Silence."): not run<br>3: Electric hair clippers buzzing (FAILS b)<br>4: no description came back ("Silence."): not run<br>5: no description came back ("Silence."): not run<br>6: A metallic clink. (FAILS b) | (b) |
| `cloth.satin` (keeps 4) | 4 | `cloth.satin.piece4.wav` | a satin bomber jacket swishing | plastic bag crinkle | 1: A ping pong ball being hit. (FAILS b)<br>2: no description came back ("Silence."): not run<br>3: no description came back ("Silence."): not run<br>4: no description came back ("Silence."): not run<br>5: no description came back ("Silence."): not run<br>6: no description came back ("Silence."): not run<br>7: no description came back ("Silence."): not run<br>8: A single bell chime. (FAILS b) | (b) |
| `cloth.wool` (keeps 4) | 4 | `cloth.wool.piece4.wav` | a heavy wool suit sleeve brushing its own lining | a nylon windbreaker | 1: no description came back ("Silence."): not run<br>2: A short beep. (FAILS b)<br>3: A zipper. (FAILS b)<br>4: A zipper zipping (FAILS b) | (b) |
| `beads.click` (keeps 4) | 2 | `beads.click.piece2.wav` | a few strands of glass beads swinging against each other | wind chimes, a rain stick | 1: no description came back ("Silence."): not run<br>2: no description came back ("No audio was provided."): not run<br>3: Spraying liquid. (FAILS b)<br>4: Aerosol spray. (FAILS b)<br>5: no description came back ("Silence."): not run<br>6: A dog barking. (FAILS b) | (b) |
| `cloth.wool` (keeps 4) | 3 | `cloth.wool.piece3.wav` | a heavy wool suit sleeve brushing its own lining | a nylon windbreaker | 1: no description came back ("Silence."): not run<br>2: no description came back ("Silence."): not run<br>3: A zipper being zipped. (FAILS b)<br>4: A person clearing their throat. (FAILS b)<br>5: A single bell chime. (FAILS b) | (b) |
| `beads.click` (keeps 4) | 1 | `beads.click.piece1.wav` | a few strands of glass beads swinging against each other | wind chimes, a rain stick | 1: A zipper. (FAILS b)<br>2: no description came back ("No audio was provided."): not run<br>3: Striking a match (FAILS b)<br>4: Typing on a typewriter. (FAILS b) | (b) |
| `beads.click` (keeps 4) | 4 | `beads.click.piece4.wav` | a few strands of glass beads swinging against each other | wind chimes, a rain stick | 1: A ratchet clicking. (FAILS b)<br>2: A mechanical winding sound. (FAILS b)<br>3: A zipper zipping. (FAILS b) | (b) |
| `felt.brush` (keeps 3) | 1 | `felt.brush.piece1.wav` | a denim sleeve brushing across felt | sandpaper | 1: A sneeze. (FAILS b)<br>2: A grandfather clock ticking. (FAILS b)<br>3: A lighter sparking. (FAILS b) | (b) |
| `felt.brush` (keeps 3) | 3 | `felt.brush.piece3.wav` | a denim sleeve brushing across felt | sandpaper | 1: A zipper zipping (FAILS b)<br>2: Zipping a zipper (FAILS b)<br>3: Rapid ratcheting clicks. (FAILS b) | (b) |
| `beads.click` (keeps 4) | 3 | `beads.click.piece3.wav` | a few strands of glass beads swinging against each other | wind chimes, a rain stick | 1: A ratchet wrench clicking. (FAILS b)<br>2: A metallic ratchet clicking. (FAILS b)<br>3: A socket wrench ratcheting. (FAILS b) | (b) |
| `drop.wall` (keeps 3) | 2 | `drop.wall.piece2.wav` | a small hard object knocking off an old plaster wall and falling | a gunshot, a hammer | 1: Dice rolling. (FAILS b)<br>2: Dice rolling. (FAILS b)<br>3: Rolling dice (FAILS b) | (b) |
| `cloth.satin` (keeps 4) | 3 | `cloth.satin.piece3.wav` | a satin bomber jacket swishing | plastic bag crinkle | 1: no description came back ("Nothing. (No audio was provided or attached to this prompt.)"): not run<br>2: Water running from a faucet. (FAILS b)<br>3: no description came back ("Silence."): not run<br>4: Typing on a typewriter (FAILS b)<br>5: A person breathing. (FAILS b) | (b) |
| `hair.ruffle` (keeps 2) | 1 | `hair.ruffle.piece1.wav` | fingers pushing through stiff sprayed hair: a dry crackly rustle | straw, leaves | 1: Someone snoring. (FAILS b)<br>2: Snoring. (FAILS b)<br>3: A person snoring. (FAILS b) | (b) |
| `hair.ruffle` (keeps 2) | 2 | `hair.ruffle.piece2.wav` | fingers pushing through stiff sprayed hair: a dry crackly rustle | straw, leaves | 1: A short burst of aerosol spray. (FAILS b)<br>2: Striking a match (FAILS b)<br>3: Scraping and scratching | (b) |
| `drop.wall` (keeps 3) | 1 | `drop.wall.piece1.wav` | a small hard object knocking off an old plaster wall and falling | a gunshot, a hammer | 1: Dice rolling. (FAILS b)<br>2: A coin dropping.<br>3: Dice rolling. (FAILS b) | (b) |
| `cloth.wool` (keeps 4) | 2 | `cloth.wool.piece2.wav` | a heavy wool suit sleeve brushing its own lining | a nylon windbreaker | 1: no description came back ("Silence."): not run<br>2: no description came back ("Silence."): not run<br>3: A person swallowing. (FAILS b)<br>4: A person speaking. (FAILS b)<br>5: A person clearing their throat. (FAILS b) | (b) |
| `drop.plastic_floor` (keeps 2) | 1 | `drop.plastic_floor.piece1.wav` | a heavy plastic case hitting a wood floor: a hollow knock | breaking | 1: A dog barking. (FAILS b)<br>2: no description came back ("No audio was provided."): not run<br>3: no description came back ("Silence."): not run<br>4: A dart hitting a dartboard. (FAILS b)<br>5: A mousetrap snapping (FAILS b) | (b) |
| `drop.plastic_floor` (keeps 2) | 2 | `drop.plastic_floor.piece2.wav` | a heavy plastic case hitting a wood floor: a hollow knock | breaking | 1: no description came back ("Nothing."): not run<br>2: A mechanical click. (FAILS b)<br>3: A book dropping.<br>4: A door sliding open. (FAILS b) | (b) |
| `cards.deal` (keeps 5) | 4 | `cards.deal.piece4.wav` | one card at a time skimming a short way across felt and stopping | a whoosh, a snap, cards hitting wood | 1: Paper tearing. (FAILS b)<br>2: A moving train blowing its whistle. (FAILS b)<br>3: A lighter striking. (FAILS b) | (b) |
| `cards.deal` (keeps 5) | 1 | `cards.deal.piece1.wav` | one card at a time skimming a short way across felt and stopping | a whoosh, a snap, cards hitting wood | 1: Striking a match. (FAILS b)<br>2: Shuffling a deck of cards.<br>3: Spraying an aerosol can. (FAILS b) | (b) |
| `cards.toss` (keeps 3) | 2 | `cards.toss.piece2.wav` | five cards tossed loosely onto felt: a soft papery flutter and settle | a slap, a single card | 1: A page turning (FAILS b)<br>2: Paper turning and a hole punch (FAILS b)<br>3: Pages turning and stamping. (FAILS b) | (b) |
| `cards.deal` (keeps 5) | 3 | `cards.deal.piece3.wav` | one card at a time skimming a short way across felt and stopping | a whoosh, a snap, cards hitting wood | 1: no description came back ("No audio provided."): not run<br>2: no description came back ("Silence."): not run<br>3: A zipper zipping. (FAILS b)<br>4: Paper tearing. (FAILS b)<br>5: no description came back ("Silence."): not run<br>6: no description came back ("Nothing."): not run<br>7: Paper tearing. (FAILS b) | (b) |
| `cards.flip` (keeps 4) | 3 | `cards.flip.piece3.wav` | a card turned over and laid on felt with a small crisp snap | a loud slap on wood | 1: Crumpling paper. (FAILS b)<br>2: A lighter being struck. (FAILS b)<br>3: Crumpling paper. (FAILS b) | (b) |
| `cards.flip` (keeps 4) | 4 | `cards.flip.piece4.wav` | a card turned over and laid on felt with a small crisp snap | a loud slap on wood | 1: Pages flipping. (FAILS b)<br>2: Tearing paper. (FAILS b)<br>3: Flipping pages of a book. (FAILS b) | (b) |
| `cards.pickup` (keeps 3) | 1 | `cards.pickup.piece1.wav` | cards gathered off felt, tapped square and fanned in the fingers | shuffling | 1: Flipping pages. (FAILS b)<br>2: Dealing cards<br>3: Hands clapping. (FAILS b) | (b) |
| `cards.pickup` (keeps 3) | 2 | `cards.pickup.piece2.wav` | cards gathered off felt, tapped square and fanned in the fingers | shuffling | 1: Shuffling cards. (FAILS a)<br>2: Shuffling cards. (FAILS a)<br>3: Shuffling cards (FAILS a) | (a). ALL THREE name the same `must_not` thing (shuff): with the manager, row by row |
| `cards.pickup` (keeps 3) | 3 | `cards.pickup.piece3.wav` | cards gathered off felt, tapped square and fanned in the fingers | shuffling | 1: Shuffling cards. (FAILS a)<br>2: Shuffling cards. (FAILS a)<br>3: Shuffling cards. (FAILS a) | (a). ALL THREE name the same `must_not` thing (shuff): with the manager, row by row |
| `cards.deal` (keeps 5) | 2 | `cards.deal.piece2.wav` | one card at a time skimming a short way across felt and stopping | a whoosh, a snap, cards hitting wood | 1: no description came back ("Nothing."): not run<br>2: A zipper being zipped. (FAILS b)<br>3: A lighter clicking. (FAILS b)<br>4: no description came back ("Nothing."): not run<br>5: Striking a match. (FAILS b) | (b) |
| `cards.slide` (keeps 4) | 3 | `cards.slide.piece3.wav` | one or two cards pushed slowly across felt by fingertips | a fast swipe | 1: Tearing paper. (FAILS b)<br>2: A single ding. (FAILS b)<br>3: Paper being torn. (FAILS b) | (b) |
| `cards.slide` (keeps 4) | 4 | `cards.slide.piece4.wav` | one or two cards pushed slowly across felt by fingertips | a fast swipe | 1: A bell dinging in a subway. (FAILS b)<br>2: no description came back ("Silence."): not run<br>3: Tearing paper. (FAILS b)<br>4: A beep. (FAILS b) | (b) |
| `cards.toss` (keeps 3) | 3 | `cards.toss.piece3.wav` | five cards tossed loosely onto felt: a soft papery flutter and settle | a slap, a single card | 1: Pages turning. (FAILS b)<br>2: Flipping pages of a book. (FAILS b)<br>3: Turning pages of a book. (FAILS b) | (b) |
| `cards.slide` (keeps 4) | 2 | `cards.slide.piece2.wav` | one or two cards pushed slowly across felt by fingertips | a fast swipe | 1: A stapler clicking. (FAILS b)<br>2: Paper tearing. (FAILS b)<br>3: A ripping sound. (FAILS b) | (b) |
| `money.push` (keeps 4) | 1 | `money.push.piece1.wav` | a banded stack of paper bills pushed a short way across felt: soft paper weight dragging | coins, poker chips, plastic | 1: A woodpecker pecking on wood. (FAILS b)<br>2: A mechanical switch clicking. (FAILS b)<br>3: A rapid ticking sound. (FAILS b) | (b) |
| `money.push` (keeps 4) | 2 | `money.push.piece2.wav` | a banded stack of paper bills pushed a short way across felt: soft paper weight dragging | coins, poker chips, plastic | 1: Cards being shuffled. (FAILS b)<br>2: A train or railroad car. (FAILS b)<br>3: no description came back ("Nothing."): not run<br>4: Scissors snipping. (FAILS b) | (b) |
| `money.push` (keeps 4) | 3 | `money.push.piece3.wav` | a banded stack of paper bills pushed a short way across felt: soft paper weight dragging | coins, poker chips, plastic | 1: Striking a match. (FAILS b)<br>2: Finger snapping (FAILS b)<br>3: A zipper zipping. (FAILS b) | (b) |
| `cards.slide` (keeps 4) | 1 | `cards.slide.piece1.wav` | one or two cards pushed slowly across felt by fingertips | a fast swipe | 1: Paper tearing. (FAILS b)<br>2: no description came back ("Silence."): not run<br>3: A tearing sound. (FAILS b)<br>4: A stapler. (FAILS b) | (b) |
| `cards.flip` (keeps 4) | 2 | `cards.flip.piece2.wav` | a card turned over and laid on felt with a small crisp snap | a loud slap on wood | 1: no description came back ("Silence."): not run<br>2: no description came back ("Nothing."): not run<br>3: A coin dropping (FAILS b)<br>4: A bell ringing. (FAILS b)<br>5: Typing on a keyboard. (FAILS b) | (b) |
| `money.push` (keeps 4) | 4 | `money.push.piece4.wav` | a banded stack of paper bills pushed a short way across felt: soft paper weight dragging | coins, poker chips, plastic | 1: Hands rubbing together (FAILS b)<br>2: A stapler (FAILS b)<br>3: no description came back ("No audio was provided with your request. Please attach or upload the recording so I can tell you what is heard."): not run<br>4: no description came back ("No audio was provided."): not run<br>5: Crumpling paper (FAILS b) | (b) |
| `cards.flip` (keeps 4) | 1 | `cards.flip.piece1.wav` | a card turned over and laid on felt with a small crisp snap | a loud slap on wood | 1: no description came back ("Nothing."): not run<br>2: A single chime. (FAILS b)<br>3: A page turning. (FAILS b)<br>4: Pages turning. (FAILS b) | (b) |
| `glass.tip` (keeps 1) | 1 | `glass.tip.take1.remake.wav` | a tumbler tipping onto felt, its drink spilling, the glass rolling a short arc and stopping | breaking glass | 1: Shaking a pill bottle. (FAILS b)<br>2: Ice cubes rattling in a glass, then the glass is set down. (FAILS b)<br>3: Ice clinking in a glass. (FAILS b) | (b) |
| `glass.tip` (keeps 1) | 2 | `glass.tip.take2.remake.wav` | a tumbler tipping onto felt, its drink spilling, the glass rolling a short arc and stopping | breaking glass | 1: A coin spinning and stopping. (FAILS b)<br>2: A coin spinning. (FAILS b)<br>3: A spinning top. (FAILS b) | (b) |
| `money.drop` (keeps 4) | 1 | `money.drop.take1.remake.wav` | a banded stack of bills landing on other bills: a dull papery pat | coins, chips clattering | 1: A zipper being zipped. (FAILS b)<br>2: Typing on a computer keyboard. (FAILS b)<br>3: A zipper zipping. (FAILS b) | (b) |


## Dec 21, 2026 (MT): B16968, cassette actions

The historical table of 162 stays unchanged. This supplement concerns one additional row, tape.load, not four new orders.

STATED by evaluate_audio on unnamed copies, not a human hearing. Question: “What do you hear?” Three real replies per file; “b” means the answer missed the requested cassette action, not that it named VHS. All four sets cross the two-of-three flag. Under [addendum 009, section 6](https://github.com/BrandonChurch93/VR-Poker/blob/fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3/kit/addenda/009-cuts-by-the-sound-and-the-words-heard.md#6-a-blind-description-is-evidence-not-a-verdict-m25) this calls for listening first, not a rejection or remake. The earlier attempts without audio remain recorded; no unavailable reply counts toward three.

### T1: Door opening

Source WAV SHA256: 698b9206544d8ff70f8a7312830999a2f5edb450a582e168bc4e48685ad3bf19.

Three of three: b. Zero name the forbidden sound. Listen first.

Attempt 1 (b, misses sounds_like):

> Based on the audio, I hear a single, sharp, mechanical **click or snap**. 
> 
> It sounds like a heavy toggle switch being flipped (like a light switch), a hard plastic clasp or buckle snapping together, or a spring-loaded mechanism (like a stapler or hole punch) engaging.

Attempt 2 (b, misses sounds_like):

> I can hear the following in the audio: clicking, and a switch clicking.

Attempt 3 (b, misses sounds_like):

> I hear a series of mechanical sounds that strongly resemble a firearm being handled. Specifically, it sounds like a magazine being inserted, followed by the slide being pulled back and released (racking the gun), and ending with a sharp click.

### T2: Tape insertion

Source WAV SHA256: 3f1b546a98905c5da6d765054a07638c4fe53940f3d7b4a64526018c78bf981a.

Three of three: b. Zero name the forbidden sound. Listen first.

Attempt 1 (b, misses sounds_like):

> I hear a single, sharp "clack" or clicking sound, like two hard objects (such as wood or thick plastic) striking together once.

Attempt 2 (unavailable, not counted):

> It looks like you didn't attach or upload an audio file! Please provide the audio clip, and I will be happy to tell you what I hear.

Attempt 3 (b, misses sounds_like):

> Based on the audio, I hear the distinct sounds of someone typing on a manual typewriter.
> 
> Here is a breakdown of the specific sounds:
> 
> *   **Key Strikes:** There is a rapid, percussive clacking sound as the mechanical keys are pressed and strike the paper.
> *   **The Bell:** A sharp, clear "ding" occurs, which on a typewriter signals that the typist is nearing the end of the line.
> *   **Carriage Return:** Immediately after the bell, you can hear the mechanical sliding sound of the carriage being pushed back to the left margin to start a new line.

Attempt 4 (b, misses sounds_like):

> Based on the audio, I hear a very brief, sharp mechanical clicking or snapping sound. It sounds like a small metal mechanism engaging, such as a lighter opening or closing, a heavy switch being flipped, or a latch snapping shut.

### T3: Door closure

Source WAV SHA256: 9eebb94b549a703be12b942a06ad8c258f933e30707d0c8bf8874cc9be6dec47.

Three of three: b. Zero name the forbidden sound. Listen first.

Attempt 1 (unavailable, not counted):

> I cannot hear anything. It looks like you haven't attached or uploaded an audio file for me to listen to. If you provide the audio or describe the sounds, I'd be happy to help!

Attempt 2 (b, misses sounds_like):

> Based on the audio, it sounds like a typewriter.

Attempt 3 (b, misses sounds_like):

> Someone is striking a glass.

Attempt 4 (b, misses sounds_like):

> Based on the audio, I hear the steady, rhythmic sound of a mechanical engine running. It has a distinct, rough "chugging" or churning quality, which sounds very much like a tractor, a diesel engine, or older heavy machinery idling.

### joined: Three parts joined

Source WAV SHA256: 2c56d7cf1b9333b2ee62686472ea0b5674f501fdb034a0c0adf31490d04b708d.

Three of three: b. Zero name the forbidden sound. Listen first.

Attempt 1 (b, misses sounds_like):

> A person is clicking a pen.

Attempt 2 (b, misses sounds_like):

> A stapler being pressed and released.

Attempt 3 (b, misses sounds_like):

> I can hear someone typing on a computer keyboard.

MEASURED: [joined checks](https://github.com/BrandonChurch93/VR-Poker/commit/427d176b242fb04f8c6f4ba9ed1a6be7a55a4f18). PCM and Opus cleared the measured balance rule; the MP3 mono fold gives the closing click a 3.091352 dB lead over the opening (limit 3 dB). With the whole sequence started on the close command it starts 1.120 s after the door finishes. The joined file remains out of playback. No new purchase, shipped sound, ledger change or listening verdict.

[Machine record](tape.load.B16968.json) with exact text, source hashes and excluded attempts. Human assessment: UNKNOWN.
