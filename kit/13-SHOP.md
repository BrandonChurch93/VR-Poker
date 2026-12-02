# 13 · The buy menu and hands on the men

Project: VR Poker.

What the player can buy, what each thing does, and what happens when he puts his hands, a drink or a bought thing on one of the men. Built in Phase 6, after the poker and the talk work (`kit/08-BUILD-ORDER.md`). Unit: `shop` in the config.

## 1. What Brandon said

- Dec 1, 2026, about 5:01 PM MT: "One thing I forgot that is a major add-on that I do want to add in is a buy menu."
- Dec 1, 2026, about 5:01 PM MT: "if you break the liquor bottle you can buy a new one for the table and there could be other types of objects that we could like buy and grab and play around with."
- Dec 1, 2026, about 5:11 PM MT: "I think for buy it again, just like the lighter, whiskey, bottle, glass, beer, I don't think you should have to buy cards again that just be annoying. I think the card should always just come back to the player even if he throws them away that would just be good user experience. I don't think you should be able to buy your money again, and the keys who cares"
- Dec 1, 2026, about 5:11 PM MT: "I'm not saying we should build a flamethrower but something like that like some crazy thing that the people could react to like whoa that's super dangerous. What are you doing man"
- Dec 1, 2026, about 5:11 PM MT: "The menu I'm picturing is squares with the price on it. maybe you click on them and get it like expanded view and up top there's category tags like buy it again and then just different categories of stuff to buy."
- Dec 1, 2026, about 5:19 PM MT: "Let's get rid of the leaf blower, chainsaw, and the seltzer bottle. We can already pour drinks in people's faces. We probably want a reaction to that too."
- Dec 1, 2026, about 5:19 PM MT: "We need to think about like all the possibilities that the user could like do stuff to people whether it's like hit them with their hands or whatever"
- Dec 1, 2026, about 5:19 PM MT: "As far as the fire extinguisher, I think that's really cool, but I wouldn't want it to like permanently mess everything up like it shouldn't blow away. The cards are the money and if they do, they should kind of go back to where they're supposed to be just for user experience, and if we frost people up, they should over the course of a few seconds returned."
- Dec 1, 2026, about 5:19 PM MT: "It's your call if you want to keep the fire extinguisher or not I like the idea of everything else especially the hair tonic, which could repair what happens with the electric clippers or in sales case it will actually give him a full head of luxurious hair that would be pretty funny"

The list of things below is the planner's list as Brandon answered it on Dec 1, 2026, at about 5:19 PM MT: he took out the leaf blower, the chainsaw and the seltzer bottle and liked the rest. The fire extinguisher stays (the planner's call, as he allowed). Dice and peanuts under Buy it again, where the menu lives, and how Sal sells are the planner's picks, told to Brandon in the handoff message, and he can change them.

## 2. Three rules over everything here

1. Nothing the player does wrecks the game for good. The hand in play is never lost, the pot is safe, and the table can always be played on within a few seconds.
2. The men are never hurt. They are startled, soaked, sooty, frosted, shorn, insulted or delighted. Nobody bleeds, falls, leaves or fights, and there are no guns or blades. The clippers, the darts and the cigar cutter are the only things with an edge or a point, and none of them can hurt a man (section 6). It is a comedy with the mouth of the script (`kit/11-TALK.md`, section 1).
3. Every touch gets an answer, and the answer grows. A man who is bothered again and again does not repeat himself: he goes up a step (section 6).

## 3. The menu

- It is a house card: a stiff laminated card the size of a diner menu that lies on the player's side of the table. Its exact spot is found at the blockout against picture T and covers nothing in T's numbered key. It is one of the things in `shop.alwaysComeBack`.
- The player picks it up in one hand and taps it with a fingertip of the other, or taps it where it lies. Grip: `house card` in `hands.coreGrips`.
- Layout, in Brandon's picture: the category tags across the top (`shop.categories`); under them square tiles, one for each thing in the chosen category, each with a small picture of the thing and its price. Tapping a tile turns the card to that thing's big view: a larger picture, its name, its price, Buy and Back. Names and prices are `shop.items`. There is no other text on it and nothing floats in the air.
- It looks like something Sal had printed: card stock, a coffee ring, prices in a typewriter face, hand-corrected in pen. The pictures on the tiles are small drawings or photos in the room's own look, made from the built things.
- Sounds: `menu.pick` and `menu.tap` only (`kit/12-SOUND.md`, section 2: no interface sounds).

## 4. Buying

- Buy takes the price from the player's money on the table, in stacks (`game.stackValue`). Sal reaches over and takes them, breaks a roll and gives change when he has to, reaches under his side of the table (the sound `shop.under`) and slides the thing across the felt (the sound `shop.slide`) to where the player can take it.
- Money in the pot cannot be spent. With too little money the Buy button is struck through and Sal answers a tap on it.
- Buying is allowed at any time. Sal serves at the next gap in the game's own talk (level 1) and never while he is dealing. Buying never takes or skips the player's turn.
- Money that runs out by spending is the same as money lost at cards: at the next ante the car keys rule applies, and in the middle of a hand the player is all in (`kit/02-SUBJECT.md`, The game: All in, Running out).
- Stock never runs out. At most `shop.maxLooseOfAKind` of one kind of thing is loose in the room; past that the oldest one that is out of view is gone.
- Money cannot be bought, and neither can cards. The car keys are not for sale and come back like the rest of `shop.alwaysComeBack`.

