# VR Poker · B15006 · Player reactions at L

Static audit of f61b14f98e931ae7ce7a3dabcb382cad50e67450, Dec 20, 2026. MEASURED by inspection only: the approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 was archived to a separate out copy; 15/15 manifest hashes, 16/16 Git blobs and 14/14 configured keys agreed. No gameplay, probes, tests, browser, renders, new media or paid calls. All outcomes below are **test expectations or source logic**, not new results. Runtime, physical tracking, sound heard, exact-tree replay and acceptance UNKNOWN.

## First all-in can be silent

**What conflicts.** kit/02-SUBJECT.md:87–95 explicitly counts the ante, says the first all-in of a night has a Donnie line, and defers going broke to the next ante. kit/13-SHOP.md:40 includes exhausting the money by spending mid-hand. script/VR Poker - Script.md:629 and script/moments.json:3985–4007 say “You are in for everything you have left”: B5.m03, Donnie B5.07, once, no needs, chance 1, right away. In contrast the starting rule in kit/11-TALK.md:102,119 and src/talk/starting-rules.json:20 names only bet, call or raise. This is a discrepancy between game coverage and a narrower starting rule, not missing script or a request for new words.

**Where the chain breaks.** src/game/game.ts:1068–1075 pays the ante, emits ante_paid with allIn true and calls playerIsAllIn("ante"). At :708–715 that marks firstTonight, emits player_all_in and returns when no round exists. Both later betting rounds are skipped (:526–527). In-hand last spending also calls playerIsAllIn without a move (:1203–1214); before paying the ante that same spend instead offers keys. src/talk/adapter.ts:82–83 reduces the player's ante to ante.paid without allIn; :92–105 passes allIn on move only; :176–178 discards unhandled events including player_all_in. src/talk/engine.ts:1378–1384 handles ante.paid by clearing reminders. src/talk/triggers.ts:262 listens only for move. Thus there is no B5.m03 cause on either non-move route, even though the scene can request a Donnie lean (src/scenes/sal/puppet/respond.ts:147). A later qualifying move can still be the first spoken B5.07 despite not being the first all-in. Ordinary all-in bets/calls/raises emit BOTH move and player_all_in (src/game/game.ts:667–668,1142–1143); do not count those twice.

| Route | Existing evidence and boundary |
| --- | --- |
| Last ante, rules | tests/game.rules.test.ts:551–576 shortens the wallet via spend with a fixed deal, checks ante_paid.allIn and player_all_in by ante, then draw/show. :667–680 explicitly names Donnie, wins with three aces and repeats a last ante: expects firstTonight [true,false], not a single speech assertion. |
| Last ante, controller engine | tests/headset.b10137-last-ante.test.ts:20–45,68–95 seed 3199234265 changes starting cash to one ante, converts planner output to controllers with null joints. Pay, knock, show, both bets skipped, keys offered. Not stock bankroll, not browser or fingers, no B5 ID. Historical L kit/PROGRESS.md:5160–5162 reports a separate 18-hand controller night ending on a last ante and kept keys; no firstTonight or spoken ID there. |
| Stock-wallet candidate, not reproduced | tests/temper-felt/last-stack.test.ts:14–34,58–71,80–104 seed 1, ante variant: shop.buy commands at ticks 200–204 for boombox, camera, extinguisher, clippers, tonic; wait until bought, no serve/owed, one stack; mouse grips it. That test provokes a fine and retains the ten, **not** an ante. Paying it instead is the inferred branch ($200 less $190, one $10 ante; config/showcase.json:543–548,1231–1240,1268–1282). No stock seed asserted here to have emitted B5.07 on an ante. |
| Last spending versus call | tests/engine.last-stack.test.ts:15–44,51–90 stock seed 6, three boomboxes plus tonic, pay ante, face Donnie's $10 bet. Order quarters instead of calling: expects by spending, no You move and a refund to Donnie; control is by call. No B5 assertion. |
| Actual move control | tests/hands.qa5-all-in.test.ts:19–35,62–99,102–149 uses injected poker presses for setup/show, not for the two final lays. First ten refused as short, second completes capped call. Second hand expects B1.07 then B5.07, same cause, one non-silent play. First hand B1.09 only. Not an ante, bet or raise test. |

## Other consequential distinctions

