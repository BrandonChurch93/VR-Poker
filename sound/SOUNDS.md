# VR Poker: every sound that is not a voice

Written 2026-12-01 20:27 MT by the planner. The direction these follow is `kit/12-SOUND.md`. Data for the build: `sound/sounds.json` (same rows).

Kinds: loop = seamless bed; one = a single event; perf = a short performance of several separate events, cut apart at the silences (Keep is how many usable pieces it must give).

Order: 1 = beds, 2 = key events, 3 = life and secondary. Every take a row names is bought at the row's turn: order 1, then 2, then 3. Extra takes come only after Review stop 2, where Brandon asks for them.

## Count, every take a row names (by program)

| Group | Sounds | Calls | Seconds | Credits |
|---|---|---|---|---|
| Always there | 10 | 11 | 149.0 | 5,960 |
| Cards and money | 20 | 22 | 89.5 | 3,580 |
| Drinks and glass | 19 | 26 | 90.0 | 3,600 |
| Fire and smoke | 9 | 9 | 36.0 | 1,440 |
| Snacks, dice and small things | 14 | 15 | 58.0 | 2,320 |
| The room and the men's clothes | 11 | 11 | 51.0 | 2,040 |
| Hands on the men | 6 | 6 | 23.0 | 920 |
| The buy menu and what it sells | 44 | 52 | 195.5 | 7,820 |
| All sound effects | 133 | 152 | 692.0 | 27,680 |

| Order | Sounds | Calls | Seconds | Credits |
|---|---|---|---|---|
| 1 | 6 | 6 | 114.0 | 4,560 |
| 2 | 70 | 87 | 345.0 | 13,800 |
| 3 | 57 | 59 | 233.0 | 9,320 |

## Music: none of it is generated

Brandon, Dec 1, 2026, 5:48 PM MT: "If we make our own music, it's gonna burn a ton of tokens and it's probably not gonna sound good at least in my testing how much rather find royalty free music to play on the radio instead"

So the radio plays finished recordings that are free to use: 4 pieces, 13.2 minutes, and one more for Donnie's tape. All are by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0 (https://creativecommons.org/licenses/by/4.0/), which allows them in a public repo and a published game as long as the credit is shown. They cost 0 credits. The files are in `audio/music/source/` in the repo.

