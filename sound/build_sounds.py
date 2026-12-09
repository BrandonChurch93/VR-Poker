#!/usr/bin/env python3
"""Builds the list of every VR Poker sound that is not a man's voice.
Outputs sounds.json (data for the build) and SOUNDS.md (the same list to read).
Cost by program: seconds x credits_per_second x takes. Nothing here calls ElevenLabs."""
import json, collections, datetime, subprocess

CPS = 40  # credits per second when a duration is set (STATED, ElevenLabs sound effects page, read Dec 1, 2026)
DRY = "Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
BED = "Steady field recording, no music, no voices, no sudden events."
GROUPS = collections.OrderedDict([
 ("beds", "Always there"), ("cards", "Cards and money"), ("drinks", "Drinks and glass"),
 ("fire", "Fire and smoke"), ("small", "Snacks, dice and small things"), ("room", "The room and the men's clothes"),
 ("hands", "Hands on the men"), ("shop", "The buy menu and what it sells")])
# order: 1 beds, 2 key events (heard in every hand or at a big moment), 3 life and secondary
# kind: loop (seamless), one (single event), perf (a short performance of several separate events, cut apart at the silences)
R = []
def s(id, group, order, kind, sec, takes, keep, source, when, like, nott, prompt, infl=0.6):
    R.append(dict(id=id, group=group, order=order, kind=kind, seconds=sec, takes=takes, keep=keep, source=source,
                  when=when, sounds_like=like, must_not=nott, prompt=prompt + " " + (BED if kind == "loop" and group == "beds" else DRY),
                  prompt_influence=infl, loop=(kind == "loop"), credits=round(sec * CPS * takes)))

# ---------------- beds ----------------
s("bed.room_tone","beds",1,"loop",30,1,1,"the room itself","always, lowest layer; never drops out",
  "the quiet of a closed back room late at night: faint air, a low building hum, a refrigerator compressor somewhere beyond the wall","hiss, wind, drones that sound musical, any event you could point at",
  "Room tone of a small closed back room of a bar late at night, very quiet air, faint low hum of a refrigerator compressor beyond a wall.",0.5)
s("bed.fan_motor","beds",1,"loop",20,1,1,"the ceiling fan","always, placed at the fan",
  "an old ceiling fan turning slowly: a soft motor hum and the air it moves, slightly uneven","a modern silent fan, helicopter chop, wind",
  "An old 1970s ceiling fan turning slowly indoors, soft electric motor hum and gentle moving air, slightly uneven.",0.5)
s("fan.tick","beds",1,"perf",4,1,3,"the ceiling fan","once on every turn, in step with the blade the player can see wobble",
  "a small dry metal tick from a loose fan mount","a clock tick, a click with pitch, anything electronic",
  "A loose ceiling fan mount ticking once per turn, small dry metal ticks about one second apart.")
s("bed.neon","beds",1,"loop",15,1,1,"the pink neon behind the beads","always, placed at the neon; louder when the lamp is off",
  "a neon sign transformer: a steady 60-cycle buzz with a faint glassy edge","sci-fi hum, synth tone, crackling arcs",
  "A neon sign transformer buzzing steadily, close, 60 hertz hum with a faint glassy rattle.",0.5)
s("neon.flicker","beds",3,"perf",4,1,2,"the pink neon behind the beads","when the neon visibly stutters, a few times a night",
  "the buzz catching and stuttering for half a second, then steady","zaps, lasers, electric shocks",
  "A neon sign stuttering briefly, the buzz cutting in and out for half a second, then a pause.")
s("bed.street","beds",1,"loop",30,1,1,"the street beyond the wall","always, placed at the outside wall, heavily muffled",
  "a city street at night heard through a wall: a far wash of traffic, nothing close","birds, rain, crowds, anything that sounds like daytime",
  "City street at night heard from inside a building through a thick wall, distant muffled traffic wash, low and soft.",0.5)
s("street.car_pass","beds",3,"one",8,2,1,"the street beyond the wall","now and then, every few minutes",
  "one car passing outside, muffled, left to right","engine revs, tyre squeal, modern electric whine",
  "A single 1980s sedan driving past outside, heard muffled through a wall from inside a room.")
s("street.horn_far","beds",3,"one",3,1,1,"the street beyond the wall","rarely",
  "one far-off car horn, two blocks away, muffled","a close horn, a comic honk",
  "A single distant car horn several blocks away at night, heard muffled from indoors.")
s("street.siren_pass","beds",3,"one",12,1,1,"the street beyond the wall","once or twice a night; the men go quiet until it has passed",
  "a 1980s police siren approaching, passing and fading, muffled by the wall","a modern European two-tone siren, a close siren",
  "A 1980s American police car siren approaching, passing by outside and fading away, heard muffled through a wall from indoors.")
s("bed.radio_static","beds",1,"loop",15,1,1,"the radio on the shelf","in the gap between two pieces of music on the radio; never under the music",
  "the soft hiss and faint crackle of an AM transistor radio between words","white noise blast, tuning squeals, digital artefacts",
  "Soft AM transistor radio static, gentle hiss with faint crackle, steady and quiet.",0.5)

# ---------------- cards and money ----------------
s("cards.riffle","cards",2,"one",4,2,1,"Sal's hands and the deck","Sal shuffles before every deal",
  "a worn deck riffled on felt, then the bridge falling together, done by a man who has done it ten thousand times","casino machine shuffler, plastic cards slapping, too fast to follow",
  "A worn deck of paper playing cards riffle shuffled on a felt table, then the bridge cascading together, unhurried.")
s("cards.overhand","cards",3,"one",3,1,1,"Sal's hands and the deck","now and then in place of the riffle",
  "an overhand shuffle: soft papery slaps of small packets of cards","a riffle, a fan flourish",
  "A deck of paper playing cards shuffled overhand in the hands, soft papery slaps.")
s("cards.deal","cards",2,"perf",6,1,5,"Sal's hand, each card as it lands","each card dealt, placed where it lands",
  "one card at a time skimming a short way across felt and stopping","a whoosh, a snap, cards hitting wood",
  "A dealer dealing paper playing cards one at a time across a felt table, each card sliding and landing separately, steady pace.")
