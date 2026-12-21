# B15163 / B15167 · Five recorded shop routes, not five shipped videos

Clean 857045c7e38d7f54ffc6482d2c20773db3620ee7 (tree 616d0cb7e804c5e98f046ab92c3f51592187b1c1), Dec 20 2026 MT. Five separate stock CLI jobs, fresh Node each, unique seed 15163 across the matrix. One invocation apiece, no retries, tests or renders. Earlier seed 1987 includes B15130, B15145 and B15150; B14912 tested shop behavior, not captures. Each run had 16 GiB reported free, an external verified reference copy (tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; 15 checks, 14 keys) and shipped Opus. Original CLI receipts retained, including the default agent label “lead” (operator table_reaction_engineer). Uncompressed takes stay in /home/user/out/B15163, not Git.

## Edit decisions

Ranges are half-open, 60 ticks/s, 30 frames/s, from the original take. The two numeric options are for tools/clip.mjs with the untouched take, eyes view and --shipped, not a rerun. No spatial crop specified or verified. All selects fit including complete speech files at both boundaries. Matching a voice does not certify an on-screen gesture or vice versa.

|Job / --shot|Raw ticks / CLI / shipped|Select ticks|Frames|--from / --seconds|First → last speech in select|
|---|---|---|---|---|---|
|M menu-in-hand|1800 pass 30/30|0–780|0–390|0 / 13|E3.04 → G1.01|
|Q quarters-bought|1636 exit 1 31/31|0–1380|0–690|0 / 23|E3.04 → A1.10|
|E extinguisher-sal|2122 pass 41/41|780–2040|390–1020|390 / 21|G4.21 → C11.01|
|H hairspray-vince|2012 pass 40/40|780–1500|390–750|390 / 12|G4.01 → G4.02|
|Fla flare-strike|3198 exit 1 41/41|1260–2040|630–1020|630 / 13|G4.12 → G4.14|

All full takes start with E3.04. M and H end with A1.11; E ends with C11.01. Q cuts A1.11 (1623–1761) after “We're” ends 1635.12, before the rest. Fla cuts D5.08 (3180–3327) in its sound, before the first aligned word at 3229.8. Neither exit 1 is cleared by selecting a range. Keep the whole action and recovery if desired: H [780,1920) also includes the unrelated stare and nudge; Fla [1260,3120) keeps the same speech through smoke clearance, or [0,3120) adds purchase and grip. Q and Fla cannot safely use their raw ends.

## What the men did

- M: left hand holds house_card [73,597), Bad ideas 216, flare 296, Buy 382 ($200→180), Back 468. Sal G1.01 347–723. Two stacks spent 776; later slide 1229, at rest 1309, outside this menu select.
- Q/E/H/Fla: card on felt, pick 57, category 137, tile 217, Buy 297 (order clock 296), Back 377. House spends at 352: 1/4/2/2 stacks respectively. Reach under 776, Sal serve 780, sliding 925, arrival 1004 (helper boughtTick, **not** payment), asleep 1005. Q roll flight 62 ticks then slide 17, Sal G3.11 1015–1180. All times here are observable slice ticks unless cause or line clocks are specified.
- E: right grip 1301 despite the prose saying left, pin 1376, blast and frost 1408, gone 1994. Sal answer [1412,1532) tagged use.extinguisher.blast.sal, act G4.22 [1532,1624) then nudge (body changes before the line ends). G4.m14 cause 1407, G4.22 “That was lit.” 1527–1694, words 1605.6–1677.6 intact. C11.01 is a stare, not the blast. Eyes off Sal 0.2° at squeeze.
- H: left grip 1268, wet 1343, dry 1822, Vince temper 1, never vinceDodging. Lean back [1344,1440) names use.hairspray.spray.vince in args[0]. Intentional wordless recoil, not a missing line or final-step counterplay (script/shop_events.json:314; kit/addenda/001-shop-lines.md:79; kit/13-SHOP.md §6). Donnie G4.01 and Sal G4.02 belong to purchase G4.m01, not use. Vince C11.06 “Help you?” at 1579 is talk.stare (src/talk/triggers.ts:406), omitted.
- Fla: right grip 1233, strike 1308, flame clock 1307–2507, smoke gone 3107. use.flare.strike G4.m08 causes Sal G4.12 1308–1518, Donnie G4.13 1563–1724, Vince G4.14 1862–1980; unrelated Sal A1.11 between the latter two. Table-wide event; all three act fields empty (script/moments.json:11873), no corresponding separate body answer observed. No targeted gaze guarantee.

Thus kit/08:120 has three distinct authored response routes, but only two spoken and only E has both matching speech and an explicit corresponding action here. No third spoken answer claimed. B8511 ca711c80747677f074b5d20c998674d9c4ad83ae demonstrates an alternate Sal spray specification, 45-tick wait, requiring G4.04 and an event-tagged answer. Not applied or validated here.

## Independent clock checks

lines.tsv joins all slices.talk started rows to matching ordered line plays (same ID, start, speaker key, take 0, rate 1, offset and fade 0). No cutTick, no line stop, no overlapping manifest sound or aligned word spans across or within speakers. FileEnd = start + 60 × pieces[0].seconds; worldEnd is rounded. Timing.sound and first/last timing.words offsets use the same conversion. Raw file padding extends 0.4 tick past next start at E G4.21 and G4.22 (same key) and Fla G4.13 (different keys); no words affected. 41/41 scheduled at file durations, 39/41 files inside raw ends; 22 selected lines / 142 aligned words out of 269 scheduled. Manifest SHA256 60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a. Not a listening, caption, framing, fidelity or delivery check. Scripted hands; standIns includes moves.

For a future capture fix, keep existing recovery and minimum tails. Optionally continue the same live stepping to the next whole frame clear of all started files, rechecking new starts after every step, with a bounded additional tail and explicit incomplete failure if exhausted. Do not silence, freeze or stretch anything. This does not solve missing required responses; verify their exact events and lines separately.

## Provenance

Executed from repository root with VRPOKER_REFERENCE_COPY=/home/user/out/bar. For the five table rows, JOB = M/Q/E/H/Fla, respective estimates 30/30/36/36/45 seconds and CAP = 60/60/72/72/90 seconds:

    timeout ${CAP}s node tools/phase6takes.mjs --shot "$SHOT" --seed 15163 --check-sound --out ../out/B15163/$JOB
    sha256sum ../out/B15163/$JOB/*.take.json

Uncompressed SHA256 in table order, independently matched to each adjoining record:

    b84bc98d08e8a55e7b3647c81cbfee1c7cd49f2fe62337551581fc98d4c5afae
    d1b2935b2ea2a106c0168ca9403b8ca61cd529efbcdb32787fef7323c78493dd
    5087b9e30361d7b63041cff64c512240a15de2131307bc74cb453c21a1c46ad6
    93e6d7fa1c52f4f8c500752b99312356a230a0216ce78ba383b095a20fab95af
    9cc2abb140824922159da44c07a3db1bf056bcdf24803ba2ea1a519f17211359

Prior working material only: kit/PROGRESS.md:605,598 records flare stills and Table Test 01 Buying from the house card (18.7 s); :594 Table Test 04 Sal and the hairspray; :313 Status 713 Table Test 43 Sal and the extinguisher, 45 frames, SHA256 29d8c6b026ed14d7a66a3ac614c8ee7f664f584983f7b61c4a5bf04454973858. No evidence there of this five-shot set shipped with complete answers.