| ID | Piece | Length | What it is | Used by | Listen |
|---|---|---|---|---|---|
| `radio.last_kiss_goodnight` | Last Kiss Goodnight | 3:06 | a slow 1950s slow-dance ballad: guitar, strings, piano | the radio, in turn with the others | [Last Kiss Goodnight](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100611) |
| `radio.in_your_arms` | In Your Arms | 2:48 | a 1940s big-band slow dance: brass and saxes | the radio | [In Your Arms](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500042) |
| `radio.apero_hour` | Apero Hour | 4:43 | an easy organ, guitar, bass and drums lounge number | the radio | [Apero Hour](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700070) |
| `radio.niles_blues` | Nile's Blues | 2:33 | a slow blues in 6/8: organ and guitar | the radio | [Nile's Blues](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100610) |
| `tape.donnie` | Two Finger Johnny | 3:12 | a home-keyboard tune on auto-accompaniment, eager and clumsy | the tape player from the buy menu (Donnie's own tape) | [Two Finger Johnny](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500004) |

Any of them can be swapped for a file Brandon supplies.


## Always there

| ID | Order | Kind | Sec | Takes | Keep | Where it comes from | When | What it should sound like | Never | Credits |
|---|---|---|---|---|---|---|---|---|---|---|
| `bed.room_tone` | 1 | loop | 30 | 1 | 1 | the room itself | always, lowest layer; never drops out | the quiet of a closed back room late at night: faint air, a low building hum, a refrigerator compressor somewhere beyond the wall | hiss, wind, drones that sound musical, any event you could point at | 1,200 |
| `bed.fan_motor` | 1 | loop | 20 | 1 | 1 | the ceiling fan | always, placed at the fan | an old ceiling fan turning slowly: a soft motor hum and the air it moves, slightly uneven | a modern silent fan, helicopter chop, wind | 800 |
| `fan.tick` | 1 | perf | 4 | 1 | 3 | the ceiling fan | once on every turn, in step with the blade the player can see wobble | a small dry metal tick from a loose fan mount | a clock tick, a click with pitch, anything electronic | 160 |
| `bed.neon` | 1 | loop | 15 | 1 | 1 | the pink neon behind the beads | always, placed at the neon; louder when the lamp is off | a neon sign transformer: a steady 60-cycle buzz with a faint glassy edge | sci-fi hum, synth tone, crackling arcs | 600 |
| `neon.flicker` | 3 | perf | 4 | 1 | 2 | the pink neon behind the beads | when the neon visibly stutters, a few times a night | the buzz catching and stuttering for half a second, then steady | zaps, lasers, electric shocks | 160 |
| `bed.street` | 1 | loop | 30 | 1 | 1 | the street beyond the wall | always, placed at the outside wall, heavily muffled | a city street at night heard through a wall: a far wash of traffic, nothing close | birds, rain, crowds, anything that sounds like daytime | 1,200 |
| `street.car_pass` | 3 | one | 8 | 2 | 1 | the street beyond the wall | now and then, every few minutes | one car passing outside, muffled, left to right | engine revs, tyre squeal, modern electric whine | 640 |
| `street.horn_far` | 3 | one | 3 | 1 | 1 | the street beyond the wall | rarely | one far-off car horn, two blocks away, muffled | a close horn, a comic honk | 120 |
| `street.siren_pass` | 3 | one | 12 | 1 | 1 | the street beyond the wall | once or twice a night; the men go quiet until it has passed | a 1980s police siren approaching, passing and fading, muffled by the wall | a modern European two-tone siren, a close siren | 480 |
| `bed.radio_static` | 1 | loop | 15 | 1 | 1 | the radio on the shelf | in the gap between two pieces of music on the radio; never under the music | the soft hiss and faint crackle of an AM transistor radio between words | white noise blast, tuning squeals, digital artefacts | 600 |

## Cards and money

| ID | Order | Kind | Sec | Takes | Keep | Where it comes from | When | What it should sound like | Never | Credits |
|---|---|---|---|---|---|---|---|---|---|---|
| `cards.riffle` | 2 | one | 4 | 2 | 1 | Sal's hands and the deck | Sal shuffles before every deal | a worn deck riffled on felt, then the bridge falling together, done by a man who has done it ten thousand times | casino machine shuffler, plastic cards slapping, too fast to follow | 320 |
| `cards.overhand` | 3 | one | 3 | 1 | 1 | Sal's hands and the deck | now and then in place of the riffle | an overhand shuffle: soft papery slaps of small packets of cards | a riffle, a fan flourish | 120 |
| `cards.deal` | 2 | perf | 6 | 1 | 5 | Sal's hand, each card as it lands | each card dealt, placed where it lands | one card at a time skimming a short way across felt and stopping | a whoosh, a snap, cards hitting wood | 240 |
| `cards.toss` | 2 | perf | 5 | 1 | 3 | the cards as they land in the middle | a fold, by the player or a man | five cards tossed loosely onto felt: a soft papery flutter and settle | a slap, a single card | 200 |
| `cards.flip` | 2 | perf | 5 | 1 | 4 | the cards turned over | showdown; cards turned face up | a card turned over and laid on felt with a small crisp snap | a loud slap on wood | 200 |
| `cards.pickup` | 2 | perf | 5 | 1 | 3 | the player's or a man's hand | five cards picked up and squared into a fan | cards gathered off felt, tapped square and fanned in the fingers | shuffling | 200 |
| `cards.slide` | 2 | perf | 5 | 1 | 4 | the card under the player's fingertips | the player slides unwanted cards forward to swap them | one or two cards pushed slowly across felt by fingertips | a fast swipe | 200 |
| `cards.floor` | 3 | one | 2 | 1 | 1 | the cards on the floor | cards leave the table | a few cards slapping and skidding onto a wood floor | a whole deck spraying | 80 |
| `money.push` | 2 | perf | 6 | 1 | 4 | the stack as it moves | a banded stack pushed over the line: bet, call or raise | a banded stack of paper bills pushed a short way across felt: soft paper weight dragging | coins, poker chips, plastic | 240 |
| `money.drop` | 2 | perf | 5 | 1 | 4 | the pile in the middle | stacks dropped or tossed onto the pot | a banded stack of bills landing on other bills: a dull papery pat | coins, chips clattering | 200 |
| `money.rake` | 2 | one | 3 | 2 | 1 | the pot as it is pulled in | the winner pulls the pot in | a loose pile of stacks and bills dragged in across felt with both forearms | coins, a cash register, chips | 240 |
| `money.roll` | 3 | perf | 4 | 1 | 3 | the roll | a roll of bills set down or tossed in | a fat rubber-banded roll of bills landing on felt with a soft heavy thud | coins | 160 |
| `money.handle` | 3 | perf | 4 | 1 | 3 | the bills in a hand | a stack picked up, counted or riffled with a thumb | paper bills flicked and riffled with a thumb | crisp new-bill snapping that sounds staged | 160 |
| `money.jacket` | 3 | perf | 5 | 1 | 2 | the man's jacket | a man pulls more cash from inside his jacket | a hand going inside a jacket, cloth and lining moving, paper coming out | zippers, velcro | 200 |
| `table.knock` | 2 | perf | 5 | 1 | 4 | the player's or a man's knuckles | a check: two knuckles on the table | two knuckles rapping twice on a felt-covered wooden table: low and woody | a door knock, hollow box | 200 |
| `table.fingertap` | 3 | one | 0.5 | 1 | 1 | Donnie's two fingers on the rail | each knock of Donnie's drumming (the script's row F1.44, "drumming on the table with two fingers"; his business `drum the rail`): one tap on the rail at each of its six knock marks | one fingertip tapped once on the padded leather rail of a card table: one light, dull tap | a knuckle knock, a drum, bare wood, a fingernail click, more than one tap | 20 |
| `keys.drop` | 2 | perf | 4 | 1 | 2 | the car keys | the car keys dropped on the pile for a last hand | a small ring of 1980s metal car keys landing on paper money on felt: a short jingle and stop | a big janitor ring, a modern key fob beep | 160 |
| `keys.handle` | 3 | perf | 4 | 1 | 2 | the car keys | keys picked up, shaken or dropped on the floor | a few keys jingling in a hand | sleigh bells | 160 |
| `table.slap` | 3 | perf | 4 | 1 | 3 | a man's palm on the rail | Sal makes a point; a man laughs and hits the table | an open palm on the padded leather rail of a card table | a hard slap on bare wood, a drum | 160 |
| `card.ranking` | 3 | perf | 3 | 1 | 2 | the hand-ranking card | the worn ranking card picked up or put down | a stiff worn laminated card lifted off felt and laid back | paper pages | 120 |

## Drinks and glass

| ID | Order | Kind | Sec | Takes | Keep | Where it comes from | When | What it should sound like | Never | Credits |
|---|---|---|---|---|---|---|---|---|---|---|
| `glass.down_felt` | 2 | perf | 5 | 1 | 4 | the glass | a tumbler set down on the felt | a heavy-bottomed whiskey tumbler set on felt: a soft low thud | a clink on stone, ice | 200 |
| `glass.down_wood` | 3 | perf | 4 | 1 | 3 | the glass | a tumbler set down on the rail or the side table | the same glass on bare wood: a short knock | a slam | 160 |
| `glass.clink` | 2 | perf | 5 | 1 | 3 | the two glasses | two glasses touch | two thick tumblers touching at the rim: a short low clink | champagne flutes, a bell-like ring | 200 |
| `pour.short` | 2 | one | 2 | 2 | 1 | the bottle mouth and the glass | a short pour | whiskey poured into a tumbler for about a second, the bottle neck gulping once | soda fizz, ice, water into a sink | 160 |
| `pour.stream` | 2 | loop | 8 | 1 | 1 | the bottle mouth and the glass | while the player holds the bottle tipped; pitch rises a little as the glass fills | a steady thin stream of whiskey into a tumbler that already holds some | a tap running, fizz | 320 |
| `pour.glug` | 2 | perf | 5 | 1 | 4 | the bottle neck | over the stream, as air goes back into the bottle | single soft glugs from the neck of a full glass bottle | water cooler bubbles | 200 |
| `pour.end` | 3 | perf | 3 | 1 | 2 | the bottle mouth | the pour stops | the last drops into a glass and the bottle tipping upright | a splash | 120 |
| `pour.overflow` | 2 | one | 4 | 1 | 1 | the glass and the felt | the glass runs over | whiskey spilling over the rim and pattering onto felt, then dripping | a waterfall, a bucket | 160 |
| `glass.tip` | 2 | one | 4 | 2 | 1 | the glass | a glass is knocked over | a tumbler tipping onto felt, its drink spilling, the glass rolling a short arc and stopping | breaking glass | 320 |
| `bottle.down` | 3 | perf | 5 | 1 | 3 | the whiskey bottle | the bottle set down | a full glass liquor bottle set on felt, liquid shifting inside | an empty bottle ringing | 200 |
| `beer.cap` | 2 | one | 2 | 2 | 1 | the beer bottle and the opener | the cap comes off | a crown cap pried off with a steel opener: a short hiss and the cap tinking down | a can tab, a champagne cork | 160 |
| `beer.crate` | 2 | one | 3 | 2 | 1 | the beer case | a bottle is pulled from the case; the case is bumped | full beer bottles shifting and knocking glass on glass inside a wooden crate | empty bottles in a recycling bin | 240 |
| `beer.down` | 3 | perf | 4 | 1 | 3 | the beer bottle | a beer bottle set down | a glass beer bottle set down on wood and on felt | a can | 160 |
| `bottle.smash` | 2 | one | 3 | 2 | 1 | where the bottle lands | the whiskey bottle breaks on the floor or a wall | a full glass liquor bottle bursting on a hard floor: one heavy break, liquid, shards settling | a window, a car crash, a long tinkling shower | 240 |
| `glass.smash` | 2 | one | 2.5 | 2 | 1 | where the glass lands | a tumbler breaks | a thick tumbler breaking on a hard floor: short, heavy, few pieces | a wine glass, a light bulb | 200 |
| `beer.smash` | 3 | one | 3 | 1 | 1 | where the bottle lands | a beer bottle breaks | a full beer bottle breaking with a fizz of foam after it | a bomb | 120 |
| `glass.bounce` | 3 | perf | 4 | 1 | 2 | where the glass lands | a tumbler lands without breaking | a thick tumbler hitting a wood floor and rolling | breaking glass | 160 |
| `liquid.thrown` | 2 | one | 2 | 2 | 1 | the man it lands on | a drink is thrown in a man's face | a glassful of liquid hitting a face and shirt front: one wet slap, then drips | a bucket of water, a wave, a comic splat | 160 |
| `liquid.poured` | 2 | one | 3 | 1 | 1 | the man it lands on | a drink is poured slowly over a man | liquid poured slowly onto a head and running off cloth | a shower | 120 |

## Fire and smoke

| ID | Order | Kind | Sec | Takes | Keep | Where it comes from | When | What it should sound like | Never | Credits |
|---|---|---|---|---|---|---|---|---|---|---|
| `lighter.open` | 2 | perf | 4 | 1 | 3 | the lighter | the lid flips open | the lid of a brass flip-top petrol lighter springing open: one clean metal clink | a plastic disposable lighter | 160 |
| `lighter.strike` | 2 | perf | 4 | 1 | 3 | the lighter | the wheel is struck and the flame catches | a flint wheel rasping once and a small flame catching | a gas stove igniter, a match | 160 |
| `lighter.miss` | 3 | perf | 3 | 1 | 2 | the lighter | the wheel is struck and nothing catches | a flint wheel rasping with sparks and no flame | a click | 120 |
| `lighter.flame` | 2 | loop | 6 | 1 | 1 | the flame | while the lighter burns; very quiet | a small naked flame fluttering close to the ear | a blowtorch, a campfire | 240 |
| `lighter.close` | 2 | perf | 4 | 1 | 3 | the lighter | the lid snaps shut | the lid snapping shut: a short heavy metal clack | a plastic click | 160 |
| `cigar.draw` | 2 | perf | 5 | 1 | 3 | the tip of Sal's cigar | Sal draws on the cigar (the breath is his voice; this is the tobacco) | tobacco crackling faintly as the ember brightens | a campfire crackle, paper burning | 200 |
| `cigar.ash` | 3 | perf | 4 | 1 | 3 | the ashtray | ash tapped into the glass ashtray | cigar ash let fall into a glass ashtray: one short, soft, dry, papery hiss as the ash crumbles and sifts down | a tap, a knock, a thump, a hand on a table, a sizzle in water, a match, a cigarette flick | 160 |
| `cigar.cut` | 3 | perf | 3 | 1 | 2 | the cutter | the player cuts a cigar (the cigar is built last) | a steel guillotine cutter snipping the cap off a cigar: one crisp crunch | scissors on paper | 120 |
| `cigar.light` | 3 | one | 3 | 1 | 1 | the cigar tip | the player lights a cigar (built last) | a flame held to a cigar while it is turned: soft roar of the flame and dry tobacco catching | a firework fuse | 120 |

## Snacks, dice and small things

| ID | Order | Kind | Sec | Takes | Keep | Where it comes from | When | What it should sound like | Never | Credits |
|---|---|---|---|---|---|---|---|---|---|---|
| `peanut.crack` | 2 | perf | 5 | 1 | 4 | the peanut in the fingers | a shell is cracked | a dry roasted peanut shell cracked between thumb and finger | a walnut, a bone | 200 |
| `peanut.bowl` | 3 | perf | 4 | 1 | 3 | the bowl | fingers in the peanut bowl | fingers stirring unshelled peanuts in a small wooden bowl | marbles, gravel | 160 |
| `peanut.crunch` | 3 | perf | 4 | 1 | 3 | the player's own mouth | the player eats a peanut | one peanut crunched between the teeth, heard from inside | loud cartoon chewing, lip smacking | 160 |
| `peanut.head` | 2 | perf | 4 | 1 | 3 | the man's head | a peanut hits a bald head | an unshelled peanut bouncing off a bald head: one tiny dull tock | a bonk, a coconut, anything comic | 160 |
| `peanut.leather` | 3 | perf | 4 | 1 | 3 | the man's jacket | a peanut hits a leather or satin jacket | a peanut tapping off a leather jacket and dropping | a punch | 160 |
| `peanut.plop` | 2 | perf | 4 | 1 | 2 | Sal's glass | a peanut lands in a glass of whiskey | a peanut dropping into a tumbler of whiskey: a small plop and a tick on the glass | a stone into a pond | 160 |
| `peanut.ashtray` | 3 | perf | 3 | 1 | 2 | the ashtray | a peanut lands in the ashtray | one peanut in its shell dropped into a heavy glass ashtray: one light, dry tick on thick glass with a short glassy ring; heard to be glass | a coin, a marble, a pebble, metal, a knock on wood, two hits | 120 |
| `peanut.land` | 3 | perf | 4 | 1 | 3 | where it lands | a peanut lands on the felt or the floor | a peanut landing on felt, and one skittering across a wood floor | hail | 160 |
| `dice.roll` | 2 | perf | 6 | 1 | 3 | the dice | two dice rolled on the felt | two small plastic dice tumbling a short way on felt and stopping | a craps table crowd, dice in a cup | 240 |
| `dice.shake` | 3 | perf | 4 | 1 | 2 | the player's closed hand | dice shaken in the hand | two dice rattling in a closed fist | a maraca | 160 |
| `dice.floor` | 3 | one | 2.5 | 2 | 1 | the die on the floor | a die leaves the table | one die bouncing on a wood floor and rolling off into a corner | marbles | 200 |
| `lamp.chain` | 2 | perf | 5 | 1 | 3 | the lamp chain | the lamp chain is pulled | a ball-chain pull switch: the chain rattling, then one firm click | a modern wall switch | 200 |
| `lamp.swing` | 3 | one | 3 | 1 | 1 | the lamp chain and shade | after a pull, the chain swings | a ball chain ticking against an enamel metal shade as it swings to rest | wind chimes | 120 |
| `watch.button` | 2 | perf | 3 | 1 | 3 | the watch on the player's wrist | the help button on the wrist is pressed | the small side button of a wristwatch pressed with a fingertip: one tiny, light, high tick, barely there | a big button, a keyboard key, a mouse click, a light switch, a camera shutter, a beep, a chime, any interface sound | 120 |

## The room and the men's clothes

| ID | Order | Kind | Sec | Takes | Keep | Where it comes from | When | What it should sound like | Never | Credits |
|---|---|---|---|---|---|---|---|---|---|---|
| `chair.creak` | 2 | perf | 6 | 1 | 4 | the man's chair | a man leans back or shifts his weight | an old wooden chair taking a heavy man's weight: a slow creak | a door hinge, a haunted house | 240 |
| `chair.scrape` | 3 | perf | 4 | 1 | 2 | the chair legs | a chair is shoved a few inches | a wooden chair leg scraping a short way across a worn wood floor | a screech | 160 |
| `cloth.leather` | 3 | perf | 5 | 1 | 4 | Vince's jacket | Vince moves | an old leather jacket creaking softly at the elbow | a saddle, a squeaky toy | 200 |
| `cloth.wool` | 3 | perf | 5 | 1 | 4 | Sal's suit | Sal moves | a heavy wool suit sleeve brushing its own lining | a nylon windbreaker | 200 |
| `cloth.satin` | 3 | perf | 5 | 1 | 4 | Donnie's jacket | Donnie moves | a satin bomber jacket swishing | plastic bag crinkle | 200 |
| `beads.click` | 3 | perf | 6 | 1 | 4 | the bead curtain | the bead curtain stirs now and then | a few strands of glass beads swinging against each other | wind chimes, a rain stick | 240 |
| `felt.brush` | 3 | perf | 4 | 1 | 3 | the player's sleeve on the felt | a hand or forearm drags on the felt | a denim sleeve brushing across felt | sandpaper | 160 |
| `drop.felt` | 2 | perf | 4 | 1 | 3 | where it lands | a small hard thing is dropped on the felt | a small metal object landing on felt with a soft thump | a clang | 160 |
| `drop.metal_floor` | 2 | perf | 4 | 1 | 3 | where it lands | the lighter, or another small metal thing, hits the floor | a small brass object hitting a wood floor and skidding | a coin spinning | 160 |
| `drop.plastic_floor` | 3 | perf | 4 | 1 | 2 | where it lands | a heavy plastic thing hits the floor (camera, tape player) | a heavy plastic case hitting a wood floor: a hollow knock | breaking | 160 |
| `drop.wall` | 3 | perf | 4 | 1 | 3 | where it hits | a thrown thing hits the plaster wall | a small hard object knocking off an old plaster wall and falling | a gunshot, a hammer | 160 |

## Hands on the men

| ID | Order | Kind | Sec | Takes | Keep | Where it comes from | When | What it should sound like | Never | Credits |
|---|---|---|---|---|---|---|---|---|---|---|
| `hit.slap` | 2 | perf | 4 | 1 | 3 | the man's cheek | the player slaps a man | a light open-hand slap on a cheek: quick and flat, more insult than injury | a punch, a whip crack, a film fight sound | 160 |
| `hit.pat` | 2 | perf | 4 | 1 | 3 | the man's shoulder or chest | the player pokes or pats a man through his jacket | a hand patting a clothed shoulder: dull and soft | a punch | 160 |
| `hit.head_pat` | 2 | perf | 4 | 1 | 3 | Sal's head | the player pats or rubs Sal's bald head | a palm patting a bald head: small flat smacks | a drum, a bonk | 160 |
| `hit.body` | 2 | perf | 4 | 1 | 3 | the man it hits | a thrown glass, lighter or set of keys bounces off a man | a hard object thumping off a clothed chest | a punch, a crunch | 160 |
| `hair.ruffle` | 3 | perf | 4 | 1 | 2 | the man's hair | the player messes up Donnie's or Vince's hair | fingers pushing through stiff sprayed hair: a dry crackly rustle | straw, leaves | 160 |
| `catch.palm` | 3 | perf | 3 | 1 | 2 | the man's hand | a man catches what was thrown | a small object caught in a palm: one soft slap | a baseball glove pop | 120 |

## The buy menu and what it sells

| ID | Order | Kind | Sec | Takes | Keep | Where it comes from | When | What it should sound like | Never | Credits |
|---|---|---|---|---|---|---|---|---|---|---|
| `menu.pick` | 2 | perf | 3 | 1 | 2 | the menu board | the menu board comes into the hand or is put away | a stiff laminated card board picked up and laid down | a page turn, any interface sound | 120 |
| `menu.tap` | 2 | perf | 4 | 1 | 4 | the menu board under the fingertip | a square, a tag or Buy is tapped | a fingertip tapping stiff laminated card: a small dull tap | a click, a beep, a tick with pitch | 160 |
| `shop.under` | 2 | one | 2.5 | 2 | 1 | under Sal's side of the table | Sal reaches under the table for what was bought | a man rummaging in a wooden crate under a table: things shifting, something lifted out | a toolbox crash | 200 |
| `shop.slide` | 2 | perf | 5 | 1 | 3 | the thing as it crosses the felt | Sal slides the thing across to the player | an object pushed across felt and let go: a soft drag and stop | a whoosh | 200 |
| `darts.board` | 2 | perf | 5 | 1 | 4 | the dartboard | a dart sticks in the board | a steel-tip dart thudding into a bristle dartboard | an arrow, a knife throw whoosh | 200 |
| `darts.wall` | 2 | perf | 4 | 1 | 3 | the wall or the wood it sticks in | a dart sticks in the wall, a crate or the table rail | a dart sticking into old plaster or soft wood | a nail gun | 160 |
| `darts.bounce` | 3 | perf | 4 | 1 | 2 | where it lands | a dart bounces out and lands on the floor | a dart glancing off and clattering on a wood floor | a sword | 160 |
| `ball.floor` | 2 | perf | 5 | 1 | 4 | the ball | the pink rubber ball bounces on the floor | a small hollow rubber ball bouncing on a wood floor: a bright rubbery pock | a basketball, a cartoon boing | 200 |
| `ball.table` | 3 | perf | 4 | 1 | 3 | the ball | the ball bounces on the felt or the rail | the same ball on felt: a duller thud | a tennis ball | 160 |
| `ball.wall` | 3 | perf | 4 | 1 | 3 | the ball | the ball bounces off the wall | the same ball off a plaster wall: a flat smack | a squash court echo | 160 |
| `ball.head` | 2 | perf | 3 | 1 | 2 | the man's head | the ball bounces off a man | the same ball off a head: a soft rubbery bop | a cartoon bonk, a boing | 120 |
| `coins.break` | 2 | one | 3 | 1 | 1 | the roll of quarters | the paper roll is cracked open | a paper roll of quarters cracked on a table edge and coins sliding out | a slot machine payout | 120 |
| `coins.scatter` | 2 | one | 4 | 2 | 1 | where the coins land | quarters thrown or spilled | a handful of quarters scattering on a wood floor, a few spinning to rest | a jackpot, a piggy bank shaken | 320 |
| `coins.single` | 3 | perf | 4 | 1 | 3 | the coin | one quarter flicked, dropped or landing in a glass | one quarter landing on felt, and one ringing on wood | a game coin pickup sound | 160 |
| `camera.shot` | 2 | one | 3 | 2 | 1 | the instant camera | a picture is taken | an instant camera firing: shutter clack, flash pop, then the motor pushing the print out | a phone camera sound, a digital beep | 240 |
| `camera.charge` | 3 | one | 3 | 1 | 1 | the instant camera | the flash recharges | the thin rising whine of a flash charging | a sci-fi power-up | 120 |
| `camera.print` | 3 | perf | 3 | 1 | 2 | the print | the print is shaken | a stiff photo print flapped in the air | paper tearing | 120 |
| `tape.buttons` | 2 | perf | 5 | 1 | 4 | the tape player | play, stop and eject are pressed | the heavy piano-key buttons of a 1980s cassette player: a deep mechanical clunk | a mouse click, a beep | 200 |
| `tape.load` | 3 | one | 3 | 1 | 1 | the tape player | a cassette goes in | the cassette door opened, a cassette dropped in, the door pressed shut | a VHS machine | 120 |
| `tape.hiss` | 3 | loop | 10 | 1 | 1 | the tape player | under the tape's music while it plays | tape hiss and the faint turning of the motor | vinyl crackle | 400 |
| `spray.burst` | 2 | perf | 5 | 1 | 3 | the hairspray can | a short burst of hairspray | an aerosol can spraying in short bursts | a spray paint rattle, a fire hose | 200 |
| `spray.stream` | 2 | loop | 4 | 1 | 1 | the hairspray can | while the nozzle is held down | a steady aerosol spray | steam, air brakes | 160 |
| `spray.shake` | 3 | perf | 3 | 1 | 2 | the hairspray can | the can is shaken or dropped | a half-full aerosol can shaken, the liquid slapping inside | a spray paint ball rattle | 120 |
| `fire.ball` | 2 | one | 2 | 2 | 1 | the flame in front of the can | hairspray is sprayed through the lighter flame | aerosol catching fire: a short soft roar that blooms and dies | an explosion, a dragon, a film fireball with bass drop | 160 |
| `flare.strike` | 2 | one | 3 | 1 | 1 | the road flare | the flare is struck | a road flare scratched on its cap, then catching with a spitting rush | a match, a rocket launch | 120 |
| `flare.burn` | 2 | loop | 10 | 1 | 1 | the road flare | while the flare burns | a road flare burning: a fierce steady hiss with sputters | a campfire, a sparkler | 400 |
| `crackers.fuse` | 2 | one | 2 | 1 | 1 | the fuse | a fuse is lit | a paper fuse fizzing | a bomb timer | 80 |
| `crackers.string` | 2 | one | 4 | 2 | 1 | where the string lies | a string of firecrackers goes off | a string of small firecrackers in a small room: fast sharp cracks, uneven, a last straggler | gunfire, big explosions, echoing canyon | 320 |
| `crackers.single` | 3 | perf | 4 | 1 | 3 | where it lies | one firecracker goes off | one small firecracker: a single sharp crack | a gunshot | 160 |
| `rocket.launch` | 2 | one | 3 | 2 | 1 | the bottle rocket | a bottle rocket goes | a bottle rocket: fuse, a thin rising whistle, a sharp pop | a missile, a big firework boom | 240 |
| `rocket.skitter` | 3 | one | 3 | 1 | 1 | the rocket along the wall | the rocket runs around the room | a bottle rocket fizzing along a wall and knocking into things | a jet | 120 |
| `ext.pin` | 2 | perf | 3 | 1 | 2 | the extinguisher | the pin is pulled | a steel ring pin pulled from a fire extinguisher handle | a grenade pin in a film | 120 |
| `ext.start` | 2 | one | 1.5 | 1 | 1 | the nozzle | the blast starts | the handle squeezed and the blast bursting out | an air horn | 60 |
| `ext.blast` | 2 | loop | 8 | 1 | 1 | the nozzle | while the handle is held | a fire extinguisher discharging: a loud dense rushing hiss | steam whistle, wind | 320 |
| `ext.end` | 3 | one | 1.5 | 1 | 1 | the nozzle | the blast stops | the blast cutting off with a short dying sputter | a balloon | 60 |
| `ext.down` | 3 | perf | 3 | 1 | 2 | the extinguisher | the extinguisher is set down or dropped | a heavy steel cylinder set down on a wood floor: a dull clang | a bell | 120 |
| `clip.on` | 2 | one | 1.5 | 1 | 1 | the clippers | the clippers are switched on | a switch click and a 1980s electric hair clipper starting to buzz | a drill, a chainsaw | 60 |
| `clip.buzz` | 2 | loop | 8 | 1 | 1 | the clippers | while the clippers run | an electric barber clipper buzzing steadily in the hand | an electric razor that is too quiet, a drill | 320 |
| `clip.cut` | 2 | loop | 6 | 1 | 1 | the clippers in the hair | while the clippers are in hair | the same clipper loading down as it cuts through thick hair, with a dry crackle | sawing wood | 240 |
| `clip.off` | 3 | one | 1 | 1 | 1 | the clippers | the clippers are switched off | the buzz stopping with a click | a power-down whine | 40 |
| `tonic.open` | 3 | perf | 3 | 1 | 2 | the tonic bottle | the tonic is opened | a small glass bottle's metal cap unscrewed | a champagne cork | 120 |
| `tonic.splash` | 2 | one | 3 | 2 | 1 | the man's head | tonic is shaken onto a man's head | a thin liquid shaken out of a small bottle onto a scalp in three or four splashes | a bucket, a shower | 240 |
| `tonic.grow` | 2 | one | 3 | 2 | 1 | the man's head | hair comes in after the tonic | a soft fizzing on the scalp, then the dry rustle of thick hair being pushed through by fingers | a magic sparkle, a slide whistle, a cartoon pop, anything musical | 240 |
| `drop.can_floor` | 3 | perf | 4 | 1 | 2 | where it lands | the hairspray can or the tonic bottle hits the floor | an aerosol can hitting a wood floor and rolling | breaking glass | 160 |