s("cards.toss","cards",2,"perf",5,1,3,"the cards as they land in the middle","a fold, by the player or a man",
  "five cards tossed loosely onto felt: a soft papery flutter and settle","a slap, a single card",
  "A small handful of paper playing cards tossed loosely onto a felt table, soft flutter and settle, several separate tosses.")
s("cards.flip","cards",2,"perf",5,1,4,"the cards turned over","showdown; cards turned face up",
  "a card turned over and laid on felt with a small crisp snap","a loud slap on wood",
  "Paper playing cards turned face up one at a time onto a felt table with a small crisp snap, separate flips.")
s("cards.pickup","cards",2,"perf",5,1,3,"the player's or a man's hand","five cards picked up and squared into a fan",
  "cards gathered off felt, tapped square and fanned in the fingers","shuffling",
  "Five paper playing cards gathered up from a felt table, squared with a tap and fanned in the hand, repeated a few times with pauses.")
s("cards.slide","cards",2,"perf",5,1,4,"the card under the player's fingertips","the player slides unwanted cards forward to swap them",
  "one or two cards pushed slowly across felt by fingertips","a fast swipe",
  "One playing card pushed slowly across a felt table with a fingertip, several separate short slides.")
s("cards.floor","cards",3,"one",2,1,1,"the cards on the floor","cards leave the table",
  "a few cards slapping and skidding onto a wood floor","a whole deck spraying",
  "A few paper playing cards falling and skidding onto a wooden floor.")
s("money.push","cards",2,"perf",6,1,4,"the stack as it moves","a banded stack pushed over the line: bet, call or raise",
  "a banded stack of paper bills pushed a short way across felt: soft paper weight dragging","coins, poker chips, plastic",
  "A thick banded stack of paper banknotes pushed slowly across a felt table, soft dragging paper, several separate pushes.")
s("money.drop","cards",2,"perf",5,1,4,"the pile in the middle","stacks dropped or tossed onto the pot",
  "a banded stack of bills landing on other bills: a dull papery pat","coins, chips clattering",
  "A banded stack of paper banknotes dropped onto a pile of banknotes on a felt table, dull papery pat, several separate drops.")
s("money.rake","cards",2,"one",3,2,1,"the pot as it is pulled in","the winner pulls the pot in",
  "a loose pile of stacks and bills dragged in across felt with both forearms","coins, a cash register, chips",
  "A loose pile of banded banknote stacks and paper bills raked in across a felt table with both forearms.")
s("money.roll","cards",3,"perf",4,1,3,"the roll","a roll of bills set down or tossed in",
  "a fat rubber-banded roll of bills landing on felt with a soft heavy thud","coins",
  "A fat roll of paper banknotes held by a rubber band set down on a felt table with a soft heavy thud, several separate times.")
s("money.handle","cards",3,"perf",4,1,3,"the bills in a hand","a stack picked up, counted or riffled with a thumb",
  "paper bills flicked and riffled with a thumb","crisp new-bill snapping that sounds staged",
  "A stack of worn paper banknotes picked up and riffled with a thumb, separate short handlings.")
s("money.jacket","cards",3,"perf",5,1,2,"the man's jacket","a man pulls more cash from inside his jacket",
  "a hand going inside a jacket, cloth and lining moving, paper coming out","zippers, velcro",
  "A man reaching inside his jacket and pulling out a folded wad of paper money, cloth rustle and paper, twice with a pause.")
s("table.knock","cards",2,"perf",5,1,4,"the player's or a man's knuckles","a check: two knuckles on the table",
  "two knuckles rapping twice on a felt-covered wooden table: low and woody","a door knock, hollow box",
  "Two knuckles rapping twice on a thick felt-covered wooden card table, low woody knocks, several separate double knocks.")
s("table.fingertap","cards",3,"one",0.5,1,1,"Donnie's two fingers on the rail","each knock of Donnie's drumming (the script's row F1.44, \"drumming on the table with two fingers\"; his business `drum the rail`): one tap on the rail at each of its six knock marks",
  "one fingertip tapped once on the padded leather rail of a card table: one light, dull tap","a knuckle knock, a drum, bare wood, a fingernail click, more than one tap",
  "One fingertip tapping once on the padded leather rail of a card table, a single light, dull tap.")
s("keys.drop","cards",2,"perf",4,1,2,"the car keys","the car keys dropped on the pile for a last hand",
  "a small ring of 1980s metal car keys landing on paper money on felt: a short jingle and stop","a big janitor ring, a modern key fob beep",
  "A small ring of metal car keys dropped onto a pile of paper money on a felt table, short jingle, twice with a pause.")
s("keys.handle","cards",3,"perf",4,1,2,"the car keys","keys picked up, shaken or dropped on the floor",
  "a few keys jingling in a hand","sleigh bells",
  "A small ring of three metal car keys picked up and jingled briefly in a hand, twice with a pause.")
s("table.slap","cards",3,"perf",4,1,3,"a man's palm on the rail","Sal makes a point; a man laughs and hits the table",
  "an open palm on the padded leather rail of a card table","a hard slap on bare wood, a drum",
  "An open palm slapping the padded leather rail of a card table, dull heavy pats, several separate.")
s("card.ranking","cards",3,"perf",3,1,2,"the hand-ranking card","the worn ranking card picked up or put down",
  "a stiff worn laminated card lifted off felt and laid back","paper pages",
  "A stiff worn laminated card picked up from a felt table and laid back down, twice.")

# ---------------- drinks and glass ----------------
s("glass.down_felt","drinks",2,"perf",5,1,4,"the glass","a tumbler set down on the felt",
  "a heavy-bottomed whiskey tumbler set on felt: a soft low thud","a clink on stone, ice",
  "A heavy-bottomed whiskey tumbler set down on a felt table, soft low thud, several separate times.")
s("glass.down_wood","drinks",3,"perf",4,1,3,"the glass","a tumbler set down on the rail or the side table",
  "the same glass on bare wood: a short knock","a slam",
  "A heavy-bottomed whiskey tumbler set down on a bare wooden table, short knock, several separate times.")