- **Loss definition diverges.** src/game/game.ts:877–890 counts showdown losses only, preserving that count on a fold. src/talk/adapter.ts:118–134 sends each pot; src/talk/engine.ts:1475–1479 counts every non-win. src/talk/triggers.ts:324–326,449 lets three folded pots prompt B3.09, but ordinary B3 requires a lost showdown. tests/mouse-noticed/third-loss.test.ts:115–145 explicitly expects the three-fold response. The public game counter is not a reliable proxy for this talk counter. Do not silently recast folds as showdown losses.
- **Stare edge, conditional.** src/core/activity.ts:139–161 sends transitions, not a continuous stream. src/talk/engine.ts:1520–1529 arms both timers on looking at Donnie and cancels on gaze exit. Due timers are removed once (:1755–1766). Hand start (:1345–1376) and pot pushed (:1482–1485) do not renew the ten-second timer. A continuous look can include prior-hand time, or exhaust the timer before becoming eligible and never retry until the gaze changes. At expiry src/talk/triggers.ts:407 needs inHand and Donnie still in; src/talk/conditions.ts:44–45 and script/moments.json:6647–6709 require bluff or strong non-bluff. No universal failure inferred.
- **No extra line by design.** script/VR Poker - Script.md:762–765,839–848 lists Vince/middle toasts and cash at Sal/Vince, non-fold cards and floor cards. src/scenes/table/drinks.ts:48–62,143–195 separates a sustained raise from closing contact. src/core/activity.ts:61–65,86 does not forward a clink or drinking beer for dialogue; src/sound/things.ts:707,751–752 maps the clink sound, not a dedicated beer-drink sound. A generic thrown die has an act (src/scenes/men/handanswer.ts:64), no C10 moment. Neither silence is evidence of an unreachable written line. No new line inferred for looking around generally, cutting or drawing on a cigar either.

## Row 5 ledger

kit/09-QA-GAUNTLET.md:15–18,32 requires both sources and an answering ID; row numbers below are kit/02-SUBJECT.md:146–173. Paths Q(name) mean tests/hands.qa5-name.test.ts. T(name) means tests/name.test.ts. R means src/talk/triggers.ts. All references are to L unless labeled main. IDs in rows with both sources name their shared expectations unless separated. A range such as B2.01–03 retains the block prefix.

M = mouseHands simulation. S = scriptedHands default, capable of supplying named holds (src/hands/sources/scripted.ts:122,134,1080); a real reader and gestures, **not certified bare fingers**. F = explicit fingers-only or no-hold joint rows. W = wrist/curl samples, not proof of a full tracked grip. H = head pose, appropriate to gaze but not fingers. C = emulated controller. K = command/press, A = automated night, I = inserted observation/fixture. A missing F below means no same-cause bare-finger/line pair established here, not missing game code. ID assertions are stronger than block/act names; a play event does not establish a heard recording.

