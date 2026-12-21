# VR Poker

[Play VR Poker on desktop](https://www.perplexity.ai/computer/a/vr-poker-EgE6xjsnSy.4aYr7ZJo5vg). You have the fourth seat at a five-card draw table with Sal, Vince and Donnie. Built by Brandon Church with Perplexity Computer.

Use a mouse and keyboard. If the controls are hidden, widen the game pane to at least 821 CSS pixels. A touch-only browser with no hover can also hide them. Widening the pane does not enable VR: the [shared viewer blocked headset tracking](#in-a-headset) in the desktop checks. Physical Quest 3 play is **UNKNOWN**.

1. **Sit down.** Open **How to play** while the room loads. Close the guide and choose **Sit down** when it’s ready.
2. **Pay the ante.** With the game focused, press the backquote key (left of `1` on a US keyboard) to see whose turn it is. Wait for **You: ante**, not Sal’s call for antes or another player’s name. Tap `A` once to pay $10, or drag one stack across the stitched line and release it. Watch for the pot to rise and your balance to drop by $10.
3. **Bet or fold.** When you owe nothing, check with `Space` or `K` using a free hand. Press `A` to call a bet, `B` to bet or raise, or `X` to fold on your betting turn.
4. **Draw.** Press `1` through `5` to mark up to three cards from left to right. Press `D` to replace them, or `D` with none marked to keep all five. After the last betting round, press `S` when it’s your turn to show.
5. **Leave.** Set everything down and release the mouse button. Press `W` to raise the watch, then `H` to open Help if it’s closed. Hold `L` until your finger touches **Leave the table**, then keep holding for one second of game time. Wait for the farewell and fade before choosing **Sit down** for another night.

The welcome can take a long time. In [one desktop sandbox visit](#what-is-measured-and-what-is-unknown), the guest’s ante prompt appeared about 54 minutes after sitting down. That was wall time on that machine, not a required wait.

For project status see `kit/PROGRESS.md`. The build plan is in `AGENTS.md` and `kit/`, and the filming plan is in `FILMING.md`.

## Run

Start in a full Git clone, not a downloaded source archive. Use Node 20.19 or later in the 20.x line, or Node 22.12 or later.

```bash
npm ci
npx vite          # the page, served from the source; open the address it prints
```

No picture setup is needed. The first build, local page, test or phase gate copies the approved pictures from local Git objects to an ignored directory under `out/work/`. It checks those copies against the current commit and the SHA-256 manifest. Later runs check the same files again.

To supply your own copy, set `VRPOKER_REFERENCE_COPY` to its directory under `out/` or `deliver/`, including `MANIFEST.sha256`. An empty setting, missing file or changed copy stops the command. Unset the variable to go back to automatic setup. If the automatic copy is damaged, use a clean clone. Never edit or upload the originals.

The page opens on the first view and waits for **Sit down**. On a compatible browser with permission, that button also requests an immersive session.

## Play

Once seated, use the mouse hands or the [poker shortcuts](#poker-shortcuts). The physical backquote key (left of `1` on a US keyboard) toggles the note showing your cards, the pot and your draw marks. Poker shortcuts apply to the current decision only. They do not queue a move for later.

If the desktop note is visible, wait for “You: ante” after the welcome. Tap `A` once to pay. Don’t keep pressing it while you wait.

### Playing with your hands

| Move | How |
| --- | --- |
| Ante | Push one stack past the line. |
| Look | Pick up your five cards. They come up as a fan. |
| Check | Knock on the table. |
| Bet, call or raise | Push stacks past the line. To call, match what you owe. Short? Add more. To raise, add one more bet before the call settles. |
| Fold | On your betting turn, even one card left past the line folds your whole hand, face up or down. To toss cards instead, keep the mouse button down, aim at an opponent and press `Shift+T`. Cards dropped on the floor return free. |
| Draw | Slide the cards you do not want, face down, toward Sal. To keep all five, knock. |
| Show | On your turn, lay your cards face up or turn the fan to the men. Too early? Turn them back toward you and show again. |
| Last hand | When Sal offers, drag your car keys past the line and release to play. They must rest there for 1.2 seconds before the offer ends. Prefer to pass? Wait 20 seconds to keep them and end the night. |
| Shop | With one free hand, quickly click the house card lying on the felt. Click a category, an item, then Buy. Keep the pointer still until each tap lands. |

### What comes back for free

- Dropped playing cards, the ranking card, the house card, your car keys and stray cash (stacks, rolls and bills) do not require a purchase. Let the item settle. If a stack is out of reach, look away from both it and your pile. If it returns, retry payment only on your turn.
- If the house card or ranking card lands on the floor beyond everyone's reach, clear its usual spot on the table. Look away from both the card and that spot so it can return.
- A card across the line can be a fold or a discard. Money paid into the pot or spent in the shop is not stray cash. If you aim at a man and throw cash with `Shift+T`, he keeps it if it hits him. Loose quarters from a cracked roll are not replacement poker cash.
- **Buy it again** sells a lighter, whiskey bottle, glass, beer, dice and peanuts. It does not restore a bet or replace a card. To roll a pair, hold `E` and press on one die. Release `E` but keep the mouse button down, aim at clear felt and tap `T` before releasing the button.

### Reaching and switching hands

Point first, then hold `E` to lean toward that spot. To change targets, release `E`, point again and hold it again. For a low target, drag on empty space to look down first. For a tap or grab that needs Shift while reaching, press `E` **before** Shift. With empty hands and the button up, Shift **before** `E` leans back instead. Aim is not contact: use the nearer hand and wait for Sal to lean in if he is too far away.

Lower the watch before using `Tab` or `Q` to switch hands without passing an item. Use `Shift+Tab` to move focus out of the game and `Tab` to return. Letter shortcuts use the letters you type, not US key positions. Use the actual digits `1` through `5` for the draw.

<!-- keys:begin (made by node tools/lib/keys-table.mjs --write from src/hands/mouse-keys.json; do not edit by hand) -->
| Mouse or key | What it does |
| --- | --- |
| Move the mouse | You start with the right hand. The left can pick up stacks or the roll if it is free and closer. Switching browser tabs stops a drag but keeps your grip on an item already in hand. Press and hold again to carry it. Retry an unfinished pickup or watch hold. Switching tabs does not leave the table. |
| Press on a thing | The hand takes it. Keep the button down to carry it over the table. A press on the handle of the lamp's chain pulls it once (lean to it with E). A press on the peanuts in the bowl takes one peanut, F eats it; a press on the bowl's rim takes the bowl. |
| Let the button go | Slowly: the thing is put down. While moving fast: it is thrown. With the pointer on a man, a firecracker, a dart, a ball, a die, a peanut or a loose quarter is thrown at him when you let go. Aim at Sal and release to throw a glass. For Vince or Donnie, flick the pointer onto him and release immediately, or pause before releasing to set the glass down. Aim at the dartboard or a clear spot on the back wall and release to throw a dart or ball there. Stacks let go past the line are your bet. On your betting turn, even one card left past the line folds your whole hand. |
| Toss cash to a man | Pick up one of your stacks or a money roll. Keep the mouse button down, aim at a man and press Shift+T. He keeps the whole amount if it hits him. It is not a bet. |
| Look at a card or trade it | Hold your cards and press F to see them. Press Tab and release the button to free your other hand. Press and hold a card to look at it. Release without dragging to slip it back. At the draw, drag up to three cards past the line, one at a time. Move your free hand away from the cards when you're done. Tab back, then press and release on your side to put down the fan. |
| Toss cards at a man | Hold one card or your whole hand. Keep the mouse button down, aim at a man and press Shift+T. The cards come back to your place. This does not fold or trade them. |
| Reach across the table | With both hands empty, use Tab to choose the nearer hand. For Sal or his cigar, wait for him to lean in. Point first, then hold E to lean toward that spot. Press E before Shift. Tap G to try to grab Donnie's chain, Vince's toothpick or Sal's cigar. At a cheek, tap Shift+G for a fist he blocks or dodges. Tap T for a man's hair, face or shoulder, or Vince's jacket. For a quick tap on the cheek, use Shift+T instead. |
| Wheel | Lifts and lowers what the hand holds. |
| Shift and wheel | Turns what the hand holds: face down, facing you, facing the men, face up. |
| Drag on empty space | Looks around from the seat. |
| Hold E and T with the clippers or tonic | Point at the hair and lean in until the tool reaches it. Aim alone is not enough. The clippers reach with the hand on his side: the right for Donnie, the left for Vince. Sal is too far away in his chair; catch him leaning over the table to serve another order. |
| Roll the dice | Hold E and press on a die to take both. Let go of E but keep the mouse button down. Aim at open felt and press T to roll. Letting go of the button first just puts them down. |
| Take a picture | Hold E to reach if needed. Press and hold the mouse button on the camera, then let go of E. Aim at a face and tap T. Set the camera aside. Let the picture develop, then pick it up and press F to look at it. |
| Open a beer | Switch to your left hand with Tab. Hold E and press on a bottle in the open case. Bring it back and set it upright on the felt. Take the opener from the crate and point at the bottle until the cap pops. |
| Light a cigar | Press on the open box and set a cigar on the felt. Point the cutter at it and press T. Put the cutter down, take the lighter, press T and hold the flame to the cigar. Pick it up and press F to take a puff. |
| Light a fuse | For the bottle rocket or the firecrackers. Hold E, press on it with the right hand and let go of E. Switch to your left hand with Tab and release the button. Hold E, press on the lighter and let go of E. Press T to light it. Point at the fuse. The bottle rocket goes off. For the firecrackers, Tab back, release the button and press again. Point at your left hand until the string catches. |
| Crack the roll of quarters | Pick up the roll. Hold it over the padded rail on your right and press T to break it open. Over the felt it stays in one piece. |
| Take loose quarters | Click and hold for one quarter. Shift+click and hold for a handful of nearby quarters. Aim at a man and release to throw. |
| Drop a quarter or peanut into a glass | Pick up a loose quarter or a peanut. Point at the opening of an upright glass within reach and release the mouse button. No T needed. To toss a peanut into a glass beyond reach, point at the glass, hold E to lean in, aim again inside the rim and release the mouse button while still holding E. |
| Tab or Q | Switch hands without passing the item. For A to Z, use the letter your keyboard types. Shift+Tab moves focus out of the game without leaving the table. Press Tab to return. To draw, hold the fan, press Tab and release the button. Use your free hand to drag cards past the line one at a time. To buy, hold the house card, press F, then Tab and release the button. Choose a category, click an item, then click Buy. With both hands full, switch hands, release the button and press again to carry what that hand holds. |
| Space or K | Knocks on the felt with a free hand: check, or keep all five. |
| F | Turns what you hold. With a newly picked-up fan, press F once to see your cards. Press F again to show them to the men. With the boombox, press F once to see the cassette door. |
| Up arrow | Lifts what the hand holds, as the wheel does. |
| Down arrow | Lowers what the hand holds. |
| Hold T or tap G | For G and Shift+G, see Reach across the table. Hold T to tip a bottle and pour where you point. Turn a glass or bottle toward you with F, then press T to drink. For a peanut, F alone brings it to your mouth to eat. Aim a spray can or extinguisher and press T to squeeze. The extinguisher's first squeeze pulls its pin; the next sprays. T runs the clippers, camera and flare, and opens the tonic on the first press. Hold the boombox and tap T to play or stop the tape. Shift+T presses Eject with your other hand, which must be empty. The door opens. Tap T to shut it and play the tape. |
| Hold E or Shift+E | Point at what you want, then hold E to lean up to 0.45 m toward it. The lean keeps that aim. To change targets, release E, point again and hold E. For low items, drag on empty space to look down first. Let go of E to sit back with what you took. If you set something down beyond reach, your hand puts it on the felt within reach. With E held and the pointer on Vince or Donnie, a bottle in your hand is brought over his head, and T pours it on him. Sal is too far for that: throw a glass at him. To lean back, start with both hands empty and the mouse button up. Hold Shift, then hold E. Release either key to return before reaching again. |
| W | With both hands empty, press W, then H to open Help. You can also click the raised watch face instead of pressing H. If Help is already open, skip the tap. Wait for your finger to pull away, then press W to lower the watch before switching hands with Tab or Q. Lowering the watch does not close Help. |
| H | With the watch up and your right hand free, H opens or closes Help. Starting with Help closed and the watch down, press W then H with both hands empty. Pick up your five cards with the right hand and press F to see your hand's name. Once the hand settles, press W to lower the watch. You can now check with Space or K while holding the cards. |
| Hold R | Set everything down and release the mouse button. With the watch up and Help open, hold R until your finger touches Set my seat again, then keep holding for one second of game time. This recenters your view without restarting. |
| Hold L | Set everything down and release the mouse button. With the watch up and Help open, hold L until your finger touches Leave the table, then keep holding for one second of game time. Wait for the farewell and fade, then choose Sit down for another night on the same page. |
<!-- keys:end -->

### Your first hand at a desktop

1. **Ante.** Hold the mouse button on a stack, carry it past the stitched line and let go. If the lower edge of the table is out of view, drag on empty space to look down.
2. **Look.** Hold your five cards and press `F` once to see the fan. Press `Tab` or `Q`, then release the mouse button to keep the fan in one hand and use the other.
3. **Bet.** If you owe nothing, knock with `Space` to check or push a bet past the line. A bet is one $10 stack before the draw and two after.
4. **Call or raise.** Against an opening bet after the draw, carry two stacks past the line to call. If you put down just one, it stays there. Add the second. To raise instead, put four across in all, before the call settles. The game counts the stacks after 1.2 seconds at rest. Instead of dragging, use `A` to call or `B` to raise. To fold, press `X` or leave a card past the line, either face up or face down. At the draw, the same move trades that card instead.
5. **Draw.** With the free hand, drag up to three unwanted cards out of the fan, one at a time, past the line toward Sal. Move your free hand away from the fan when you're done. Knock to keep all five. Switch back to the fan, press and release over your side of the felt to put it down.
6. **Show.** Wait for your turn at showdown. Press `S`, or pick up the fan and press `F` twice to face the men. If you turned it too early, face the cards toward yourself again before showing. Holding the original pose does not count as another try.

### The watch on desktop

1. **Raise the watch.** With both hands empty and the mouse button up, press `W`. If Help is already open, skip the tap. Lowering the watch folds Help away without closing it.
2. **Open Help.** With your right hand free, press `H` or click the dial once. Wait for your finger to pull away. To see your hand's name, pick up the fan with your right hand and press `F`. Once the hand settles, press `W` to lower the watch before switching hands or checking.

To reset your view or leave, set everything down and release the mouse button. With the watch up and Help open, hold `R` to recenter without restarting, or `L` to leave the table. Keep holding for one second of game time after your finger touches the label. Let go early to cancel. After leaving, wait for the farewell and the light to fade, then choose **Sit down** to play another night.

In the local build, you can also use the mouse. With both hands empty and the right hand active, aim at the dot on the small pad to the right of **Set my seat again** or **Leave the table** on the open Help card, not the words. Press and hold the mouse button for one second of game time after your fingertip touches the pad. Release early or move the pointer off the pad to cancel.

With your right hand free, press `H` or click the raised dial again to close Help. The worn card on your side of the table lists the hands from best to worst.

### Poker shortcuts

| When | Keys and limits |
| --- | --- |
| Ante or call | `A` pays the ante or calls what you owe. Put held cash down on your side first. Let any partial payment settle; the shortcut adds only what is missing. |
| Check | `Space` or `K` knocks with a free hand when you owe nothing. |
| Bet or raise | `B` bets or raises. After two raises in a betting round, it calls instead. |
| Fold | `X` folds on your betting turn, even while you hold your cards. |
| Draw | `1` through `5` mark cards from left to right. If more than three are marked, press the extra numbers again to unmark them. Press `D` with one to three marked to replace them, or with none marked to keep all five. |
| Show | `S` shows at showdown. If everyone folds to you, showing is optional until Sal collects the cards. |
| Last hand | `Y` stakes the car keys from your hand or the table during Sal's offer. If they are away, try again when they return, before the 20-second offer ends. |

A physical move takes priority over a simultaneous shortcut. A key pressed with Ctrl, Alt or the command key, or while a button or field of the page has focus, belongs to the page rather than the game.

Switching browser tabs does not leave the table. It interrupts a pickup or watch hold. On return, check your hands. If you still hold something, press and hold again to move it. Release slowly on your side of the felt to set it down. Start an interrupted watch hold again.

### In a headset

- **Shared viewer:** In the [December 21, 2026 signed-out desktop visit](https://github.com/BrandonChurch93/VR-Poker/blob/ece125c695cdc192602645909ab0de0f0b6452e0/tests/B16206/guest.md), the outer viewer blocked headset tracking. Widening the pane can reveal desktop controls but cannot grant permission.
- **Quest Browser:** Open the game as a top-level page only on an existing, trusted private HTTPS site that the headset can reach and that allows `xr-spatial-tracking`. Your PC’s loopback address won’t work. If that site is unavailable, tracking is blocked or a certificate warning appears, stop. Don’t bypass the restriction or warning.

Physical Quest 3 play remains unverified. Sit where you want to play, face forward and press **Sit down**. If immersive mode starts, the game places the table using your head position and the direction you face. You can use tracked hands or controllers when available.

For Help, turn the back of your left wrist toward your eyes and bring it within 60 cm. Tap the dial once with your right index finger, then lift straight off it. Wait for Help to unfold fully.

To recenter, face forward. Keep your finger clear of the card until it is over the dot to the right of **Set my seat again**. Touch the dot, not the words, and hold for one uninterrupted second. Lift early to cancel. To leave, use the same gesture on the dot beside **Leave the table**. Crossing the dial again can close Help.

To shop with controllers, use the trigger (pinch) or grip (fist) to hold the house card in either hand. Keep your other hand open. Tap a category, an item tile and then **Buy** with your index finger. Lift your finger clear between taps.

To use the lighter, camera or hairspray, **hold the grip button and leave the trigger up**. Once the item settles in your hand, keep holding the grip and pull the trigger to light the flame, take the picture or spray. Pulling the trigger to pick something up does not also use it. With tracked hands, hold with your last three fingers and pinch your thumb and index finger to use the item.

- **Tracking blocked by the page:** When the browser reports this restriction, **Sit down** starts mouse and keyboard play without requesting an immersive session. If an embedded game offers **Open as its own page**, the new page must also allow tracking. A private preview may offer no link.
- **Session refused:** If the game says the headset session did not start, you are already seated on the page. Play there with a mouse and keyboard. A refusal does not open a new tab.

## Build

The build uses Chrome or Chromium to capture the opening picture. If the tools cannot find the browser, set `VRPOKER_BROWSER` to its executable path.

```bash
npm run build     # the whole static site into dist/, relative paths, no server code
npm run hostcheck # a clean build against budgets.site, the headset permission, the sound that ships
```

For standalone static hosting, build locally and upload only the contents of `dist/`, not the repository or the verification copies. The prebuilt game needs neither Git nor Node on the host. That version can remember past nights on this device when the browser allows it.

For the embedded preview, run `npm run build:embedded`, then `npm run hostcheck -- --skip-build --strict --dist out/work/embedded/site`. Upload only `out/work/embedded/site/`. This build omits the test emulator and browser storage, not native WebXR. Sit down again on the same page to start the next night. Reloading the preview starts a first night. A frame that denies headset tracking cannot start an immersive session.

For the smaller shared player use `npm run build:play`, then `npm run hostcheck -- --skip-build --strict --dist out/work/play/site`. Only upload that site's contents. It uses the default live (rough) models, textures and face viewer, keeps both sound formats, and requests the modules without waiting for a service worker. Capture is a mode, not a graphics tier. In this build, requests for `preview` or `film` fall back to `rough`, even in capture mode. Use the ordinary full build for filming, the emulator, and tests of the browser's persistent memory or cache.

## Check

```bash
npm run typecheck
npm run hands                         # check every core grip at each tick; use -- --out FILE.json for a record
npm test                              # every test of the repo; hours on a machine that draws in software
npm run parts                         # the register of parts: what is built and what is a stand-in
npm run gate -- --phase 7             # the gate of a phase, 0 to 8: one line a check
npm run gate -- --phase 7 --no-tests  # the same without the whole test run, which then prints NOT MEASURED
```

A gate line is PASS, FAIL or NOT MEASURED. NOT MEASURED counts as not passed: nothing a tool did not measure is printed as passed.

## Capture

The rendering tools open a local copy of the recording build in `capture`. A take stores the inputs and the game state. Replay it at the same frame, format, camera and tier to reproduce a picture.

To record a look, pass the player's head poses to `vrPoker.makeTake({ preset: "night.later", script: rows, autoplay: false })`. Calling `vrPoker.hands(rows)` changes the running game, not the next take. The free camera changes only the shot. [FILMING.md](FILMING.md#recording-a-look) shows how to replay the look.

For the whole-hand preview, record the rankings and watch opening with `--call-through --ranks`. The player flicks the lighter, eats a peanut, buys and uses the extinguisher, then pays the ante, checks, draws, calls and shows. Without those switches the poker moves use autoplay and the purchase comes after showdown. Keep the take and its record on the same clean revision as the clip.

The preview commands below stop at a check of the working copy. For review, [keep the checked movie and both records](FILMING.md#keeping-the-whole-hand-preview) under `out/` with the next unused preview number. The gate looks for a tracked movie, not a file in `out/work/` or `deliver/`.

```bash
npm run take  -- --preset hand.whole --seed 1987
npm run still -- --preset night.first --view room.v1 --tier film --format 1920x1080 --frame 0
npm run seq   -- --preset hand.whole --every 6 --tier preview --sheet
npm run clip  -- --preset hand.whole --seconds 8 --tier preview --format preview
npm run mix   -- --take out/work/takes/hand.whole.s1987.take.json
export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.abbrev GIT_CONFIG_VALUE_0=12
T=out/work/takes/preview01.wholehand.take.json
node tools/phase7take.mjs --call-through --ranks --seed 1987 --out "$T" &&
  npm run clip -- --take "$T" --view eyes --tier preview --format preview --captions --shipped --attached --name preview01.wholehand &&
  node tools/previewcheck.mjs --file out/work/clips/preview01.wholehand.mp4 --take-record "$T.record.json"
npm run compare -- --frame FRAME.png --key V1
npm run determinism -- --preset hand.whole
npm run signedout                     # opens the live address with no account, as a visitor would
node tools/visitor.mjs --seed 1987    # a visit of a build of this commit: Sit down, one hand by mouse hands, the help, leaving
node tools/visitor.mjs --seed 1987 --hand 1 --moves swap   # the same visit with other moves of kit/02 (two-at-ante, early, short, raise, swap, fold): what the game said to each, and the lines that taught it
node tools/refusal.mjs                # a browser that refuses the headset session (a stand-in navigator.xr): the seated page's one sentence, no link, the night by mouse hands; a real headset's refusal is NOT MEASURED
node tools/framed.mjs                 # seven local frame and headset-permission cases; does not test the shared viewer or a physical headset
node tools/returning.mjs              # the second visit: what the page keeps in the browser's storage and how Sal greets by it, seven states of the storage
node tools/lib/keys-table.mjs --check # the mouse hands' table above against src/hands/mouse-keys.json; --write makes it again
node tools/controls.mjs               # the player's other doings by real pointer and keys (glass, bottle, dice, lighter, watch, a look away): what the hand took, what the table and the game heard
node tools/nightsheet.mjs --seed 1987 # sheets of frames from one whole scripted night, a frame a minute of the game's time
node tools/fit.mjs --from CLIP.mp4    # a copy of a clip under repo.maxFileMb (50 MB): the picture encoded again, every frame and the sound kept
node tools/keyimages.mjs             # one comparison image for each of the 14 keys at the kit's judged view, film tier; --keep-in out/gates/compare keeps them where the gates read; MADE or NOT MADE, never PASS
node tools/unitstills.mjs            # one still of every unit at its fixed test view, beside its approved picture; MADE or NOT MADE, never PASS
node tools/reading.mjs               # the reading test's frames from the seat at the rough tier, 25 pixels to a degree, and their key; --answers FILE.json reads a reviewer's answers back
npx tsx tools/lib/caption-night.ts --seeds 1987,1988,1989   # every caption of a whole night against the view, the men's faces and the player's cards
npx tsx tools/lib/gate-night.ts --seeds 1987,1988,1989      # the whole night by the scripted player: its end, the cards, the lines (the sound's list read, as on the page)
node tools/lib/qa-rows.mjs --gate GATE8.txt --nightsheet FILE --captions FILE,FILE --reading DIR --emulator FILE,FILE --page FILE,FILE,FILE   # the 22 rows of kit/09 "The product" from a printed Phase 8 gate, their tests and those records
npm run emulator:hands                # one hand played in the headset emulator (an emulator, not a headset)
node tools/emulator/hands-play.mjs --input controller   # the same hands again with emulated controllers
node tools/emulator/seat.mjs --no-hand # the game's own page in the emulator: "Sit down" starts a session, the felt under the eyes; without --no-hand it plays a hand there (hours on a machine with no graphics card)
node tools/pagestills.mjs             # a phone-width window and a browser without WebGL: the picture of the room, one sentence, nothing playable
node tools/keyboardpass.mjs           # the page by keyboard only: every control reached, named, with a focus ring, and worked
node tools/reviewmenu.mjs             # every review parameter with its example below, read back from the page; bad values and their console notes
```

Every flag, the camera interface and every event the game can be told to play: `FILMING.md`.

## The review parameters

Use the full standalone build for these examples. Add parameters to the game's own address after `?`, joined by `&`, not to the shared preview's wrapper. They are never shown on the page. A value the game does not have is repaired to the nearest it has, with a note in the console (`src/core/address.ts`).

| Parameter | What it does | One example |
| --- | --- | --- |
| `tier` | The quality tier: `rough`, `preview` or `film` | `?tier=film` |
| `seed` | The seed of the night, 0 to 4294967295. Omit it for a fresh seed each night in live play. | `?seed=1987` |
| `preset` | Where the night stands at the start: `night.first`, `hand.whole`, `review.hand`, `keys.hand`, `shop.flare`, `gag.use.darts.bull` and the rest (`FILMING.md`, section 3) | `?preset=hand.whole` |
| `cards` | Your first five cards in each hand. A tie for the keys gets a fresh deal without these preset cards. | `?cards=As,Kd,10h,9c,2s` |
| `line` | One row of `script/lines.json`, said at the start | `?line=A1.01` |
| `gag` | One gag of the buy menu, played from the start (`src/shop/gags.ts`) | `?gag=buy.flare` |
| `captions` | `0` hides the captions, `1` shows them (`captions.captureSwitch`) | `?captions=0` |
| `stats` | `1` shows what a frame costs under the picture | `?stats=1` |
| `view` | A diagnostic view: `none`, `standins`, `normals`, `linear` | `?view=standins` |

The page opens in `live` mode. Use `?mode=autopilot` to watch a scripted player or `?mode=capture&preset=hand.whole` to step through a poker hand. Without a preset, capture opens a test scene. Set a fixed view with `?camera=room.v1` and the picture size with `?w=1920&h=1080`.

For a frame-time report, open `?mode=probe`, choose **Sit down** and keep the tab in front. When it finishes, choose **Copy the text**. For the face viewer, try `?mode=face&man=Sal&line=D1.79&stepped=1`. Change `stepped` to `0` for smooth motion.

For headset tests, `?xr=emulator` loads the emulator in the default standalone build. Building with `VITE_XR_EMULATOR=off` leaves it out. The embedded and smaller player builds always leave it out.

## Credits

- Music: the radio plays four finished recordings and Donnie's tape a fifth, all by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0. The five lines are in `CREDITS.md` and on the game's Credits page.
- Voices: Sal, Vince and Donnie are fictional. Their recorded lines use ElevenLabs v4. The shipped sounds are listed in `public/audio/manifest.json`; `audio/LEDGER.csv` counts calls, including unsuccessful takes. [Missing recordings](src/sound/UNBUILT.md) cover 22 wordless reactions and the cassette-loading effect, not the music on the tape.
- Asset records: `ASSETS.md`. For the three men, the game uses the head and body files in `public/assets/men/`. The [Tripo technical record](https://github.com/BrandonChurch93/VR-Poker/blob/4e3f70bef42423a8c6f0386d831ed5b135acb978/deliver/looks/B15048/technical-record.md) documents the heads and how they work, not licence terms.
- Built on three.js and Meta's Immersive Web SDK (`@iwsdk/core`); the headset emulator of the tests is Meta's Immersive Web Emulation Runtime (`iwer`). Versions: `package.json`.

## What is MEASURED and what is UNKNOWN

### Shared desktop game, December 21, 2026

The [in-place update](https://github.com/BrandonChurch93/VR-Poker/blob/7deffd64fb9a53d9d39f7267589d16b012a40876/tests/B16429/receipt.md) used `cece056a`. In a [guest visit without a login prompt](https://github.com/BrandonChurch93/VR-Poker/blob/f794a059b29c454b93d66b40c1c81a07824c120a/tests/B16425/guest.md), the entry script’s name and decoded size matched that build, but the browser did not provide a hash. This visit does not verify later local revisions.

The panel showed **You: ante** at 07:29:13 MT. After one `A` press the pot went from $30 to $40, the guest’s balance from $200 to $190, and the turn passed to **Sal: shuffle**. Cards appeared on the felt before the observation ended. It did not cover a completed hand or payout.

The browser reported successful audio downloads. Neither downloads nor captions establish that anyone heard a line or that the sound matched the action. The viewer and game frame both denied `xr-spatial-tracking`; the immersive VR support check returned `SecurityError`.

### Earlier desktop preview, December 21, 2026

The [package report](https://github.com/BrandonChurch93/VR-Poker/blob/a5d33ce1e80d8256fa9ef6076af13c1aceadcd11/tests/B15925/RESULT.md) records a successful type check and player build from [`b95e17eb`](https://github.com/BrandonChurch93/VR-Poker/commit/b95e17eb6c27c5aad5ef266e36aea3328a3a64bd): 128 files totaling 143,885,373 bytes. The [transfer receipt](https://github.com/BrandonChurch93/VR-Poker/blob/fcc35d3ea3d8a1c49cc0d5a8491ef719d2feb94d/tests/B15938-staging/receipt.md) confirms an in-place update at the same address. The local archive and extracted inventory matched before and after the upload; that comparison did not verify every file served to visitors.

In the [signed-out desktop visit](https://github.com/BrandonChurch93/VR-Poker/blob/e062bbda674d17d1aa32dcb95cf20ead992c7ffa/tests/B15930/guest.md), the browser reported `index-SWD_l_Tv.js` (1,036,836 decoded bytes), matching the package name and size. The guest chose **Sit down**, pressed `W` to raise the watch and pressed `H` once. Help was visible during the greeting. The screenshots show what was visible at each observation, not how long the controls took to respond.

The guest did not see a live ante prompt, press `A`, play a hand or try to leave via the watch. The browser indicated audio activity, but that does not establish which voice played or whether it was intelligible.

### Earlier AO shared desktop upload, December 20, 2026

The [10:01:58 PM MT upload receipt](https://github.com/BrandonChurch93/VR-Poker/blob/87eaa10fd546c1a67ac2a606f2d923b384b85474/deliver/looks/B15579/receipt.md) records an update at the same address from [bf79570a144b75794b56ea67696b80897fc82e8c](https://github.com/BrandonChurch93/VR-Poker/commit/bf79570a144b75794b56ea67696b80897fc82e8c). All 128 returned paths matched the [local inventory](https://github.com/BrandonChurch93/VR-Poker/blob/c000f8750ecf86aac69f8e0db38dd7594ed898c9/deliver/looks/B15567/site.tsv) (143,861,159 bytes, local site hash `eaa1fc88febc9904b1e220b52f4fff43286747ac28d868a5b250ea1a4a2a9590`).

In a [signed-out desktop visit](https://github.com/BrandonChurch93/VR-Poker/blob/42f1e23ef772c141288842590591e57c1ae8699f/tests/B15589/guest.md), the guest opened the guide, sat down, raised the watch with `W` and opened Help with `H`. The welcome was still playing when Help appeared. One backquote press showed no visible numbers. The visit did not confirm a starting balance, a live ante prompt, a completed hand or leaving. The frame blocked `xr-spatial-tracking`; this was not a headset test.

The guest saw `index-DMeNPjNo.js` (1,014,645 bytes) and `watch-seat-B_2UKQEN.js` (10,492 bytes). Those names and sizes match AO, but the hosted files were not hashed. The local SHA-256 values were `3813f68b25f1c84086c2f34c6aade5f3bdc5fc5510a119efb402a3ea3afe1821` and `2ee0b3b6130fb0d07520473d836d56f48554a69d352a49fb7bb53ee484f8419e`, respectively.

### Earlier AD upload, December 20, 2026

The [in-place upload receipt](https://github.com/BrandonChurch93/VR-Poker/blob/f9182fba8b3ff9a781d6cc9c0fa68be3fa554f8b/deliver/looks/B15457/receipt.md) records the same app and address, with a catalog time of 9:07:17 PM MT. All 128 returned filenames matched the [AD build](https://github.com/BrandonChurch93/VR-Poker/blob/377a98e4a5babbe79926878787c145ed61dd367e/deliver/looks/B15422/play.md) (`819c604`, 143,856,419 bytes locally), including `assets/index-BfZUcXty.js`.

A [private desktop visit](https://github.com/BrandonChurch93/VR-Poker/blob/7a6a73fc100466462abca287e66dead14d5c82a4/deliver/looks/B15428/README.md) reached payout and the next ante. Neither that visit nor the upload verifies signed-out access to AD, the hosted file contents, a hosted hand or headset play.

### Earlier shared desktop build X

MEASURED Dec 20, 2026, Mountain Time. The [X build receipt](https://github.com/BrandonChurch93/VR-Poker/blob/a74f3fa52aadb027288d309bc27257f4f9c88c2d/deliver/looks/B15323/README.md) identifies source [39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb](https://github.com/BrandonChurch93/VR-Poker/commit/39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb), built with `npm run build:play`. TypeScript and all 14 strict local hosting checks passed. The clean player contained 127 files, 143,851,401 bytes, both audio formats and the live graphics tier. Its [site hash](https://github.com/BrandonChurch93/VR-Poker/blob/a74f3fa52aadb027288d309bc27257f4f9c88c2d/deliver/looks/B15323/siteHash.json) was `ad153a10ff267a26ba8763d9c042d303bc8160cabff484cb71ab7f5fcf96a266`.

The [in-place update and browser receipt](https://github.com/BrandonChurch93/VR-Poker/blob/a74f3fa52aadb027288d309bc27257f4f9c88c2d/deliver/looks/B15323/release.md) records 127 files uploaded to the existing app by 8:26 PM. The explicitly signed-out browser stayed on the verification screen and received no player files. A second desktop browser opened **How to play**, closed it and reached [the table](https://github.com/BrandonChurch93/VR-Poker/blob/a74f3fa52aadb027288d309bc27257f4f9c88c2d/deliver/looks/B15323/live.jpg) without a sign-in prompt. Its prior sign-in state is UNKNOWN. All 102 game resource entries returned HTTP 200, including two re-reads: the SHA-256 digests of `assets/index-DOhp9tGU.js` and `packs/manifest.json` matched the local package.

That visit did not verify all 127 hosted files, a complete hand or a headset session. The [local mouse visit](https://github.com/BrandonChurch93/VR-Poker/blob/a74f3fa52aadb027288d309bc27257f4f9c88c2d/deliver/looks/B15323/guest.md) moved a stack into the pot during the opening dialogue. A stack in the pot alone does not prove that the game accepted an ante.

A later [Incognito visit to X](https://github.com/BrandonChurch93/VR-Poker/blob/030ba3a77e0d31df6d7f63959620dd4e413670c4/deliver/looks/B15369/guest.md) opened **How to play** and reached the table signed out. [Watch Help opened during the introduction](https://github.com/BrandonChurch93/VR-Poker/blob/030ba3a77e0d31df6d7f63959620dd4e413670c4/deliver/looks/B15369/play.md). That visit ended before the player's ante.

### Earlier builds, not the current release

MEASURED Dec 20, 2026: the [F upload receipt](https://github.com/BrandonChurch93/VR-Poker/blob/3ba0083e432fbe2545d37aa8c94b37d8df8d1207/deliver/looks/B15112/receipt.md) records an `uploaded` response at 6:35:58 PM MT for the existing desktop address. One signed-out visit stopped at a verification page. Another reached the seated greeting. The full hand in that report was played locally. Whether every hosted file matched the local package is UNKNOWN.

MEASURED Dec 16 on the gameplay branch. Build L (`f610d3857`) passed 14 hosting checks on its own page: 127 files, 146.37 MB total, 6.98 MB to the first view. At `77c7e3e69` the seated browser checks and both room shader checks passed; 23 of 1,838 registered parts remained stand-ins, all sound. They are the cassette loading sound and 22 wordless reactions, not missing poker commands. The physical headset experience is UNKNOWN.

The notes that follow describe individual runs on earlier commits, including failures. They are not a list of defects in the current build.

MEASURED on the gameplay branch at `dce74c8b3`, Dec 16: the core grip check passed all 17 grips across 3,887 simulated ticks. This includes the five-card fan, individual cards, lamp chain, house card and cigar cutter. The older grip failures below describe earlier commits. This check uses scripted hands, not headset hardware, and does not test the three opponents' arms.

MEASURED on the lead's gameplay branch at 0fb961bf5 and on a throwaway merge d9c954f5a (the lead's 701f148df with the hands' 74209adaf; never pushed), builds served from this machine (not the live address), a headless Chrome at 1280 x 720 drawing in software, real mouse and key events, the night of Dec 15 to 16, 2026. Records: `tools/lib/gate-runs/0fb961bf5/`, `tools/lib/gate-runs/d9c954f5a/`, `tools/lib/gate-runs/581f0651c/`.

- `node tools/framed.mjs` on 0fb961bf5 with this commit's page: exit 0, 7 of 7 cases. Its own page and a frame with `allow="xr-spatial-tracking"`: no link. A frame as the live address's (no `allow`) on an open host: the link; a press opened a new tab, a top page with the feature allowed, at the address with nothing after the path; after Sit down the link and its words were gone. In a frame that may open no tab: the page said so and showed the address. A headset browser's name: the headset sentence. A stand-in for the private preview's host (https, a certificate made for the test): no link, no address, the one sentence for a headset browser's name only. The cases with a headset browser's name change the name alone: no headset was there.
- `node tools/visitor.mjs --seed 1987 --hand 2 --moves swap` on 0fb961bf5: exit 0 in 23 min 30 s, 0 page errors. Hand 1: ante, check, two cards given up, the fan laid again, call, show. Hand 2: ante, call, keep five, call, show (Donnie's). Hand 3 begun, the help by W and H, leaving by L held; 800 dollars before and after. Keys: Space, F, Tab, W, H, L; none of the keys beside the hands. The tool's last line is MOVES, not the pass of the whole hand.
- `node tools/visitor.mjs --seed 1987 --hand 2` on d9c954f5a: exit 0 in about 21 min, 0 page errors: two whole hands by mouse hands, hand 3 begun, help, leaving; 800 dollars before and after.
- `node tools/controls.mjs --only watch` on d9c954f5a: exit 0. H opens the help and an H one second later closes it (it did not on 0b23c81f2, below).
- `node tools/emulator/seat.mjs --no-hand --inputs hand,controller` on d9c954f5a: exit 0, 4 of 4 lines; the felt 0.46 m under the eyes with emulated hands and with emulated controllers. `node tools/emulator/hands-play.mjs --input controller --seeds 2`: exit 0, 1 of 1 hand played to its end (one seed of six). An emulator is not a headset.
- `node tools/hostcheck.mjs --strict --live` on 581f0651c: exit 0, 14 of 14 lines: 3,915 files, 283.59 MB of 400; the largest file 9.99 MB of 10; the first load 4 files, 5.27 MB of 25. Its line on the live address is UNKNOWN (the host's bot check answered the headless browser with HTTP 403).
- The live address, read by hand at 12:02 AM and 12:08 AM Mountain Time, Dec 16 (nothing written to it): the game is in a frame with no `allow` attribute, so a headset is not let in there; the frame's host answers its own address, opened as a top page with no session, with HTTP 401. What it serves on another day is UNKNOWN.

MEASURED on throwaway merges of the stage with the hands' and the lead's gameplay branches (never pushed; the builds were served from this machine, not the live address), a headless Chrome at 1280 x 720 drawing in software, real mouse and key events, Dec 15, 2026. Records: `tools/lib/gate-runs/0b23c81f2/` and `tools/lib/gate-runs/5a696d0aa/`.

- `node tools/visitor.mjs --seed 1987 --hand 1 --moves swap` on 0b23c81f2: exit 0 in 13 min 30 s, 0 page errors. From the first view: "Sit down" by a real click, ante by one stack, check by Space, two cards given up (the game: cards_swapped 2), the fan laid again 20 ticks after the button's up, call by two stacks, show, the showdown won, hand 2 begun, the help by W and H, leaving by L held. Keys: Space, F, Tab, W, H, L; none of the keys beside the hands. Every button down was on the picture (`canvas#view`), read before it was pressed.
- `node tools/controls.mjs --only watch` on 0b23c81f2: exit 0. H opens the help; an H one second later does not close it, an H five seconds after that does (the press is taken only by a hand at rest).
- `node tools/controls.mjs --only lean-bottle,watch` on 5a696d0aa: exit 0. A press on the whiskey bottle from the seat took nothing; with E held the player leaned 0.23 m and the press took it; F brought it 0.23 m from the head, T held tipped it (the table said spill), the game heard `thing_done drink.bottle`.
- `node tools/refusal.mjs` on 5a696d0aa: exit 0. A stand-in `navigator.xr` refused `immersive-vr` with NotAllowedError: the visitor is seated, the page says "The headset session did not start; the game plays on the page.", shows no link and no button, and a real press took his glass. A real headset's refusal is NOT MEASURED.
- `node tools/returning.mjs` on 5a696d0aa: exit 1. The seven states of the storage each read as kit/11 section 5 says (first night E1.m01, a second night E3.m01, after going bust B12.m06; a broken, another version's or a refused storage: a first night), 0 page errors. The written half (a night played to its end, then the page opened again) is NOT MEASURED: the tool's own wait ran out.
- `node tools/visitor.mjs --seed 1987 --hand 2 --moves two-at-ante,early,short,raise,swap,fold` on 5a696d0aa: exit 1 by the tool's own fault (it pressed under the picture; mended since). Before that, four moves as kit/02 says: two stacks at the ante count as one, a knock out of turn is refused, one stack is a bet, two cards are swapped. `short` and `fold` were NOT RUN.

MEASURED on the joined top 08d54891 (this branch's merge of it, 73a18e351, and the commits on it up to ee91b2026, which change what the page reports and no rule of the game), in a headless browser that draws in software, on Dec 15, 2026. Records: `tools/lib/gate-runs/08d54891/`.

- `npx tsc --noEmit`: exit 0. `node tools/hostcheck.mjs --strict`: exit 0, 14 of 14 lines pass. The site is 3,915 files, 283.06 MB (the budget is 400 MB); the first load is 4 files, 4.91 MB (the budget is 25 MB).
- `node tools/visitor.mjs --seed 1987`: exit 0. "Sit down" by a real click, one whole hand by mouse hands (ante, check, keep all five, call, show), the help on the watch, leaving; the money held; 0 page errors.
- `npx tsx tools/lib/gate-night.ts --seeds 1987,1988,1989`, in `capture` and in `autopilot`: exit 1 in both. All three nights end by leaving (23, 16 and 17 hands), 52 cards on every tick, the longest quiet 779 ticks. The one fault: the once-a-night line D2.r04 is said twice in each night. STATED by the lead: mended on his branch after this run.
- `npx tsx tools/lib/caption-night.ts --seeds 1987,1988,1989`: exit 1. Seeds 1987 and 1988 pass; in 1989 a caption lies over the player's cards for 59 ticks from tick 7,325. STATED by the lead: mended on his branch after this run.
- `node tools/controls.mjs`: exit 0, 0 page errors, a build of ee91b2026, seed 1987, 11 doings by real pointer and keys while the game waits on the ante: `tools/lib/gate-runs/ee91b2026/controls/`. The hand took the player's glass (it rose 0.379 m), turned it over (the table said spill, 62 ticks) and took the ranking card; a press on the peanut bowl, the bottle, a die, the lighter, Vince's glass and Sal's roll took nothing (the mouse hand is not sent past the arm's length: `src/hands/sources/mouse.ts`); W and H opened the help, the second H did not close it; a drag turned the head. After none of the 11 did the game hear anything of the player: the only happenings were the men's lines and nudges.
- `node tools/lib/men-read.mjs`: exit 0. The page names all three men, each drawn from his built files; with one man's file refused in the browser (`--block vince-body`, `--block donnie-head`: exit 0 each) it says that man fell back to the stand-in and why.
- At that commit, `vrPoker.info().standInStatus` reported 357 of 1,838 rows as stand-ins (Sal 88, Vince 88, Donnie 74, the hands 6, the sound 101).
- `npx vitest run --project unit tests/shop.by-hands.test.ts`: exit 0, 88 passed and 4 expected failures (a hand on Sal's cigar, Vince's toothpick, Donnie's chain and Vince's jacket are not heard).
- Everything else below was last run on 68f01c26 and not again on 08d54891.

MEASURED on the joined top 68f01c26 with this branch's tools (commits 53c67ccb9 to 0efb9faa6, which hold the same game files as 68f01c26; a clean tree), in a headless browser that draws in software, on a 4-processor machine with no graphics card. Nothing below was run at the live address:

- `npx tsc --noEmit`: exit 0. `npm run build`: exit 0.
- `node tools/hostcheck.mjs --strict`: exit 0, 14 of 14 lines pass. The site is 3,915 files, 283.01 MB (the budget is 400 MB); the largest file is 9.99 MB (the limit is 10 MB); the first load is 4 files, 4.86 MB, and the "Sit down" button is in the page 0.6 s after the load began, served from this machine itself.
- `npm run parts`: exit 1. 1,476 of 1,838 parts pass; 362 are neither built nor fallback; 26 stand-in flags are left in `src`. In the `standins` view from the seat 376,311 of 921,600 pixels are flagged (40.83 in a hundred), and the page names 1 stand-in in a night drawn from the seat (`table.thing.banded-stack`).
- `npx tsx tools/lib/gate-night.ts --seeds 1987,1988,1989`, the whole scripted night as the gate runs it, in `capture` and in `autopilot`: FAIL in both. Seeds 1987 and 1988 end after 23 and 16 hands (122,309 and 93,660 ticks), with 52 cards on every tick and no stuck turn, but the cue D2.r04, a line the script lets sound once a night, sounds again in both (1 of 654 lines against the script in the first night, 3 of 500 in the second); the gate's line is cut short before what it says of seed 1989 (`tools/lib/gate-runs/68f01c26/phase8.txt`). Where it comes from: `src/scenes/sal/puppet/system.ts:40` (STATED by reading the code; not mended here).
- `npm run -s determinism -- --preset hand.whole`, as gate 8 runs it: 6 of 6 checks the same every time. The take of one whole hand (6,840 ticks) is the same file on two fresh loads.
- `npm run emulator:hands`, as gate 8 runs it: exit 0. 6 of 6 hands were played to their end by emulated tracked hands in the headset emulator. An emulator is not a headset.
- `node tools/emulator/hands-play.mjs --input controller`: exit 0. The same 6 hands played to their end again with emulated controllers, read by the page's own controller reader; each ends on the tick it ends on with tracked hands, but seed 8 (4,403 against 4,404): `tools/emulator/records/emulator_controllers.json`. An emulator is not a headset.
- `node tools/emulator/seat.mjs --no-hand`: exit 0, 4 lines pass. On the game's own page in the emulator a real click on "Sit down" starts an immersive session, and the felt is 0.46000 m below the emulated eyes (`seat.eyeAboveTableM` is 0.46), with tracked hands and with controllers: `tools/lib/gate-runs/68f01c26/emulator-seat/`. A whole hand played in that seat is NOT MEASURED: it is 4,400 to 8,100 ticks, and under 1,500 ticks ran in 43 minutes here. An emulator is not a headset.
- `node tools/visitor.mjs --seed 1987`, as the gates of Phases 7 and 8 run it: exit 0. "Sit down" by a real click, one whole hand by mouse hands (ante, check, keep all five, call, show; ticks 8 to 9,847; 800 dollars before and after), the help opened on the watch, the table left; no move key, no page error.
- `node tools/pagestills.mjs`: exit 0, 10 lines pass. In a window 390 pixels wide, and in a browser started without WebGL, the page shows the picture of the room and one sentence, no button, link or field, and no error: `tools/lib/gate-runs/68f01c26/pagestills/`.
- `node tools/keyboardpass.mjs`: exit 0, 6 lines pass. With no mouse, Tab reaches the 3 controls of the first view and 3 inside the two cards; each has an accessible name and a solid 3-pixel outline when the keyboard is on it; Enter on "Sit down" seats the player, H opens the help and L held leaves the table; no page surface is pure black or pure white; none of the 169 texts of `src/copy.ts` holds an em dash or an exclamation point: `tools/lib/gate-runs/68f01c26/keyboardpass/`.
- `node tools/reviewmenu.mjs`: exit 0, 14 lines pass. Each of the nine examples below was opened on the built site and read back from the page; five bad values were each repaired with a note in the console: `tools/lib/gate-runs/68f01c26/reviewmenu/`.
- `node tools/keyimages.mjs --keep-in out/gates/compare`: exit 1. 4 of the 14 keys have a comparison image, made at the film tier at the picture's own size (V1, V2, V3 and T, 250 s to 403 s each beside another run): `out/gates/compare/`. The other ten are NOT MADE: the page names no view `sal.sheet`, `vince.sheet`, `donnie.sheet`, `sal.faces`, `vince.faces`, `donnie.faces`, `men.lineup`, `hands.h3`, `hands.h4` or `hands.seat`. MADE is not a score: nobody has judged how near each is to its picture.
- The every-tick hand check of the 17 core grips, as gate 8 runs it: 8 PASS, 5 FAIL, 4 NOT MEASURED. The five that fail are held in a generic grip, not in their own (single card, car keys, ranking card, house card, cigar).
- `npm run gate -- --phase N`, each once (7 and 8 with `--no-tests`): every one exit 1. Phase 3: 14 of 21 lines not passed (8 FAIL, 6 NOT MEASURED). Phase 4: 24 of 42 (12 FAIL, 12 NOT MEASURED). Phase 5: 6 of 26 (5 FAIL, 1 NOT MEASURED). Phase 6: 5 of 14 (4 FAIL, 1 NOT MEASURED). Phase 7: 25 of 43 (18 FAIL, 7 NOT MEASURED). Phase 8: "Phase 8 gate: FAIL, 39 of 59 lines not passed: 30 FAIL, 9 NOT MEASURED." The whole outputs and the five worst lines of each: `tools/lib/gate-runs/68f01c26/`.
- `node tools/modepass.mjs`: exit 0, 9 lines pass. `?mode=probe`, after a real click on "Sit down", ends in 14 lines of plain text in a read-only field that selects whole, and the page's own "Copy the text" puts the same text on the clipboard (1,647.7 s to its end here, beside another run: this machine draws a frame in about 6 s). `?mode=face` plays every row its list holds for each man, stepped and smooth: 294 of Sal, 174 of Vince, 189 of Donnie, the same count as the index of the faces; a real press on "Play with sound" runs a row of each man to its end; the "Stepped" box switches the way. What a face looks like, and whether a sound is heard, is not measured: `tools/lib/gate-runs/68f01c26/modepass/`.
- `node tools/slownet.mjs`: exit 1, 2 lines pass and 1 is NOT MEASURED. With the browser's network slowed to 1,600 kbit/s down, 750 up and 150 ms of delay (the largest file, 7.6 MB, came at 1,418 kbit/s), "Sit down" could be pressed 359.5 s after the page was asked for. In 18,000 ticks after the press 26 lines started, 24 of them while files were still arriving; none is marked not loaded by the page, and each one's voice file and face file had wholly arrived before the tick it started. Whether a man is seen frozen while something loads is an eye's (each man's state changed 43 to 57 times while files arrived; two stills are kept): `tools/lib/gate-runs/68f01c26/slownet/`.
- `node tools/comfort.mjs`: exit 1, 8 lines pass and 1 is NOT MEASURED (a real headset). 290 frames from the eyes at 640x360, one a tick, about five changes of the light. The frame's mean brightness went from 5% to 95% of its change in 33 frame steps as the lamp went out, 17 as it came on, 15 as the flare was struck, 47 as it burned out, 22 as the fireball came and 9 as it went ("a few frames" is read as 3: the kit gives no number); the largest single step was 28% of a change. The head the game holds stayed put on 2,775 of 2,775 ticks, and each frame lay unmoved over the one before, to one pixel (0.22 degrees): `tools/lib/gate-runs/68f01c26/comfort/`.
- `npx tsx tools/lib/caption-night.ts --seeds 1987,1988,1989`, in `capture` and in `autopilot`: exit 1 in both. On every tick of three whole nights each caption is inside the view and off each man's face, and every line said (654, 500 and 551) had a drawn caption; but on the third night a caption lay over three cards the player had thrown away for 59 ticks (from tick 7,325, line E2.04): the game still counts them as his cards. With `--off` (the capture switch): exit 0, no caption in the world: `tools/lib/gate-runs/68f01c26/captions/`.
- `node tools/nightsheet.mjs --seed 1987`: exit 0. 34 frames of one whole night (ticks 0 to 122,400, 23 hands) on three sheets, with the help open on the raised watch in one and the house card open in one; 0 page errors. What the sheets show is read by eye, and nobody has scored them: `tools/lib/gate-runs/68f01c26/nightsheet/`.
- `node tools/reading.mjs`: exit 0 in 75 s. 4 frames from the seat at 1440x1080 through a lens of 41.31 degrees, which is `captions.readingPixelsPerDegree` (25) pixels to a degree in the picture's middle: the help card on the watch, the name of the hand under the player's cards, one caption, the house card in the left hand. Nobody fresh has read them, so the reading test is NOT MEASURED: `tools/lib/gate-runs/68f01c26/reading/` (the key lies there too: a reviewer is given the four pictures only).
- `node tools/lib/qa-rows.mjs`, the 22 rows of `kit/09-QA-GAUNTLET.md` from gate 8 and the records above: exit 1, 0 PASS, 2 FAIL, 20 NOT MEASURED of 22. The FAILs are row 10 (the whole night: a once line sounds twice) and row 13 (captions: the caption over the player's thrown cards). Rows 3, 14, 16, 17, 18 and 19 lack one thing only, a run at the live address (row 3: the visitor's clip of one whole hand and `state()` before and after are kept in `tools/lib/gate-runs/68f01c26/visitor/`): `tools/lib/gate-runs/68f01c26/qa-rows.md`.
- Review stop 3: no preview of a whole hand and no unit still is kept in the repo, so nothing is delivered to measure (the seven lines of gate 8 on the last preview all FAIL: there is no preview to check); "Final scores" and "QA results" in `kit/PROGRESS.md` hold nothing.
- `npm run signedout`: exit 2 from this machine. The host's bot check answered its headless browser with HTTP 403, so what a visitor is served at the live address is NOT MEASURED here.
- `npm test`, the whole run: not run for this paper (hours on this machine).

MEASURED on an older joined top, and not run again on 68f01c26:

- One film frame costs 123.9 s at 1920x1080 and 367.6 s at 3840x2160 on this machine (`FILMING.md`, section 5; measured on baa9cb42 with the changes that became d9651f8e).
- `node tools/reading.mjs --machine` (tesseract, a measure and never a PASS), on the joined top cb27236b: exit 1, every word of the help card (40), the hand's name (2) and the caption (3) read right, 7 of 14 of the house card's tabs and prices: `tools/lib/gate-runs/cb27236b/reading/`.
- `node tools/unitstills.mjs`: on the joined top cb27236b the room and the table are MADE (`--unit room,table`: exit 0; the room's still 386 s and the table's 239 s at the film tier, 2720x1530, each beside a copy of its approved picture: `tools/lib/gate-runs/cb27236b/unitstills/`); `sal`, `hands`, `vince`, `donnie` and `shop` are NOT MADE: the page has no view named `sal.seat`, `hands.seat`, `vince.seat`, `donnie.seat` or `shop.things`. Nothing is kept under `export.files.unitStill` yet: the top is not frozen, and the number of each is the critics'.
- `npx tsx tools/lib/caption-night.ts --seeds 1987,1988,1989 --timed silent`, on the joined top 4095b489: the old night, where every line has its silent length (another night, with other ticks), has the same fault on the second night for 357 ticks. One frame of the fault: `tools/lib/gate-runs/4095b489/captions/`.

### What remains UNKNOWN on a real headset

The desktop and emulator runs do not establish:

- whether the game starts, and at what frame rate, in a headset's browser;
- whether the shared address can start an immersive session on hardware;
- comfort, the scale of the room and the height of the seat;
- how tracked hands grab, hold and let go, and whether a pinch is read as the player means it;
- how the picture and its colour look through the lenses;
- how the audio sounds in a headset. Checking the files and decoder probes does not measure listening quality.

The December 21 desktop visit did not measure sustained frame rate. Use `?stats=1` on a standalone build to check the machine you are playing on.