s("glass.clink","drinks",2,"perf",5,1,3,"the two glasses","two glasses touch",
  "two thick tumblers touching at the rim: a short low clink","champagne flutes, a bell-like ring",
  "Two thick heavy whiskey tumblers clinking together once, short low clink, several separate clinks.")
s("pour.short","drinks",2,"one",2,2,1,"the bottle mouth and the glass","a short pour",
  "whiskey poured into a tumbler for about a second, the bottle neck gulping once","soda fizz, ice, water into a sink",
  "Whiskey poured from a glass bottle into an empty tumbler for one second, one soft glug.")
s("pour.stream","drinks",2,"loop",8,1,1,"the bottle mouth and the glass","while the player holds the bottle tipped; pitch rises a little as the glass fills",
  "a steady thin stream of whiskey into a tumbler that already holds some","a tap running, fizz",
  "A steady thin stream of whiskey pouring into a glass tumbler that already has liquid in it, continuous.",0.5)
s("pour.glug","drinks",2,"perf",5,1,4,"the bottle neck","over the stream, as air goes back into the bottle",
  "single soft glugs from the neck of a full glass bottle","water cooler bubbles",
  "Single soft glugs from the neck of a full glass liquor bottle being poured, separate glugs.")
s("pour.end","drinks",3,"perf",3,1,2,"the bottle mouth","the pour stops",
  "the last drops into a glass and the bottle tipping upright","a splash",
  "The last few drops of a pour falling into a glass of whiskey as the bottle is tipped upright, twice.")
s("pour.overflow","drinks",2,"one",4,1,1,"the glass and the felt","the glass runs over",
  "whiskey spilling over the rim and pattering onto felt, then dripping","a waterfall, a bucket",
  "Whiskey overflowing the rim of a tumbler and pattering onto a felt table, then a few drips.")
s("glass.tip","drinks",2,"one",4,2,1,"the glass","a glass is knocked over",
  "a tumbler tipping onto felt, its drink spilling, the glass rolling a short arc and stopping","breaking glass",
  "A whiskey tumbler knocked over on a felt table, the drink spilling, the glass rolling a short arc and stopping.")
s("bottle.down","drinks",3,"perf",5,1,3,"the whiskey bottle","the bottle set down",
  "a full glass liquor bottle set on felt, liquid shifting inside","an empty bottle ringing",
  "A full glass liquor bottle set down on a felt table with the liquid sloshing slightly inside, several separate times.")
s("beer.cap","drinks",2,"one",2,2,1,"the beer bottle and the opener","the cap comes off",
  "a crown cap pried off with a steel opener: a short hiss and the cap tinking down","a can tab, a champagne cork",
  "A crown cap pried off a cold glass beer bottle with a steel opener, short hiss, the cap tinking onto wood.")
s("beer.crate","drinks",2,"one",3,2,1,"the beer case","a bottle is pulled from the case; the case is bumped",
  "full beer bottles shifting and knocking glass on glass inside a wooden crate","empty bottles in a recycling bin",
  "A full glass beer bottle pulled out of a wooden crate of bottles, the others shifting and knocking together.")
s("beer.down","drinks",3,"perf",4,1,3,"the beer bottle","a beer bottle set down",
  "a glass beer bottle set down on wood and on felt","a can",
  "A glass beer bottle set down on a wooden surface, several separate times.")
s("bottle.smash","drinks",2,"one",3,2,1,"where the bottle lands","the whiskey bottle breaks on the floor or a wall",
  "a full glass liquor bottle bursting on a hard floor: one heavy break, liquid, shards settling","a window, a car crash, a long tinkling shower",
  "A full glass liquor bottle smashing on a hard floor, one heavy break with liquid splashing and a few shards settling.")
s("glass.smash","drinks",2,"one",2.5,2,1,"where the glass lands","a tumbler breaks",
  "a thick tumbler breaking on a hard floor: short, heavy, few pieces","a wine glass, a light bulb",
  "A thick whiskey tumbler shattering on a hard floor, short heavy break, a few pieces settling.")
s("beer.smash","drinks",3,"one",3,1,1,"where the bottle lands","a beer bottle breaks",
  "a full beer bottle breaking with a fizz of foam after it","a bomb",
  "A full glass beer bottle smashing on a hard floor followed by fizzing foam.")
s("glass.bounce","drinks",3,"perf",4,1,2,"where the glass lands","a tumbler lands without breaking",
  "a thick tumbler hitting a wood floor and rolling","breaking glass",
  "A thick whiskey tumbler dropped on a wooden floor without breaking, a knock and a short roll, twice.")
s("liquid.thrown","drinks",2,"one",2,2,1,"the man it lands on","a drink is thrown in a man's face",
  "a glassful of liquid hitting a face and shirt front: one wet slap, then drips","a bucket of water, a wave, a comic splat",
  "A glassful of liquid thrown onto a person's face and clothes, one wet slap, then dripping.")
s("liquid.poured","drinks",2,"one",3,1,1,"the man it lands on","a drink is poured slowly over a man",
  "liquid poured slowly onto a head and running off cloth","a shower",
  "A drink poured slowly over a person's head and running off their clothes onto the floor.")

# ---------------- fire and smoke ----------------
s("lighter.open","fire",2,"perf",4,1,3,"the lighter","the lid flips open",
  "the lid of a brass flip-top petrol lighter springing open: one clean metal clink","a plastic disposable lighter",
  "The lid of a brass flip-top petrol lighter flicked open, one clean metal clink, several separate times.")
s("lighter.strike","fire",2,"perf",4,1,3,"the lighter","the wheel is struck and the flame catches",
  "a flint wheel rasping once and a small flame catching","a gas stove igniter, a match",
  "A flint wheel on a brass petrol lighter struck once and the flame catching with a soft puff, several separate strikes.")
s("lighter.miss","fire",3,"perf",3,1,2,"the lighter","the wheel is struck and nothing catches",
  "a flint wheel rasping with sparks and no flame","a click",
  "A flint wheel on a petrol lighter struck with sparks but no flame, dry rasp, twice.")
