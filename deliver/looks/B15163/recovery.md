# B15168 · Recovery-first handoff

Use these in preference to the shorter dialogue-only selects in README.md when the return and the end of action sounds matter. All are continuous, 30 fps, out exclusive. No rendering or new recording. The five exact uncompressed digests, source, creation command, uncut status and scheduled voices are in README.md, the original *.record.json files and lines.tsv. The timing patch 19b0c5506229d6ac890847f478605785f34403df has sole parent 77744960e84f712b58a7f8d3af8bb9789b1d02b8.

|JOB|In → out seconds|Ticks|Frames|FROM|SECONDS_TO_KEEP|First → last spoken|Includes|
|---|---|---|---|---:|---:|---|---|
|M|0 → 13|0–780|0–390|0|13|E3.04 → G1.01|Pickup, taps, return to table 602|
|Q|0 → 22.5|0–1350|0–675|0|22.5|E3.04 → A1.10|Buy, roll slides, rest 1005, G3.11, Sal out of serve 1064|
|E|16.7 → 33.7|1002–2022|501–1011|501|17|G4.21 → C11.01|Grip, pin, blast, Sal recoil and words, thaw 1994|
|H|17 → 31.5|1020–1890|510–945|510|14.5|G4.01 → A1.11|Grip, spray, Vince recoil, stare C11.06 unrelated, dry 1822|
|Fla|20.5 → 52.5|1230–3150|615–1575|615|32|G4.12 → G4.14|Grip settles 1233, strike, three voices, burn ends 2507, smoke clear 3107|

Recovery means the effect clears, not that the player drops the product or finishes a poker hand. Fla is long because reaching 3107 from 1308 alone takes almost 30 seconds. The 13 s Fla dialogue-only range ends during flare.burn; do not use that range to show recovery.

No boundary inside a voice, an additional one-shot effect (including fan ticks) or an action loop. Checked raw sound play tick to tick + (60 × shipped piece seconds − offsetTicks) / rate, loops through their stop plus three ticks. Continuous bed.room_tone, bed.fan_motor, bed.neon, bed.street and radio.niles_blues already playing from tick 0 cannot be preserved whole by any short edit; no claim that all ambient files end. This is a boundary check, not a mix review.

## Camera and response check

From each saved head pose, transform the recorded fixed voice-source position or object center by the inverse head quaternion after subtracting the eye position. Divide camera x and y by −z × tan(35°), with 16:9 horizontal compensation. See src/capture/gamescene.ts:98–105, src/capture/views.ts:150–155 and config/showcase.json:287–301. This checks sight lines, not rendered pixels, occlusion, caption placement or the actual animated mouth geometry.

- Menu center at 216/382/468 near 50%,50%; Q card center at 297 near 51%,60%, roll 988 near 58%,43% and 1005 near 59%,45%.
- E extinguisher center at squeeze near 62%,80%, Sal mouth anchor inside 286/286 ticks [1408,1694) near 50%,54%. H can center 46%,81% on spray, Vince anchor inside 97/97 ticks [1343,1440) at 53–56%,54%. His event-tagged lean back is the stock recoil (src/scenes/sal/puppet/respond.ts:62–67,221); src/scenes/men/handanswer.ts:44,53,179–193 routes spray to cover, applied by src/scenes/vince/built/man.ts:755 subject to its guards. No substitute speech, no assertion of visible finger contact from projection alone.
- Fla center near 49%,38% at strike. Sal mouth anchor 32%,13% and Donnie 62%,7% inside throughout their respective lines, near the upper edge. Vince −29%,−3% outside throughout G4.14 (118/118 ticks). An eyes clip can carry his complete voice, not demonstrate his face; cropping cannot restore an offscreen man.

The flare is not a direct hit on a man. kit/13-SHOP.md:76 and kit/addenda/001-shop-lines.md:96,107 require light/smoke and a table event without temper; script/shop_events.json:356 names G4.m08. script/lines.json:13901–13969 prescribes shouted, hushed and flat deliveries; script/moments.json:11873–11930 supplies no special acts. src/scenes/sal/puppet/respond.ts:91–94,214–222 sends this untargeted event to lookAt("You"), not STARTLES or DONNIE_DIPS. At 1308 Donnie already looks at You, Vince at Sal, Sal at Vince; at 1312 all three look at You, tempers zero on strike. Recorded men.lineId intervals: Sal G4.12 [1312,1520), Donnie G4.13 [1568,1724), Vince G4.14 [1864,1980). Head data: src/scenes/sal/built/headsteps.json:943, src/scenes/donnie/built/head.json:1792, src/scenes/vince/built/head.json:2001. The smoke and flare path is src/shop/flare3d.ts:258–342. No missing prescribed gesture demonstrated. The offscreen third face is a capture constraint, not evidence of absent speech or reason to force a flinch.

## Existing files

Local sandbox root /home/user/out/B15163, one JOB directory per row. Other workers need an explicit private copy of those directories; Git has the receipts only. For a later authorized clip, set JOB, FROM, SECONDS_TO_KEEP from the table and ROOT to the transferred folder. Verify the expanded hash against the receipt before any render. Example command template, not executed:

    TAKE=$(find "$ROOT/$JOB" -name '*.take.json' -type f)
    sha256sum "$TAKE"
    node tools/clip.mjs --take "$TAKE" --from "$FROM" --seconds "$SECONDS_TO_KEEP" --view eyes --tier rough --format preview --captions --shipped --attached --chunk 15 --name "B15168-$JOB-recovery"

This is a working rough command, not a judged output. The uncut Q and Fla failures stand.
