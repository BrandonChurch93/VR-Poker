# 002 · The buy menu's sounds are made before Review stop 2

Project: VR Poker. Addendum 002, Dec 2, 2026, by the manager, who planned this kit.

This file puts the manager's call M7 (Dec 1, 2026; logged by the build at 11:47 PM MT) into the kit, so that the kit and `config/showcase.json` say the same thing. It adds no new instruction: the build applied M7 on Dec 2, 2026, at 12:01 AM MT. On its topic it beats three sentences of `kit/12-SOUND.md` and one of `kit/08-BUILD-ORDER.md`, each named in section 3. Everything else in the kit stands.

## 1. What Brandon said

- Dec 1, 2026, about 4:58 PM MT: "It should just do all of the gameplay sounds that aren't talking and then generate some talking for me to review."
- Dec 1, 2026, about 5:08 PM MT: "It's 25K isn't enough to make all the sounds that don't include talking don't sacrifice the sound quality to make it work. Just let me know"

He has not named the buy menu's sounds. Moving them above the stop is the manager's call, made in his place. He was told of it on Dec 2, 2026, at about 12:03 AM MT, and he can reverse it (section 4).

## 2. The call

- Why. The buy menu's sounds stood below the stop for one reason: at the STATED price they did not fit under the cap. MEASURED by the build on Dec 1, 2026, at 11:33 PM and 11:36 PM MT: two calls for `fan.tick`, 4 s each, were charged 44 credits each, which is 11 credits a second where 40 was stated. Counted again at that price, each call rounded up, every sound in `sound/sounds.json` comes to 7,611 credits (the game's own 5,458, group `shop` 2,153). With the review talking at its STATED 4,136 the whole comes to 11,747 of 25,000.
- UNKNOWN until bought: whether a sound of another length costs the same a second, and what a character of talking costs. Both are measured as they are bought, and the projection of `kit/12-SOUND.md`, section 5, is run again after each call as before.
- The order. `elevenlabs.order` has ten rows, as before. From the top: the price test; the two early talk pieces; beds; key events of the game; secondary sounds of the game; the rest of the review talking; the buy menu's sounds (group `shop`); the stop, Review stop 2; extra takes of the game's sounds, where Brandon asks for them; the rest of the script.
- Limit 1. No sound of group `shop` is bought before Dec 2, 2026, 10:00 AM MT, so that Brandon can read of it and say no first. The manager may move that hour later in the build chat. Nothing else waits for that hour.
- Limit 2. They are bought only while the projection with them in it stays at or under the cap. If it does not, the row goes back below the stop and the manager gets the numbers.
- Limit 3. Everything else in sections 4 and 5 of `kit/12-SOUND.md` holds for them as for any sound. The cap is a ceiling, not a target: what the lower price saves stays unspent.

## 3. How the kit reads now

- A row of `elevenlabs.order` is named by its words from here on, not by its number.
- `kit/12-SOUND.md`, section 4, "Extra takes (row 8 of `elevenlabs.order`)": this means the row "extra takes of the game's sounds, where Brandon asks for them", which is row 9 now. The rule itself is unchanged: extra takes are only the ones Brandon asks for at Review stop 2.
- `kit/12-SOUND.md`, section 5, "the buy menu's sounds, extra takes and the rest of the script do not, and wait below the stop": this is the record of the count at the STATED prices and stays as a record. What holds now: extra takes and the rest of the script wait below the stop; the buy menu's sounds stand above it, under the three limits.
- `kit/12-SOUND.md`, section 9, "At Review stop 2 that is every group but `shop`: every sound of the game's own.": this now reads "every group that has kept sounds by then, `shop` among them if its sounds were bought". The rule before it is unchanged: one sampler for each group that has kept sounds.
- `kit/08-BUILD-ORDER.md`, Phase 6, "The sounds of group `shop` are below the stop in `elevenlabs.order`": they are above it now, under the three limits. The rest of that sentence holds as written: until they are bought the things work in silence and are logged as waiting.
- The gate of Phase 5 in `kit/08-BUILD-ORDER.md` and the same line in `kit/09-QA-GAUNTLET.md` ("every row above the stop ... has a kept file, or is logged as waiting with its cost") now take in group `shop`. A shop sound that limit 1 or limit 2 holds back is logged as waiting with its cost, and that passes the gate.
- Unchanged: the buy menu's lines. `kit/addenda/001-shop-lines.md`, section 7, holds as written. This file moves sounds, not voices, and no row of script parts G and H is voiced above the stop.
- Unchanged: `kit/10-KICKOFF.md`. It is the record of what was sent on Dec 1, 2026, with the counts at the STATED prices.

## 4. If Brandon says no

- The manager writes it in the build chat, with his words.
- The row "the buy menu's sounds (group `shop`)" goes back below the stop, after "extra takes", where it stood. Sections 2 and 3 of this file fall, and the kit reads as it was written.
- Any sound of group `shop` already bought is kept, with its record and its ledger row. Nothing is thrown away and nothing more of that group is bought.