s("lighter.flame","fire",2,"loop",6,1,1,"the flame","while the lighter burns; very quiet",
  "a small naked flame fluttering close to the ear","a blowtorch, a campfire",
  "A small lighter flame burning close to the microphone, very soft flutter.",0.5)
s("lighter.close","fire",2,"perf",4,1,3,"the lighter","the lid snaps shut",
  "the lid snapping shut: a short heavy metal clack","a plastic click",
  "The lid of a brass flip-top petrol lighter snapped shut, short heavy metal clack, several separate times.")
s("cigar.draw","fire",2,"perf",5,1,3,"the tip of Sal's cigar","Sal draws on the cigar (the breath is his voice; this is the tobacco)",
  "tobacco crackling faintly as the ember brightens","a campfire crackle, paper burning",
  "A lit cigar being drawn on, the ember crackling faintly, very close, several separate draws.")
s("cigar.ash","fire",3,"perf",4,1,3,"the ashtray","ash tapped into the glass ashtray",
  "cigar ash let fall into a glass ashtray: one short, soft, dry, papery hiss as the ash crumbles and sifts down","a tap, a knock, a thump, a hand on a table, a sizzle in water, a match, a cigarette flick",
  "Dry cigar ash crumbling off the tip of a cigar and sifting softly into a glass ashtray, one short, soft, papery hiss, like a pinch of fine dry sand let fall, very quiet and gentle.")
s("cigar.cut","fire",3,"perf",3,1,2,"the cutter","the player cuts a cigar (the cigar is built last)",
  "a steel guillotine cutter snipping the cap off a cigar: one crisp crunch","scissors on paper",
  "A steel guillotine cigar cutter snipping the cap off a cigar, one crisp crunch, twice.")
s("cigar.light","fire",3,"one",3,1,1,"the cigar tip","the player lights a cigar (built last)",
  "a flame held to a cigar while it is turned: soft roar of the flame and dry tobacco catching","a firework fuse",
  "A cigar being lit with a lighter flame while it is slowly turned, soft flame and dry tobacco catching.")

# ---------------- snacks, dice and small things ----------------
s("peanut.crack","small",2,"perf",5,1,4,"the peanut in the fingers","a shell is cracked",
  "a dry roasted peanut shell cracked between thumb and finger","a walnut, a bone",
  "A dry roasted peanut shell cracked open between the fingers, several separate cracks.")
s("peanut.bowl","small",3,"perf",4,1,3,"the bowl","fingers in the peanut bowl",
  "fingers stirring unshelled peanuts in a small wooden bowl","marbles, gravel",
  "Fingers digging through unshelled roasted peanuts in a small wooden bowl, short separate rustles.")
s("peanut.crunch","small",3,"perf",4,1,3,"the player's own mouth","the player eats a peanut",
  "one peanut crunched between the teeth, heard from inside","loud cartoon chewing, lip smacking",
  "A single roasted peanut crunched once between the teeth, close, separate single crunches.")
s("peanut.head","small",2,"perf",4,1,3,"the man's head","a peanut hits a bald head",
  "an unshelled peanut bouncing off a bald head: one tiny dull tock","a bonk, a coconut, anything comic",
  "A single unshelled peanut flicked against a smooth hard surface covered in skin, tiny dull tock, separate single hits.")
s("peanut.leather","small",3,"perf",4,1,3,"the man's jacket","a peanut hits a leather or satin jacket",
  "a peanut tapping off a leather jacket and dropping","a punch",
  "A single unshelled peanut tossed against a leather jacket, tiny soft tap, separate single hits.")
s("peanut.plop","small",2,"perf",4,1,2,"Sal's glass","a peanut lands in a glass of whiskey",
  "a peanut dropping into a tumbler of whiskey: a small plop and a tick on the glass","a stone into a pond",
  "A single peanut dropped into a glass tumbler half full of whiskey, small plop and a tick on the glass, twice.")
s("peanut.ashtray","small",3,"perf",3,1,2,"the ashtray","a peanut lands in the ashtray",
  "one peanut in its shell dropped into a heavy glass ashtray: one light, dry tick on thick glass with a short glassy ring; heard to be glass","a coin, a marble, a pebble, metal, a knock on wood, two hits",
  "A single peanut in its shell dropped once into a heavy, empty glass ashtray, one light, dry tick on thick glass with a short glassy ring.")
s("peanut.land","small",3,"perf",4,1,3,"where it lands","a peanut lands on the felt or the floor",
  "a peanut landing on felt, and one skittering across a wood floor","hail",
  "A single unshelled peanut dropped onto a felt table, then one skittering across a wooden floor, separate.")
s("dice.roll","small",2,"perf",6,1,3,"the dice","two dice rolled on the felt",
  "two small plastic dice tumbling a short way on felt and stopping","a craps table crowd, dice in a cup",
  "Two small dice rolled across a felt table, tumbling and stopping, several separate rolls.")
s("dice.shake","small",3,"perf",4,1,2,"the player's closed hand","dice shaken in the hand",
  "two dice rattling in a closed fist","a maraca",
  "Two dice rattled briefly in a closed fist, twice.")
s("dice.floor","small",3,"one",2.5,2,1,"the die on the floor","a die leaves the table",
  "one die bouncing on a wood floor and rolling off into a corner","marbles",
  "A single small die bouncing on a wooden floor and rolling away.")
s("lamp.chain","small",2,"perf",5,1,3,"the lamp chain","the lamp chain is pulled",
  "a ball-chain pull switch: the chain rattling, then one firm click","a modern wall switch",
  "A ball-chain pull switch on a hanging lamp pulled once, chain rattle and one firm click, several separate pulls.")
s("lamp.swing","small",3,"one",3,1,1,"the lamp chain and shade","after a pull, the chain swings",
  "a ball chain ticking against an enamel metal shade as it swings to rest","wind chimes",
  "A ball chain swinging and ticking against a metal lamp shade, slowing to rest.")
s("watch.button","small",2,"perf",3,1,3,"the watch on the player's wrist","the help button on the wrist is pressed",
  "the small side button of a wristwatch pressed with a fingertip: one tiny, light, high tick, barely there","a big button, a keyboard key, a mouse click, a light switch, a camera shutter, a beep, a chime, any interface sound",
  "The tiny side button of a small wristwatch pressed gently with a fingertip, one very faint, light, high tick, delicate and barely audible.")

