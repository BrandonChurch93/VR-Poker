# Two localized cuts, one hand and the next night

**Passed once** on test-only commit `661d04623a4d280b4b6bad133af4440639400b4a` (tree `349e0cd3d7db6b5757a0dddaee3c1830dbb20193`), direct child of AW `525ae34f190d14f99b693bdf905e750771befa46` (tree `71519e93ba3ac471566c4e331493ebbf2a15579a`). The only change at execution was `tests/B15658/night.test.ts`, SHA256 `bb5581a2038b6f3c55597521118bb7d7aab367d7d38ffb8bf53f8ed1f3cceb57`. No package, dependency, config, source, asset or timing change.

Command: `npm test -- tests/B15658/night.test.ts --no-cache --reporter=verbose --maxWorkers=1 --retry=0`. One isolated start, no retries, 150 s estimate, 300 s hard. Dec 20 2026, 22:41:28.852 to 22:42:04.721 MT. Exit 0, one file and one test passed, 33.53 s runner, 29.305 s case. No other gate or suite run for this diagnostic.

## Scope

The default live stage used seed 1987 and the on-disk timing list. The fixture used named Buy and watch Leave inputs and the game's by-hands autoplay to play poker. It provided 107 settled grip samples only to the input of the real worksHeard, using the two paid, delivered tool IDs and current drawn head frames. The reader, inventory, use effects, dispatch and night lifecycle ran normally. Presentation was inert; no proof of fingertip travel, player reach, browser buttons, rendered hair or sound playback.

For kit/13-SHOP, clippers and tonic: both $30 charges preceded delivery. The shop read the negative mullet third (2) and positive grey side (4). The test checked the same world's hair every step through hand 1 ending at 10846 and into the second ante. At 11224 Sal alone grew hair; Donnie kept mask 2. The second shuffle at 12434 raised one tonic shuffle and stamped the toss that tick.

Leave during hand 2 settled as left after one complete hand. At game.over the stepped stage was ready for the lobby. Stand, again and Sit created a distinct world, shop system and shop engine without calling a reset or restore from the fixture. Night 2 at tick 60 had $200, no purchases or old tools, no pending toss, Sal bald, no cuts and one night in talk memory.

## Observations

The excerpt below contains test stdout only, with terminal styling removed. Game rows show event ticks; the checkpoint labels report world ticks after stepping.

```text
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.
    22	game {"kind":"night_started","seed":1987,"nightNumber":1,"lastNightBust":false,"startDollars":200,"tick":0,"hand":0}
    23	game {"kind":"hand_started","phase":"early","keysHand":false,"carriedStacks":0,"tick":2077,"hand":1}
    24	first ante 3569 { actor: 'You', what: 'ante' } [] {
    25	  salBald: true,
    26	  salSidesCut: false,
    27	  salNewHairCut: false,
    28	  donnieMulletCut: false,
    29	  donnieMustacheWhole: true,
    30	  vinceHairCut: false
    31	} []
    32	game {"kind":"money_spent","to":"house","stacks":3,"dollars":30,"what":"clippers","tick":3624,"hand":1}
    33	delivered clippers 4157 { actor: 'You', what: 'ante' } [ { uid: 'bought.1', item: 'clippers', tick: 4156 } ] {
    34	  salBald: true,
    35	  salSidesCut: false,
    36	  salNewHairCut: false,
    37	  donnieMulletCut: false,
    38	  donnieMustacheWhole: true,
    39	  vinceHairCut: false
    40	} []
    41	game {"kind":"money_spent","to":"house","stacks":3,"dollars":30,"what":"tonic","tick":4216,"hand":1}
    42	delivered tonic 4749 { actor: 'You', what: 'ante' } [
    43	  { uid: 'bought.1', item: 'clippers', tick: 4156 },
    44	  { uid: 'bought.2', item: 'tonic', tick: 4748 }
    45	] {
    46	  salBald: true,
    47	  salSidesCut: false,
    48	  salNewHairCut: false,
    49	  donnieMulletCut: false,
    50	  donnieMustacheWhole: true,
    51	  vinceHairCut: false
    52	} []
    53	contact 4752 bought.1 mullet [ -0.08, -0.08, -0.115 ]
    54	contact 4849 bought.1 grey [ 0.11500999999999999, 0.08, -0.12747 ]
    55	game {"kind":"shuffle_started","tick":5493,"hand":1}
    56	game {"kind":"hand_ended","dollarsAfter":{"Donnie":170,"You":130,"Vince":190,"Sal":250},"tick":10846,"hand":1}
    57	game {"kind":"hand_started","phase":"early","keysHand":false,"carriedStacks":0,"tick":10966,"hand":2}
    58	both through next ante 11221 { actor: 'You', what: 'ante' } [
    59	  { uid: 'bought.1', item: 'clippers', tick: 4156 },
    60	  { uid: 'bought.2', item: 'tonic', tick: 4748 }
    61	] {
    62	  salBald: true,
    63	  salSidesCut: true,
    64	  salNewHairCut: false,
    65	  donnieMulletCut: true,
    66	  donnieMustacheWhole: true,
    67	  vinceHairCut: false,
    68	  donnieMulletMask: 2,
    69	  salSidesMask: 4
    70	} [ 'use.clippers.mullet.donnie', 'use.clippers.sides.sal' ]
    71	contact 11224 bought.2 tonic [ 0, 0.28, 0 ]
    72	game {"kind":"shuffle_started","tick":12434,"hand":2}
    73	second shuffle 12435 { actor: 'Sal', what: 'deal' } [
    74	  { uid: 'bought.1', item: 'clippers', tick: 4156 },
    75	  { uid: 'bought.2', item: 'tonic', tick: 4748 }
    76	] {
    77	  salBald: false,
    78	  salSidesCut: false,
    79	  salNewHairCut: false,
    80	  donnieMulletCut: true,
    81	  donnieMustacheWhole: true,
    82	  vinceHairCut: false,
    83	  donnieMulletMask: 2
    84	} [
    85	  'use.clippers.mullet.donnie',
    86	  'use.clippers.sides.sal',
    87	  'use.tonic.grow.sal',
    88	  'use.tonic.shuffle'
    89	]
    90	game {"kind":"player_left","dollars":120,"midHand":true,"tick":12435,"hand":2}
    91	game {"kind":"night_ended","reason":"left","handsPlayed":1,"playerDollars":120,"tick":13211,"hand":2}
    92	farewell 13212 null [
    93	  { uid: 'bought.1', item: 'clippers', tick: 4156 },
    94	  { uid: 'bought.2', item: 'tonic', tick: 4748 }
    95	] {
    96	  salBald: false,
    97	  salSidesCut: false,
    98	  salNewHairCut: false,
    99	  donnieMulletCut: true,
   100	  donnieMustacheWhole: true,
   101	  vinceHairCut: false,
   102	  donnieMulletMask: 2
   103	} [
   104	  'use.clippers.mullet.donnie',
   105	  'use.clippers.sides.sal',
   106	  'use.tonic.grow.sal',
   107	  'use.tonic.shuffle'
   108	]
   109	new night 60 1 200 {
   110	  salBald: true,
   111	  salSidesCut: false,
   112	  salNewHairCut: false,
   113	  donnieMulletCut: false,
   114	  donnieMustacheWhole: true,
   115	  vinceHairCut: false
   116	} samples 107
```