| Row / action | Trigger and line | Mouse and comparison evidence; boundary |
| --- | --- | --- |
| 146 first win | pot.end R320 B2.01–03 | M/S Q(bet-reply):20–21,51–65,119–152 uncalled ten, pot pushed, balances and plays. F open. |
| 146 later small win | below $100, not first/third R322 B2.04 | Catalog only here; first small win above is not this trigger. Both paths open. |
| 146 big win | R323 B2.12–14 plus B2.r01 cue | M T(mouse-streak/pots):20–32,135–164 vs C T(pot-reactions/controllers):23–49,96–126. Second win $440 balance. Controller planner flag is not F. |
| 146 third win | replaces size R321 B2.15 | Same M/C files :22,142–164 / :25,102–126; third balance $560. F open. |
| 147 small showdown loss | R325 B3.01 | M/S Q(loss-reply):17–48,71–114,144–159 draw, show, pot to line/play. F open. |
| 147 big showdown loss | R326 B3.05, B3.07 | M T(mouse-streak/pots):25,142–164 vs C T(pot-reactions/controllers):31,102–126; $160 balance. F open. |
| 147 third non-win | R324 B3.09 | M T(mouse-noticed/third-loss):115–145,161–180, three folds, not three showdowns. F open; counter divergence above. |
| 148 repeated folds | move R264–66 fifth B4.01, eighth B4.04; free fold B4.07 | M/S Q(fold-reply):15–50,74–98,125–139. Free fold is not the streak. F open. |
| 149 overbet / last raise / raise Sal | R260–63 B5.01 / .04 / .09 | M T(hands.qa4-mouse-change):133–141 vs S T(hands.qa4):25,49–51,147–158. Shared overbet; last raise and raise Sal only S here. No F match. |
| 149 everything | move.allIn R262 B5.07 | M/S call with K setup Q(all-in):80–148. Bet/raise not separately paired; ante and spending cannot set off this moment at L. See above. |
| 150 delay | turn nudge R268–70 B6.01, .04, .08 plus .r01 | M T(player-answer-path/mouse-delay):34,100–121 vs S T(hands.qa4):25,125–140. Time without acting is the stimulus, not a hand movement. |
| 151 expose / Vince acts | cards.seen R355–57 B7.11; move R244 B7.16 or .17 | M/S Q(expose):127–170,176–199 shared sight causes bet A6.22 vs check A6.07. Fold B7.16 and raise B7.17 only A runNight seeds 9/12 T(talk.exposure-moves):8–26, not this bet. No matching manual pair for those decisions. |
| 152 lean toward cards | lean.cards R358–60 Vince B8.01 or .03, Donnie .06, Sal .10 | M Q(peek-mouse):22,53,161–204 / H Q(peek-scripted):85–90,135–170 head rows with empty hands. Grabbing cards also triggers B8, not the same cause. |
| 153 pot | money.take.pot R361 B9.01 | M/S Q(missing-money):22–28,101–126,134–160 held then returned inside pot disc, next ante ledger. F open. |
| 153 pile | hands.grab.money R362–64 Vince B9.07, Sal .09, Donnie .11 | Same M/S Q(missing-money):101–132, denied grip, owner retained, not successful theft. M seated Sal T(seated-reach/sal):122. F open. |
| 154 rank / watch | ranking_card.pickup / watch.help R365–66 B11.02 / .05 | M/S Q(watch-rank):19–27,42–68,79–113 lifted card vs wrist and tap. ID and order not proof of actual reading. No separate strict F pair. |
| 155 low / out | out_of_money → player.broke R340 B12.04–08 | No merely low-positive trigger (kit/02-SUBJECT.md:95). K T(talk.kept-keys):11–18,50 expects offer sequence after purchases. No M/F transcript pair. |
| 155 stake | keys_staked → keys.in R345 B12.09–10 catalog | M T(hands.mouse-keys-offered):183–199,219–225, C with autoplay setup T(engine.keys-hands):45–53,118–127 prove intended stake assertions only; T(talk-parts):247–256 checks moment, not paired IDs. |
| 155 win / bust / keep | keys.won/lost/kept R346–50 B12.12 / .15–17 / .19 | A/K T(engine.keys-endings):75–103,139–178,216; T(engine.night-lobby-reset):316–328 farewell. T(night-end-cash/lost-and-zero):33–46,93–100,127–136 shortcuts, next-night .22 not loss speech. M/F through settlement and same-cause IDs open. |
| 156 show bluff | player.shows R286 B13.01–02 | M/S Q(bluff):78–124,145–166 uncalled win and turn fan vs keep private. Not called showdown R285. F open. |
| 157 sip / fourth inside minute | sip R369–70 C1.01 / .03 | M Q(whiskey):166–185 vs S Q(scripted-whiskey):24–28,103–126; four separate visits, not four ticks. F open. |
| 158 own / overfill | pour.own / pour.overfill R372–73 C2.01 / .03–05 | M Q(overfill):112–157 vs C T(overflow-reaction/held):17–45,155–160. Distinct liquid and spill causes. Not F. |
| 158 pour for a man | pour.for R374–76 Sal C2.09, Vince .10, Donnie .12 | M Q(overfill):112–157 and Q(pour):15–40,63–80. S Donnie tests/talk.pourforhand.ts:74,98–121 + T(talk.pourfordonnie):110–144; no matched F for the three. |
| 159 raise | glass.up R377–78 Vince C3.06 or middle .07–09 | M Q(whiskey):188–209 vs S Q(scripted-whiskey):130–139. No-contact toast. F open. |
| 159 clink | glass.clink, no independent line | M Q(whiskey):211–245 two player tumblers, not a man's glass, expects no C3; I T(table.drinks):199–246 contact mechanics only. No M/F man-glass pair. Prior timestamp issue below. |
| 160 take / open | beer.take / beer.pop R379–81 C4.03 / .05 | M Q(beer-case):17–38,198–223 and F Q(scripted-beer):23–27,85,232–240; distinct cap struggle .04 not claimed. |
| 160 drink | beer.drink no extra C4 | F Q(scripted-beer):246–265 post-pop sip; M Q(beer-case):215–225 ends at pop, not a matching drink. I T(table.drinks):126–128 not M. |
| 161 tip glass | glass.over R382–85 C5.02 vs .04 | Q(glass-over):15–22,57–88 M knocks own, S knocks Sal's; not same owner/moment, no F pair. |
| 162 eat / hit | peanut.eat / hands.peanut R386–89 C6.01–02 / Sal .03–04, Vince .07, Donnie .11 | M/S Q(peanut):18–38,109–152,155–179. F paid Donnie T(keys-peanut-b14916/offer):26,107,202 not same origin as bowl. |
| 163 roll | dice.roll R391 C7.02 | M/S Q(dice-lighter):17–28,91–107,129–141 settled pair vs lay, not independent seven/off-table replies R392–93. F open. |
| 164 out / on | lamp.out / lamp.on R394–96 C8.01–03 / .04–05 | M/W Q(lamp):23–47,96–114,124–148 sampled wrist, pinch, joints over default script; lamps change twice, seated miss. Not a second outage. |
| 165 flick | lighter.flick R397 C9.01 | M/S Q(dice-lighter):23–35,91–107,129–141 manual index on scripted grip vs tip. Flame held to a man is separate R398–99. |
| 166 cash / cards | hands.cash / hands.cards R400–02 Sal C10.01, Vince .05/.06/.06a; cards .07 | M/S→W Q(throw):152–178,194–232 named pickup then wrist release, money spent vs cards returned. Cards at Vince, not every target. F pickup open. |
| 166 other | hands.throw.vince no C10 | Same Q(throw):215–232 die hits with sound and empty lines. Donnie cash also no moment. Floor cards R403 distinct, not a hit. |
| 167 stare | talk.stare R404–06 Sal C11.01, Vince .06, Donnie .10 | M/H Q(gaze):15–27,88–116 vs Q(scripted-gaze):16–22,87–95. Ordinary five seconds only. |
| 167 in-hand | talk.stare.hand R407 C11.13 or .14 then .15 catalog | Ten seconds, Donnie eligible; no matching M/H response here. See timer detail above. |
| 168 around / back / pink | lean.back / look.pink_light R408–09 C12.01 / .04–05 | M/H Q(gaze):105–112 vs Q(scripted-gaze):99–107. src/core/activity.ts:174–189 one second back and two pink, not generic room scan. Early gaze exit can drop queued pink lines (src/talk/engine.ts:1564–1570). |
| 169 head / jacket | hands.head.sal / hands.jacket.vince R410–11 C14.01 / .07 | M/F Q(land):30–50,94–127,144–173 joint rows sampled from mouse, no independent choreography. Service/lean setup matters. |
| 170 cut / light / smoke | cigar.light R412 C15.03–05 | M/F T(cigar-noticed/notice):29–79,99–148,169–182,266–275. Cut before light before draw; only light sets off speech. |
| 171 look away | teller.out_of_view → talk.look_away R428 D3.23 | M/H Q(story-gaze):40,64–96,126–168 turn off Donnie between D2.30 and D2.31. Staying yields C11.10 and D3.01 instead. |
| 172 buy / use | see event index | M T(hands.mouse-single):20–56,132–148 buys, separates, throws at Donnie and lights string; G4.16–17 answer string only. F T(paid-peanut-b14895/live):20–24,67–77,146–167 buys then hits Donnie; moment and hit attribution, not equivalent item or locked ID. |
| 173 hands on men | see event index | M/F Q(land):38–42,118–173 Donnie pat H1.09. Additional contacts and temper below; no blanket per-target M/F proof. |