# ---------------- the room and the men's clothes ----------------
s("chair.creak","room",2,"perf",6,1,4,"the man's chair","a man leans back or shifts his weight",
  "an old wooden chair taking a heavy man's weight: a slow creak","a door hinge, a haunted house",
  "An old wooden chair creaking slowly as a heavy man leans back in it, several separate creaks.")
s("chair.scrape","room",3,"perf",4,1,2,"the chair legs","a chair is shoved a few inches",
  "a wooden chair leg scraping a short way across a worn wood floor","a screech",
  "A wooden chair leg scraping a few inches across a worn wooden floor, twice.")
s("cloth.leather","room",3,"perf",5,1,4,"Vince's jacket","Vince moves",
  "an old leather jacket creaking softly at the elbow","a saddle, a squeaky toy",
  "A soft old leather jacket creaking gently as the wearer moves an arm, several separate small movements.")
s("cloth.wool","room",3,"perf",5,1,4,"Sal's suit","Sal moves",
  "a heavy wool suit sleeve brushing its own lining","a nylon windbreaker",
  "A heavy wool suit rustling softly as the wearer moves an arm, several separate small movements.")
s("cloth.satin","room",3,"perf",5,1,4,"Donnie's jacket","Donnie moves",
  "a satin bomber jacket swishing","plastic bag crinkle",
  "A satin bomber jacket swishing softly as the wearer moves an arm, several separate small movements.")
s("beads.click","room",3,"perf",6,1,4,"the bead curtain","the bead curtain stirs now and then",
  "a few strands of glass beads swinging against each other","wind chimes, a rain stick",
  "A few strands of a glass bead curtain swaying and clicking softly against each other, several separate small movements.")
s("felt.brush","room",3,"perf",4,1,3,"the player's sleeve on the felt","a hand or forearm drags on the felt",
  "a denim sleeve brushing across felt","sandpaper",
  "A denim sleeve brushing lightly across a felt table top, several separate short strokes.")
s("drop.felt","room",2,"perf",4,1,3,"where it lands","a small hard thing is dropped on the felt",
  "a small metal object landing on felt with a soft thump","a clang",
  "A small heavy metal object dropped a short way onto a felt table, soft thump, several separate drops.")
s("drop.metal_floor","room",2,"perf",4,1,3,"where it lands","the lighter, or another small metal thing, hits the floor",
  "a small brass object hitting a wood floor and skidding","a coin spinning",
  "A small heavy brass object dropped onto a wooden floor, a knock and a short skid, several separate drops.")
s("drop.plastic_floor","room",3,"perf",4,1,2,"where it lands","a heavy plastic thing hits the floor (camera, tape player)",
  "a heavy plastic case hitting a wood floor: a hollow knock","breaking",
  "A heavy plastic case dropped onto a wooden floor, hollow knock, twice.")
s("drop.wall","room",3,"perf",4,1,3,"where it hits","a thrown thing hits the plaster wall",
  "a small hard object knocking off an old plaster wall and falling","a gunshot, a hammer",
  "A small hard object thrown against an old plaster wall, a knock, then falling to a wooden floor, several separate throws.")

# ---------------- hands on the men ----------------
s("hit.slap","hands",2,"perf",4,1,3,"the man's cheek","the player slaps a man",
  "a light open-hand slap on a cheek: quick and flat, more insult than injury","a punch, a whip crack, a film fight sound",
  "A light open-hand slap on a cheek, quick and flat, several separate slaps.")
s("hit.pat","hands",2,"perf",4,1,3,"the man's shoulder or chest","the player pokes or pats a man through his jacket",
  "a hand patting a clothed shoulder: dull and soft","a punch",
  "A hand patting a man's shoulder through a thick jacket, dull soft pats, several separate.")
s("hit.head_pat","hands",2,"perf",4,1,3,"Sal's head","the player pats or rubs Sal's bald head",
  "a palm patting a bald head: small flat smacks","a drum, a bonk",
  "A palm patting a bald head lightly, small flat pats, several separate.")
s("hit.body","hands",2,"perf",4,1,3,"the man it hits","a thrown glass, lighter or set of keys bounces off a man",
  "a hard object thumping off a clothed chest","a punch, a crunch",
  "A small hard object thrown against a person's clothed chest, soft thump, several separate hits.")
s("hair.ruffle","hands",3,"perf",4,1,2,"the man's hair","the player messes up Donnie's or Vince's hair",
  "fingers pushing through stiff sprayed hair: a dry crackly rustle","straw, leaves",
  "Fingers ruffling stiff hair-sprayed hair, dry crackly rustle, twice.")
s("catch.palm","hands",3,"perf",3,1,2,"the man's hand","a man catches what was thrown",
  "a small object caught in a palm: one soft slap","a baseball glove pop",
  "A small object caught in a bare palm, one soft slap, twice.")

# ---------------- the buy menu and what it sells ----------------
s("menu.pick","shop",2,"perf",3,1,2,"the menu board","the menu board comes into the hand or is put away",
  "a stiff laminated card board picked up and laid down","a page turn, any interface sound",
  "A stiff laminated menu board picked up from a table and laid back down, twice.")
s("menu.tap","shop",2,"perf",4,1,4,"the menu board under the fingertip","a square, a tag or Buy is tapped",
  "a fingertip tapping stiff laminated card: a small dull tap","a click, a beep, a tick with pitch",
  "A fingertip tapping a stiff laminated card, small dull taps, several separate.")
s("shop.under","shop",2,"one",2.5,2,1,"under Sal's side of the table","Sal reaches under the table for what was bought",
  "a man rummaging in a wooden crate under a table: things shifting, something lifted out","a toolbox crash",
  "A man rummaging briefly in a wooden crate of assorted objects under a table and lifting one out.")
s("shop.slide","shop",2,"perf",5,1,3,"the thing as it crosses the felt","Sal slides the thing across to the player",
  "an object pushed across felt and let go: a soft drag and stop","a whoosh",
  "A solid object slid across a felt table and stopping, soft drag, several separate slides.")