## 5. The eighteen things

Ids and prices are `shop.items`. Sounds are the rows of group `shop` in `sound/sounds.json`.

### Buy it again

| Id | What it is for |
| --- | --- |
| `lighter` | A new lighter when the first is thrown out of reach |
| `whiskey_bottle` | A new bottle when the first is broken, emptied or thrown |
| `glass` | A new glass for whoever's was broken or thrown, the player's or a man's |
| `beer` | Another bottle of beer |
| `dice` | A new pair when the dice have been thrown out of reach |
| `peanuts` | A full bowl when a bowl is empty or gone |

The peanut bowls (the planner's call, Dec 1, 2026). The room's bowl stands on the side table at the player's right, out of Vince's reach (`kit/02-SUBJECT.md`, Core parts and behaviour, the row of the two side spots). Script line E4.08 has Vince slide "the peanut bowl" over to the player, so Vince has a bowl of his own, kept out of sight on his side below the table edge. At E4.08 he brings it up and slides it across the felt to the player's left hand, with the sound `shop.slide`. It is the same bowl model, it appears only then, and from then on it is the player's and works like the other bowl. The bowl on the side table is not touched by this. A bought `peanuts` is one more full bowl of the same model, slid over by Sal like any bought thing, whichever bowl ran out.

### Fun and games

| Id | What you do | What it does |
| --- | --- | --- |
| `darts` | Throw them, `shop.dartsPerBuy` to a purchase | They stick in the dartboard, the plaster, a crate or the rail, or bounce out to the floor. A dart thrown at a man never sticks in him: he catches it, or it bounces off his jacket |
| `ball` | Bounce or throw the pink rubber ball | It bounces off floor, felt, wall and men. A man it reaches may catch it and throw it back |
| `quarters` | Crack the paper roll on the table edge | Loose quarters: flick them, drop them in glasses, throw a handful. They are made-up coins with no real face (section 9) |
| `camera` | Point the instant camera and press | Flash, a print slides out and comes up over a few seconds into what the camera saw. The flash has to recharge. At most `shop.printsKept` prints are kept |
| `boombox` | Press play, stop, eject | It plays Donnie's tape (`music.tape`). While it plays the radio is down. Donnie is proud of it |

### Bad ideas

| Id | What you do | What it does | What goes back to normal |
| --- | --- | --- | --- |
| `hairspray` | Spray it; spray it through the lighter's flame | A wet shine where it lands. Through a flame: a short soft ball of fire that leaves soot on what it reaches | Soot fades over `shop.sootFadeSeconds`. Nothing catches fire |
| `flare` | Strike it on its cap | Red light and smoke fill the room | It burns out after `shop.flareBurnSeconds`. Nothing catches fire |
| `firecrackers` | Light the fuse with the lighter; pull one off and throw it | The string goes off where it lies. Cards and money near it jump | Cards and money go back to their places |
| `bottle_rocket` | Stand it in an empty bottle or hold it, light the fuse | A whistle, a pop, and it runs around the room knocking into things | Whatever it knocked over is set right by the next hand |
| `extinguisher` | Pull the pin, squeeze | A white blast that puts out the flare, the lighter, the cigar and any soot fire, and frosts what it hits | Frosted men and things thaw over `shop.frostThawSeconds`. Cards and money are not blown away; any that move go back |
| `clippers` | Switch on, run them through a man's hair | A strip of hair is gone where they pass: Donnie's mullet and mustache, Vince's slicked hair, the grey at the sides of Sal's head | Cut hair stays cut until the tonic, or until a new night |
| `tonic` | Open it, shake it on a man's head | Cut hair grows back. On Sal it grows a full head of luxurious hair, which he keeps for the rest of the night | Sal is bald again on a new night. On hair that was not cut nothing grows; the man still answers |

- Fire, smoke, sparks, frost and spray are real-looking and small, as they would be on a miniature set photographed for real. They move smoothly; only the men are stepped (`clock.note`).
- Fire never spreads and never reaches the players' cards, the money or the menu.
- A bought thing that leaves the room's reach is gone. Buy it again is what that category is for.

## 6. Hands on the men

Seated, the player reaches the two men beside him easily and Sal by leaning (picture T: the table and the reach). What he can do to a man, and the sound that goes with it:

| What the player does | Sound | Notes |
| --- | --- | --- |
| Slaps a cheek | `hit.slap` | Light, more insult than injury. A fast closed fist is dodged or blocked and counts twice on the man's temper |
| Pokes or pats a shoulder, chest or arm | `hit.pat` | The gentlest; often only a look |
| Pats or rubs Sal's bald head | `hit.head_pat` | Sal only, until the tonic |
| Messes up Donnie's or Vince's hair | `hair.ruffle` | Vince fixes it at once, every time |
| Pours or throws a drink in a man's face | the drink's own rows | He is wet for `shop.dryOffSeconds` |
| Throws a thing that bounces off him | `hit.body`, `ball.head` | A man may catch it instead: `catch.palm` |
| Takes hold of a man's own things: cigar, toothpick, chain, glass, cards, money | none | He holds on, pulls back or covers them. They cannot be taken. Cards and money are already in the script (blocks B8, B9) |
| Uses a bought thing on him | section 5 | |

- Each man takes it in `shop.tempers.steps` steps and cools off by one step after `shop.tempers.coolAfterHands` hand without being bothered. Every row of the table above counts toward a man's temper. First he is surprised or amused. Then he warns. At the last step he answers back in his own way: Sal fines the player `shop.fineStacks` stack and takes it himself; Vince takes the thing out of the player's hand and keeps it until the hand is over; Donnie does the same thing back to the player.
- The last step, where the words above do not fit (the planner's calls, Dec 1, 2026). Nothing a man does may hold, move or stop the player's own hand for longer than a block, and the player's view never moves.
- Vince, when there is nothing to take (a bare hand, or a thing already thrown or poured): until the hand is over he dodges or blocks every reach toward him, as the first row of the table has a man do with a fast fist. He says nothing. He never takes a thing of `shop.alwaysComeBack` (rule 1 of section 2): there he dodges and blocks too.
- Donnie, to a bare hand: he gives it back lightly. His hand stops at the player's cheek or shoulder, the same sound plays there (the sound `hit.slap` or `hit.pat`), and the view does not move.
- Donnie, to a thrown thing: he throws a peanut back, as he does in script line C6.11. It flies past the player or lands in front of him (the sound `peanut.land`). It never hits his face.
- Donnie, to anything that cannot be done back (a drink, a bought thing, taking hold of his things, his hair): a thrown peanut, the same way.
- Where a script moment and a temper step both answer one act (blocks B9, C6, C10 and C14 hold such moments), the moment gives the line, and the temper gives the step and the act. An act that both name is done once.
- Things with an edge or a point, aimed at a man (rule 2 of section 2; the planner's calls, Dec 1, 2026). The clippers cut hair and nothing else: on skin or cloth they buzz, slide off and leave no mark. A dart never sticks in a man: he catches it (the sound `catch.palm`), or it bounces off his jacket and falls (the sound `darts.bounce`). The cigar cutter closes on the player's own cigar and on nothing else: held to a man's finger, cigar or toothpick it stays open, and he pulls back or pushes it away. Each counts toward his temper like any other row.
- Money the player throws at a man is the man's to keep. Money thrown anywhere else comes back to the player's pile.
- A man's glass, cigar or toothpick knocked away is replaced by the man himself, in his own time.
- Hitting never changes the cards or the bets. The man flinches at once. What happens to a line that is being said, and when his answer comes, is the rule of interruption in `kit/11-TALK.md`, section 4.

## 7. Coming back

- The things in `shop.alwaysComeBack` are never lost. When one leaves the table or the player's reach, a man hands or tosses it back within `shop.returnSeconds`, with a look. Where no man can reach it, it is back in its place the next time that place is out of the player's view. Cards return to the hand or the deck they belong to.
- Broken glass, spilled drink, scorch, soot and fallen things are tidied between hands, out of view.
- After anything in this file, the room is playable: a test fires every thing at every man in every state of a hand and then plays the hand to its end.

## 8. What the men say

- The lines for buying (script part G) and for hands on the men (part H) are not in `script/lines.json` yet. They arrive as `kit/addenda/001-shop-lines.md` with their rows and moments, at level 2 like the other answers to what the player does.
- Until then every event here is built with its act and no line: the look, the flinch, the duck, the hand that takes the money. The acts are what the lines will sit on, so they are built first and are not placeholders.
- Events are named `buy.<id>`, `use.<id>.<what>`, `hands.<what>.<man>` and `temper.<man>.<step>`. These names are the build's until the addendum lands: the build picks each `<what>` and keeps the list of the events it raises with the trigger table (`kit/11-TALK.md`, section 3). When `kit/addenda/001-shop-lines.md` arrives, an event takes the addendum's name where the two differ, and an event the addendum names that the game does not raise is added.

## 9. The look and the scores

- The unit `shop` has no approved picture. The card and the eighteen things are designed by the build to belong on the approved table: 1980s objects, worn, with made-up labels and no real brand, the quarters of the roll and any other coin made-up coins with no real face, in the same clay-and-miniature make as the props in T, V1 to V3 and H3 to H5.
- Before they are modelled, one working sheet of all eighteen and the card (front and big view) goes to Brandon attached to a status. It is not a stop. His notes are applied; silence means carry on.
- New grips for bought things are authored like the core grips (`kit/03-METHOD.md`, The hands) or use `hands.genericGrips` where a thing is only pinched or held in a fist.
- Judged views for the unit are in `kit/07-QUALITY-BAR.md`.