## Shop, contact and provenance boundaries

kit/addenda/001-shop-lines.md:94–109,116–129,135–143 distinguishes first sale at delivery, repeat sale, use, claim on a man's property, and escalation only after an act. T(shop-reply-coverage/coverage):25–47,61–89,105–155 injects presses even when a source has a mouse name. It checks H2.01/.04/.06 warnings and .02/.05/.07 completed answers, but skips sale-line enforcement. T(shop-reaction-matrix/others):33–39,63–70,173–188 is another command route. A triggered motion ID, event dictionary, forced talk event or line present in assets is not a physical response.

- Slap/pat/hair: M T(hands.mouse-contact):130–154 H1.01–03, .07–09, .13–14. W T(touch-answers/live):18–46,189–211 covers Sal/Vince slaps, Donnie pat and three blocked fists, not all hair or body targets. M T(mouse-own-grip/close):161–202 H1.04–06 blocked fists. No landed punch implied.
- Grabs: M T(mouse-own-grip/close):68–102 cigar H1.16, chain H1.17, toothpick no line. S T(men.57-runtime):41–72 conditions grabs, including automated setup. A grab of cards, glass, money or clothes is not a flight. M T(fast-drink/mouse):106–119 tests wet impact and temper event, not attributed dialogue.
- Historical STATED only, main 6b57b232a671d40479807da484a20fb18da9cc81 kit/PROGRESS.md:677,682,1072,1285: B14522 gaps, B14549 brief and B14545 clink timing 2022 vs 2018. Later test sources here supersede absence claims, not prior failures. T(table.wholehand.browser):16–26,48–73 reads Chromium frames; neither those nor engine “live” mode demonstrate browser row-5 dialogue. No hardware claim.