s("darts.board","shop",2,"perf",5,1,4,"the dartboard","a dart sticks in the board",
  "a steel-tip dart thudding into a bristle dartboard","an arrow, a knife throw whoosh",
  "A steel-tip dart thudding into a bristle dartboard, short dull thunk, several separate throws.")
s("darts.wall","shop",2,"perf",4,1,3,"the wall or the wood it sticks in","a dart sticks in the wall, a crate or the table rail",
  "a dart sticking into old plaster or soft wood","a nail gun",
  "A steel-tip dart sticking into a soft wooden board, short dry thock, several separate throws.")
s("darts.bounce","shop",3,"perf",4,1,2,"where it lands","a dart bounces out and lands on the floor",
  "a dart glancing off and clattering on a wood floor","a sword",
  "A steel-tip dart bouncing off a hard surface and clattering onto a wooden floor, twice.")
s("ball.floor","shop",2,"perf",5,1,4,"the ball","the pink rubber ball bounces on the floor",
  "a small hollow rubber ball bouncing on a wood floor: a bright rubbery pock","a basketball, a cartoon boing",
  "A small hollow pink rubber ball bouncing once on a wooden floor, bright rubbery pock, several separate single bounces.")
s("ball.table","shop",3,"perf",4,1,3,"the ball","the ball bounces on the felt or the rail",
  "the same ball on felt: a duller thud","a tennis ball",
  "A small hollow rubber ball bouncing once on a felt-covered table, dull thud, several separate single bounces.")
s("ball.wall","shop",3,"perf",4,1,3,"the ball","the ball bounces off the wall",
  "the same ball off a plaster wall: a flat smack","a squash court echo",
  "A small hollow rubber ball bouncing once off a plaster wall, flat smack, several separate single bounces.")
s("ball.head","shop",2,"perf",3,1,2,"the man's head","the ball bounces off a man",
  "the same ball off a head: a soft rubbery bop","a cartoon bonk, a boing",
  "A small hollow rubber ball bouncing softly off a person's head, soft rubbery bop, twice.")
s("coins.break","shop",2,"one",3,1,1,"the roll of quarters","the paper roll is cracked open",
  "a paper roll of quarters cracked on a table edge and coins sliding out","a slot machine payout",
  "A paper roll of quarter coins cracked open against a table edge, coins sliding out onto felt.")
s("coins.scatter","shop",2,"one",4,2,1,"where the coins land","quarters thrown or spilled",
  "a handful of quarters scattering on a wood floor, a few spinning to rest","a jackpot, a piggy bank shaken",
  "A handful of quarter coins scattering across a wooden floor, a few spinning and settling.")
s("coins.single","shop",3,"perf",4,1,3,"the coin","one quarter flicked, dropped or landing in a glass",
  "one quarter landing on felt, and one ringing on wood","a game coin pickup sound",
  "A single quarter coin dropped onto a felt table, then one dropped onto wood and ringing briefly, separate.")
s("camera.shot","shop",2,"one",3,2,1,"the instant camera","a picture is taken",
  "an instant camera firing: shutter clack, flash pop, then the motor pushing the print out","a phone camera sound, a digital beep",
  "A 1980s instant camera taking a photo: shutter clack and flash pop, then the motor whirring as the print ejects.")
s("camera.charge","shop",3,"one",3,1,1,"the instant camera","the flash recharges",
  "the thin rising whine of a flash charging","a sci-fi power-up",
  "The thin rising whine of a camera flash capacitor charging up.")
s("camera.print","shop",3,"perf",3,1,2,"the print","the print is shaken",
  "a stiff photo print flapped in the air","paper tearing",
  "A stiff instant photo print flapped back and forth in the air a few times, twice.")
s("tape.buttons","shop",2,"perf",5,1,4,"the tape player","play, stop and eject are pressed",
  "the heavy piano-key buttons of a 1980s cassette player: a deep mechanical clunk","a mouse click, a beep",
  "The heavy mechanical piano-key buttons of a 1980s portable cassette player pressed one at a time, deep clunks, several separate presses.")
s("tape.load","shop",3,"one",3,1,1,"the tape player","a cassette goes in",
  "the cassette door opened, a cassette dropped in, the door pressed shut","a VHS machine",
  "The cassette door of a 1980s portable tape player opened, a cassette dropped in, and the door pressed shut.")
s("tape.hiss","shop",3,"loop",10,1,1,"the tape player","under the tape's music while it plays",
  "tape hiss and the faint turning of the motor","vinyl crackle",
  "Cassette tape hiss with the faint mechanical turning of a tape player motor, steady.",0.5)
s("spray.burst","shop",2,"perf",5,1,3,"the hairspray can","a short burst of hairspray",
  "an aerosol can spraying in short bursts","a spray paint rattle, a fire hose",
  "An aerosol hairspray can sprayed in short separate bursts.")
s("spray.stream","shop",2,"loop",4,1,1,"the hairspray can","while the nozzle is held down",
  "a steady aerosol spray","steam, air brakes",
  "An aerosol hairspray can spraying steadily, continuous hiss.",0.5)
s("spray.shake","shop",3,"perf",3,1,2,"the hairspray can","the can is shaken or dropped",
  "a half-full aerosol can shaken, the liquid slapping inside","a spray paint ball rattle",
  "A half-full aerosol hairspray can shaken briefly, liquid slapping inside, twice.")
s("fire.ball","shop",2,"one",2,2,1,"the flame in front of the can","hairspray is sprayed through the lighter flame",
  "aerosol catching fire: a short soft roar that blooms and dies","an explosion, a dragon, a film fireball with bass drop",
  "An aerosol spray igniting into a brief ball of flame, short soft roar that blooms and dies quickly.")
s("flare.strike","shop",2,"one",3,1,1,"the road flare","the flare is struck",
  "a road flare scratched on its cap, then catching with a spitting rush","a match, a rocket launch",
  "A road flare struck against its cap, a scratch, then igniting with a spitting hissing rush.")
s("flare.burn","shop",2,"loop",10,1,1,"the road flare","while the flare burns",
  "a road flare burning: a fierce steady hiss with sputters","a campfire, a sparkler",
  "A road flare burning, fierce steady hiss with small sputters, continuous.",0.5)
