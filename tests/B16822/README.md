# Seated mouse: buy, put down, recover, spray, ante again

The documented lean works on the ordinary first-night table. The one unleaned attempt did not pick up the served can. This does not establish a gameplay bug or make failed input a requirement.

## What ran

Base 955273a9832406cf65a41f410c07c4dd4d153f99. Live night.first, seed 877, normal first ante prompt, no autoplay, no stand-ins, shipped timing list. The test feeds mouseHands events at the room.v1 seat projection (16:9) and uses pokerKeys for A, X and A. No direct shop order, forced grip, supplied poses, added piles, hand-end event, or timer skip. The mouse aims at the projected centers of the printed controls and the actual can. This tests the engine input path, not DOM bindings, scene visibility, physical headset reach or ease of discovering the controls.

- [Unassisted trace](first.log) at 48879c58de346f8ebe75d7efc99190733c86dbd5: one payment, correct service, pointer in frame, 120 ticks pressed without E, no grip. The initial assertion failed. No diagnosis of occlusion from pointer coordinates.
- [Lean trace](lean.log) and [test](desktop.test.ts): same normal order, now following the [E control](../../src/hands/mouse-keys.json). Point, lean, re-aim, hold the mouse button, let go of E. The opening tap, Bad ideas, hairspray tile and Buy all came from the shop fingertip reader. Two stacks paid once. The can was served as bought.1 at tick 5035.

## Observations

The first lean measured 299 mm. By 5443 the right hand had a full grip and the can was 60 mm higher. A slow mouse-up aimed at the original patch (0.22, 0.13) left it asleep and unheld on the felt at (0.19, 0.27375) by 5594. That is a put-down, not a throw or a floor drop. The second lean measured 161 mm; the same can was back in a full grip by 5942. T produced a spray.burst play request from thing:bought.1 at 5943. This is not an audio playback or target-hit check.

The player paid the first ante at 6000, folded with X at 6840, saw the hand end at 10248 and paid the second ante at 10530, still holding the same can. One order, one $20 spend. The final focused test and strict type check passed. Commands and exit codes are in both logs; no production changes.