## Event index for rows 172–173

MEASURED dictionary join at L. Second column is script/shop_events.json line; third gives the moment and its line in script/moments.json. Entries are the full candidate set, including alternatives and cues, **not** observations, a promise of speech, or independent M/F receipts. No moment means no direct dialogue; an act, sound or escalation may still follow. The final column copies the event temper increment, not the resulting level. For all rows not explicitly paired above, physical input through same-cause line remains unverified for each missing side.

| Event | Event line | Moment · line | Candidate IDs | Temper |
| --- | ---: | --- | --- | ---: |
| buy.card | 13 | G1.m01 · 10672 | G1.01 | 0 |
| buy.short | 20 | G1.m02 · 10702 | G1.02 | 0 |
| buy.again | 27 | G1.m03 · 10732 | G1.03 | 0 |
| buy.lighter | 34 | G2.m01 · 10762 | G2.01 | 0 |
| buy.whiskey_bottle | 41 | G2.m02 · 10792 | G2.02 | 0 |
| buy.glass | 48 | G2.m03 · 10822 | G2.03 | 0 |
| buy.beer | 55 | G2.m04 · 10852 | G2.04, G2.05 | 0 |
| buy.dice | 62 | G2.m05 · 10899 | G2.06 | 0 |
| buy.peanuts | 69 | G2.m06 · 10929 | G2.07, G2.08 | 0 |
| buy.darts | 76 | G3.m01 · 10976 | G3.01 | 0 |
| buy.ball | 83 | G3.m06 · 11143 | G3.07 | 0 |
| buy.quarters | 90 | G3.m10 · 11263 | G3.11 | 0 |
| buy.camera | 97 | G3.m12 · 11323 | G3.13 | 0 |
| buy.boombox | 104 | G3.m16 · 11443 | G3.17, G3.18 | 0 |
| buy.hairspray | 111 | G4.m01 · 11597 | G4.01, G4.02 | 0 |
| buy.flare | 118 | No moment | — | 0 |
| buy.firecrackers | 125 | G4.m09 · 11933 | G4.15 | 0 |
| buy.bottle_rocket | 132 | G4.m09 · 11933 | G4.15 | 0 |
| buy.extinguisher | 139 | G4.m13 · 12083 | G4.21 | 0 |
| buy.clippers | 146 | G5.m01 · 12203 | G5.01, G5.02 | 0 |
| buy.tonic | 153 | G5.m08 · 12463 | G5.10 | 0 |
| use.lighter.flame.sal | 160 | C9.m02 · 6240 | C9.03 | 0 |
| use.lighter.flame.vince | 167 | C9.m03 · 6270 | C9.04 | 0 |
| use.lighter.flame.donnie | 174 | No moment | — | 1 |
| use.darts.bull | 181 | G3.m02 · 11006 | G3.02, G3.03 | 0 |
| use.darts.hit.sal | 188 | G3.m03 · 11053 | G3.04 | 1 |
| use.darts.hit.vince | 195 | G3.m04 · 11083 | G3.05 | 1 |
| use.darts.hit.donnie | 202 | G3.m05 · 11113 | G3.06 | 1 |
| use.ball.catch.donnie | 209 | G3.m07 · 11173 | G3.08 | 0 |
| use.ball.catch.vince | 216 | G3.m09 · 11233 | G3.10 | 0 |
| use.ball.head.sal | 223 | G3.m08 · 11203 | G3.09 | 1 |
| use.ball.hit.sal | 230 | No moment | — | 1 |
| use.ball.hit.vince | 237 | No moment | — | 1 |
| use.ball.hit.donnie | 244 | No moment | — | 1 |
| use.quarters.hit.sal | 251 | No moment | — | 1 |
| use.quarters.hit.vince | 258 | No moment | — | 1 |
| use.quarters.hit.donnie | 265 | G3.m11 · 11293 | G3.12 | 0 |
| use.camera.shot.sal | 272 | G3.m13 · 11353 | G3.14 | 0 |
| use.camera.shot.vince | 279 | G3.m14 · 11383 | G3.15 | 1 |
| use.camera.shot.donnie | 286 | G3.m15 · 11413 | G3.16 | 0 |
| use.boombox.play | 293 | G3.m17 · 11490 | G3.19, G3.20, G3.21 | 0 |
| use.boombox.stop | 300 | G3.m18 · 11550 | G3.22, G3.23 | 0 |
| use.hairspray.spray.sal | 307 | G4.m03 · 11674 | G4.04 | 1 |
| use.hairspray.spray.vince | 314 | No moment | — | 1 |
| use.hairspray.spray.donnie | 321 | G4.m02 · 11644 | G4.03 | 0 |
| use.hairspray.fire | 328 | G4.m04 · 11706 | G4.05, G4.06, G4.07 | 0 |
| use.hairspray.fire.sal | 335 | G4.m05 · 11766 | G4.08 | 1 |
| use.hairspray.fire.vince | 342 | G4.m06 · 11796 | G4.09 | 1 |
| use.hairspray.fire.donnie | 349 | G4.m07 · 11826 | G4.10, G4.11 | 1 |
| use.flare.strike | 356 | G4.m08 · 11873 | G4.12, G4.13, G4.14 | 0 |
| use.firecrackers.string | 363 | G4.m10 · 11963 | G4.16, G4.17 | 0 |
| use.firecrackers.single.sal | 370 | No moment | — | 1 |
| use.firecrackers.single.vince | 377 | No moment | — | 1 |
| use.firecrackers.single.donnie | 384 | No moment | — | 1 |
| use.bottle_rocket.launch | 391 | G4.m11 · 12008 | G4.18, G4.19 | 0 |
| use.bottle_rocket.spent | 398 | G4.m12 · 12053 | G4.20 | 0 |
| use.extinguisher.blast.sal | 405 | G4.m14 · 12113 | G4.22 | 1 |
| use.extinguisher.blast.vince | 412 | G4.m15 · 12143 | G4.23 | 1 |
| use.extinguisher.blast.donnie | 419 | G4.m16 · 12173 | G4.24 | 1 |
| use.clippers.mullet.donnie | 426 | G5.m02 · 12252 | G5.03, G5.r01, G5.04 | 1 |
| use.clippers.mustache.donnie | 433 | G5.m03 · 12313 | G5.05 | 1 |
| use.clippers.hair.vince | 440 | G5.m04 · 12343 | G5.06 | 1 |
| use.clippers.sides.sal | 447 | G5.m05 · 12373 | G5.07 | 1 |
| use.clippers.bald.sal | 454 | G5.m06 · 12403 | G5.08 | 1 |
| use.clippers.newhair.sal | 461 | G5.m07 · 12433 | G5.09 | 1 |
| use.clippers.skin.sal | 468 | No moment | — | 1 |
| use.clippers.skin.vince | 475 | No moment | — | 1 |
| use.clippers.skin.donnie | 482 | No moment | — | 1 |
| use.tonic.grow.sal | 489 | G5.m11 · 12553 | G5.13, G5.r02, G5.14 | 0 |
| use.tonic.grow.donnie | 496 | G5.m09 · 12493 | G5.11 | 0 |
| use.tonic.grow.vince | 503 | G5.m10 · 12523 | G5.12 | 0 |
| use.tonic.nothing.sal | 510 | No moment | — | 1 |
| use.tonic.nothing.donnie | 517 | G5.m13 · 12645 | G5.16 | 1 |
| use.tonic.nothing.vince | 524 | G5.m14 · 12675 | G5.17 | 1 |
| use.tonic.shuffle | 531 | G5.m12 · 12615 | G5.15 | 0 |
| hands.slap.sal | 538 | H1.m01 · 12705 | H1.01 | 1 |
| hands.slap.vince | 545 | H1.m02 · 12735 | H1.02 | 1 |
| hands.slap.donnie | 552 | H1.m03 · 12765 | H1.03 | 1 |
| hands.fist.sal | 559 | H1.m04 · 12795 | H1.04 | 2 |
| hands.fist.vince | 566 | H1.m05 · 12825 | H1.05 | 2 |
| hands.fist.donnie | 573 | H1.m06 · 12855 | H1.06 | 2 |
| hands.pat.sal | 580 | H1.m07 · 12885 | H1.07 | 1 |
| hands.pat.vince | 587 | H1.m08 · 12915 | H1.08 | 1 |
| hands.pat.donnie | 594 | H1.m09 · 12945 | H1.09 | 1 |
| hands.drink.sal | 601 | H1.m10 · 12975 | H1.10 | 1 |
| hands.drink.vince | 608 | H1.m11 · 13005 | H1.11 | 1 |
| hands.drink.donnie | 615 | H1.m12 · 13035 | H1.12 | 1 |
| hands.hair.donnie | 622 | H1.m13 · 13065 | H1.13 | 1 |
| hands.hair.vince | 629 | H1.m14 · 13095 | H1.14 | 1 |
| hands.hair.sal | 636 | H1.m15 · 13125 | H1.15 | 1 |
| hands.head.sal | 643 | C14.m01 · 6788 | C14.01, C14.02, C14.03, C14.04 | 1 |
| hands.jacket.vince | 650 | C14.m02 · 6862 | C14.07 | 1 |
| hands.peanut.sal | 657 | C6.m02 · 5733 | C6.03, C6.04 | 1 |
| hands.peanut.vince | 664 | C6.m03 · 5778 | C6.07, C6.09, C6.10 | 1 |
| hands.peanut.donnie | 671 | C6.m04 · 5836 | C6.11 | 1 |
| hands.cards.sal | 678 | C10.m03 · 6393 | C10.07 | 1 |
| hands.cards.vince | 685 | C10.m03 · 6393 | C10.07 | 1 |
| hands.cards.donnie | 692 | C10.m03 · 6393 | C10.07 | 1 |
| hands.cash.sal | 699 | C10.m01 · 6300 | C10.01 | 0 |
| hands.cash.vince | 706 | C10.m02 · 6330 | C10.05, C10.06, C10.06a | 0 |
| hands.cash.donnie | 713 | No moment | — | 0 |
| hands.throw.sal | 720 | No moment | — | 1 |
| hands.throw.vince | 727 | No moment | — | 1 |
| hands.throw.donnie | 734 | No moment | — | 1 |
| hands.cutter.sal | 741 | No moment | — | 1 |
| hands.cutter.vince | 748 | No moment | — | 1 |
| hands.cutter.donnie | 755 | No moment | — | 1 |
| hands.grab.cigar.sal | 762 | H1.m16 · 13155 | H1.16 | 1 |
| hands.grab.toothpick.vince | 769 | No moment | — | 1 |
| hands.grab.chain.donnie | 776 | H1.m17 · 13185 | H1.17 | 1 |
| hands.grab.glass.sal | 783 | No moment | — | 1 |
| hands.grab.glass.vince | 790 | No moment | — | 1 |
| hands.grab.glass.donnie | 797 | No moment | — | 1 |
| hands.grab.cards.sal | 804 | No moment | — | 1 |
| hands.grab.cards.vince | 811 | B8.m01 · 4337 | B8.01, B8.03 | 1 |
| hands.grab.cards.donnie | 818 | B8.m02 · 4381 | B8.06 | 1 |
| hands.grab.money.sal | 825 | B9.m03 · 4560 | B9.09 | 1 |
| hands.grab.money.vince | 832 | B9.m02 · 4530 | B9.07 | 1 |
| hands.grab.money.donnie | 839 | B9.m04 · 4590 | B9.11 | 1 |
| temper.sal.2 | 846 | H2.m01 · 13215 | H2.01 | 0 |
| temper.vince.2 | 853 | H2.m03 · 13289 | H2.04 | 0 |
| temper.donnie.2 | 860 | H2.m05 · 13349 | H2.06 | 0 |
| temper.sal.3 | 867 | H2.m02 · 13245 | H2.02, H2.03 | 0 |
| temper.vince.3 | 874 | H2.m04 · 13319 | H2.05 | 0 |
| temper.donnie.3 | 881 | H2.m06 · 13379 | H2.07, H2.08 | 0 |