s("crackers.fuse","shop",2,"one",2,1,1,"the fuse","a fuse is lit",
  "a paper fuse fizzing","a bomb timer",
  "A short paper firework fuse burning, fast fizzing hiss.")
s("crackers.string","shop",2,"one",4,2,1,"where the string lies","a string of firecrackers goes off",
  "a string of small firecrackers in a small room: fast sharp cracks, uneven, a last straggler","gunfire, big explosions, echoing canyon",
  "A string of small firecrackers going off indoors in a small room, fast uneven sharp cracks for three seconds, one last straggler.")
s("crackers.single","shop",3,"perf",4,1,3,"where it lies","one firecracker goes off",
  "one small firecracker: a single sharp crack","a gunshot",
  "A single small firecracker going off indoors, one sharp crack, several separate.")
s("rocket.launch","shop",2,"one",3,2,1,"the bottle rocket","a bottle rocket goes",
  "a bottle rocket: fuse, a thin rising whistle, a sharp pop","a missile, a big firework boom",
  "A small bottle rocket firework: fuse hiss, a thin rising whistle, then one sharp pop, indoors.")
s("rocket.skitter","shop",3,"one",3,1,1,"the rocket along the wall","the rocket runs around the room",
  "a bottle rocket fizzing along a wall and knocking into things","a jet",
  "A small bottle rocket skittering and fizzing along a wall indoors, knocking into objects before popping.")
s("ext.pin","shop",2,"perf",3,1,2,"the extinguisher","the pin is pulled",
  "a steel ring pin pulled from a fire extinguisher handle","a grenade pin in a film",
  "The steel ring safety pin pulled out of a fire extinguisher handle, small metal scrape and click, twice.")
s("ext.start","shop",2,"one",1.5,1,1,"the nozzle","the blast starts",
  "the handle squeezed and the blast bursting out","an air horn",
  "A fire extinguisher handle squeezed and the discharge bursting out, sudden loud rushing hiss.")
s("ext.blast","shop",2,"loop",8,1,1,"the nozzle","while the handle is held",
  "a fire extinguisher discharging: a loud dense rushing hiss","steam whistle, wind",
  "A fire extinguisher discharging continuously, loud dense rushing hiss.",0.5)
s("ext.end","shop",3,"one",1.5,1,1,"the nozzle","the blast stops",
  "the blast cutting off with a short dying sputter","a balloon",
  "A fire extinguisher discharge cutting off with a short dying sputter.")
s("ext.down","shop",3,"perf",3,1,2,"the extinguisher","the extinguisher is set down or dropped",
  "a heavy steel cylinder set down on a wood floor: a dull clang","a bell",
  "A heavy steel fire extinguisher cylinder set down on a wooden floor, dull clang, twice.")
s("clip.on","shop",2,"one",1.5,1,1,"the clippers","the clippers are switched on",
  "a switch click and a 1980s electric hair clipper starting to buzz","a drill, a chainsaw",
  "A 1980s electric barber hair clipper switched on, a click and the motor starting to buzz.")
s("clip.buzz","shop",2,"loop",8,1,1,"the clippers","while the clippers run",
  "an electric barber clipper buzzing steadily in the hand","an electric razor that is too quiet, a drill",
  "A 1980s electric barber hair clipper buzzing steadily, close, continuous.",0.5)
s("clip.cut","shop",2,"loop",6,1,1,"the clippers in the hair","while the clippers are in hair",
  "the same clipper loading down as it cuts through thick hair, with a dry crackle","sawing wood",
  "An electric barber hair clipper cutting through thick hair, the buzz loading down with a dry crackle, continuous.",0.5)
s("clip.off","shop",3,"one",1,1,1,"the clippers","the clippers are switched off",
  "the buzz stopping with a click","a power-down whine",
  "An electric hair clipper switched off, the buzz stopping with a click.")
s("tonic.open","shop",3,"perf",3,1,2,"the tonic bottle","the tonic is opened",
  "a small glass bottle's metal cap unscrewed","a champagne cork",
  "A small metal screw cap unscrewed from a small glass bottle, twice.")
s("tonic.splash","shop",2,"one",3,2,1,"the man's head","tonic is shaken onto a man's head",
  "a thin liquid shaken out of a small bottle onto a scalp in three or four splashes","a bucket, a shower",
  "A thin liquid shaken out of a small glass bottle onto a person's head in a few short splashes.")
s("tonic.grow","shop",2,"one",3,2,1,"the man's head","hair comes in after the tonic",
  "a soft fizzing on the scalp, then the dry rustle of thick hair being pushed through by fingers","a magic sparkle, a slide whistle, a cartoon pop, anything musical",
  "A soft fizzing effervescence for one second, then the dry rustle of thick hair being pushed through with fingers.")
s("drop.can_floor","shop",3,"perf",4,1,2,"where it lands","the hairspray can or the tonic bottle hits the floor",
  "an aerosol can hitting a wood floor and rolling","breaking glass",
  "A half-full aerosol can dropped onto a wooden floor and rolling a short way, twice.")

# ---------------- music (not generated; finished recordings that are free to use) ----------------
# Brandon, Dec 1, 2026, 5:48 PM MT: "If we make our own music, it's gonna burn a ton of tokens and it's probably
# not gonna sound good at least in my testing how much rather find royalty free music to play on the radio instead"
MUSIC_ARTIST = "Kevin MacLeod (incompetech.com)"
MUSIC_LICENCE = "Creative Commons: By Attribution 4.0 (https://creativecommons.org/licenses/by/4.0/)"
MUSIC = [
 dict(id="radio.last_kiss_goodnight", title="Last Kiss Goodnight", file="Last Kiss Goodnight.mp3", isrc="USUAN1100611", seconds=186.2,
      what="a slow 1950s slow-dance ballad: guitar, strings, piano", when="the radio, in turn with the others"),
 dict(id="radio.in_your_arms", title="In Your Arms", file="In Your Arms.mp3", isrc="USUAN1500042", seconds=168.8,
      what="a 1940s big-band slow dance: brass and saxes", when="the radio"),
 dict(id="radio.apero_hour", title="Apero Hour", file="Apero Hour.mp3", isrc="USUAN1700070", seconds=283.0,
      what="an easy organ, guitar, bass and drums lounge number", when="the radio"),
 dict(id="radio.niles_blues", title="Nile's Blues", file="Niles Blues.mp3", isrc="USUAN1100610", seconds=153.5,
      what="a slow blues in 6/8: organ and guitar", when="the radio"),
 dict(id="tape.donnie", title="Two Finger Johnny", file="Two Finger Johnny.mp3", isrc="USUAN1500004", seconds=192.1,
      what="a home-keyboard tune on auto-accompaniment, eager and clumsy", when="the tape player from the buy menu (Donnie's own tape)"),
]
for m in MUSIC:
    m["page"] = "https://incompetech.com/music/royalty-free/index.html?isrc=" + m["isrc"]

def main():
    ids = [r["id"] for r in R]
    assert len(ids) == len(set(ids)), "duplicate id"
    by_group = collections.OrderedDict((g, dict(count=0, calls=0, seconds=0.0, credits=0)) for g in GROUPS)
    by_order = {1: dict(count=0, calls=0, seconds=0.0, credits=0), 2: dict(count=0, calls=0, seconds=0.0, credits=0), 3: dict(count=0, calls=0, seconds=0.0, credits=0)}
    for r in R:
        for d in (by_group[r["group"]], by_order[r["order"]]):
            d["count"] += 1; d["calls"] += r["takes"]; d["seconds"] += r["seconds"] * r["takes"]; d["credits"] += r["credits"]
    total = dict(count=len(R), calls=sum(r["takes"] for r in R), seconds=sum(r["seconds"] * r["takes"] for r in R), credits=sum(r["credits"] for r in R))
    music_credits = 0  # nothing is generated
    now = subprocess.run(["date", "+%Y-%m-%d %H:%M MT"], env={"TZ": "America/Boise"}, capture_output=True, text=True).stdout.strip()
    out = dict(project="VR Poker", written=now, credits_per_second=CPS, model="eleven_text_to_sound_v3",
               note="Every sound in the game that is not a man's voice. Costs count every take a row names, by program: seconds x credits_per_second x takes.",
               groups=GROUPS, totals=dict(all=total, by_group=by_group, by_order={str(k): v for k, v in by_order.items()}),
               music=dict(generated=False, artist=MUSIC_ARTIST, licence=MUSIC_LICENCE, source_dir="audio/music/source", pieces=MUSIC, credits=music_credits), sounds=R)
    json.dump(out, open("sounds.json", "w"), indent=1)
    L = []
    L.append("# VR Poker: every sound that is not a voice\n")
    L.append(f"Written {now} by the planner. The direction these follow is `kit/12-SOUND.md`. Data for the build: `sound/sounds.json` (same rows).\n")
    L.append("Kinds: loop = seamless bed; one = a single event; perf = a short performance of several separate events, cut apart at the silences (Keep is how many usable pieces it must give).\n")
    L.append("Order: 1 = beds, 2 = key events, 3 = life and secondary. Every take a row names is bought at the row's turn: order 1, then 2, then 3. Extra takes come only after Review stop 2, where Brandon asks for them.\n")
    L.append("## Count, every take a row names (by program)\n")
    L.append("| Group | Sounds | Calls | Seconds | Credits |\n|---|---|---|---|---|")
    for g, d in by_group.items():
        L.append(f"| {GROUPS[g]} | {d['count']} | {d['calls']} | {d['seconds']:.1f} | {d['credits']:,} |")
    L.append(f"| All sound effects | {total['count']} | {total['calls']} | {total['seconds']:.1f} | {total['credits']:,} |\n")
    L.append("| Order | Sounds | Calls | Seconds | Credits |\n|---|---|---|---|---|")
    for k in (1, 2, 3):
        d = by_order[k]
        L.append(f"| {k} | {d['count']} | {d['calls']} | {d['seconds']:.1f} | {d['credits']:,} |")
    radio_min = sum(m["seconds"] for m in MUSIC if m["id"].startswith("radio.")) / 60
    L.append(f"\n## Music: none of it is generated\n")
    L.append("Brandon, Dec 1, 2026, 5:48 PM MT: \"If we make our own music, it's gonna burn a ton of tokens and it's probably not gonna sound good at least in my testing how much rather find royalty free music to play on the radio instead\"\n")
    L.append(f"So the radio plays finished recordings that are free to use: {sum(1 for m in MUSIC if m['id'].startswith('radio.'))} pieces, {radio_min:.1f} minutes, and one more for Donnie's tape. All are by {MUSIC_ARTIST}, licensed under {MUSIC_LICENCE}, which allows them in a public repo and a published game as long as the credit is shown. They cost 0 credits. The files are in `audio/music/source/` in the repo.\n")
    L.append("| ID | Piece | Length | What it is | Used by | Listen |\n|---|---|---|---|---|---|")
    for m in MUSIC:
        mm, ss = divmod(int(m["seconds"]), 60)
        L.append(f"| `{m['id']}` | {m['title']} | {mm}:{ss:02d} | {m['what']} | {m['when']} | [{m['title']}]({m['page']}) |")
    L.append("\nAny of them can be swapped for a file Brandon supplies.\n")
    L.append("")
    for g in GROUPS:
        L.append(f"## {GROUPS[g]}\n")
        L.append("| ID | Order | Kind | Sec | Takes | Keep | Where it comes from | When | What it should sound like | Never | Credits |\n|---|---|---|---|---|---|---|---|---|---|---|")
        for r in R:
            if r["group"] != g: continue
            L.append(f"| `{r['id']}` | {r['order']} | {r['kind']} | {r['seconds']:g} | {r['takes']} | {r['keep']} | {r['source']} | {r['when']} | {r['sounds_like']} | {r['must_not']} | {r['credits']:,} |")
        L.append("")
    open("SOUNDS.md", "w").write("\n".join(L))
    print(json.dumps(dict(total=total, by_group=by_group, by_order=by_order, music_credits=music_credits), indent=1))

main()
