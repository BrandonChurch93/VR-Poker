# The lighter and the hairspray: player-seat working excerpt

[Watch the eight-second excerpt](B16291-fire.mp4) · [Raw recorder receipt](B16291-fire.mp4.record.json) · [Decode results](qa.log) · [Audio comparison](sound-check.log)

This is a stock rough capture, not a scored shop clip, hardware test or ad hoc gameplay recording. The head and both hands follow the unchanged B14962 simulated input. The player sprays through the lighter, not at anyone. Donnie warns the player about the lighter and then answers the fire.

## First frames from the live capture

| Source frame | Tick | Clip time | What is visible |
| --- | --- | --- | --- |
| [758](f758.jpg) · [small](f758-small.jpg) | 1516 | 0.000 s | Lighter in left hand and can in right, before ignition. |
| [767](f767.jpg) · [small](f767-small.jpg) | 1534 | 0.300 s | Fire between the hands. Donnie's plate reads “Careful with that near my hair.” |
| [777](f777.jpg) · [small](f777-small.jpg) | 1554 | 0.633 s | The orange glow spreads behind the left hand as Donnie winces. |
| [900](f900.jpg) · [small](f900-small.jpg) | 1800 | 4.733 s | The camera looks down, cropping the top of Donnie's face. The can is still in hand. The plate reads “Whoa, whoa! That's super dangerous!” |
| [975](f975.jpg) · [small](f975-small.jpg) | 1950 | 7.233 s | The can stands on the table. Both hands are down and Donnie looks at the player: “What are you doing, man?” |

These JPEGs are direct conversions of the draw's native 1280×720 PNGs, not rerenders. ImageMagick flags: `-strip -sampling-factor 4:4:4 -quality 95 -write NAME.jpg -resize 640x360 -quality 90 NAME-small.jpg`. The early log includes a file check before local PNG 8 existed. No frame was requested again; local PNG 9 is the second picture.

## Take and chronology

Clean base `a5cafe3f5b4ae578cb8ac774efe3182dc63be3f2`, tree `8ff94b7304a1f567dd63456a6a474b8ec25b9c32`, parent `bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd`. [B14962 input](https://github.com/BrandonChurch93/VR-Poker/blob/f1de6de758a14c44d11d9d2c6c74c09c8e380a9b/deliver/looks/B14962/B14962.inputs.json.gz), blob `168b336594c2e068bd5deb4299d402f4eb086c19`, expanded SHA256 `5d0c5c363f8f5ff3c840afc866aa20a8ec38498cc5617f4108a81af786f54f5e`. There are 3,539 consecutive rows, no injected presses or moves. With VRPOKER_HANDS_REACH=1, stock preparePhase6Timing({list:true,checkSound:true}) loaded the shipped list before makeWorldTake({preset:"night.later",seed:1987,ticks:3539,script,autoplay:false,byHands:true,captions:true}). The worldTakeText output SHA256 is `5bf2bb1fdbc6eb41198ce1489bfded9f74beceae2bc78c832bb505faf689ebac`.

The shop spends two stacks at slice 606 and records the hairspray as bought at 1136. Both hands hold their items at ticks 1336–1748. The lighter sets off C9.01 at 1447. The game records use.hairspray.fire (man null) with happenedTick 1531, matching fire.ball. The left hand is empty at 1749; the right stops holding the can after 1893.

The original proposed frame 760 would have cut two ticks off C9.01. Only the starting frame was revised before drawing. The approved window is frames 758–997 inclusive, ticks [1516,1996) at 60 Hz. C9.01 starts 1518 and its shipped 3.76 s file ends at 1743.6. G4.05 is set off by the fire at 1531, plays at 1744, and its full 4.11 s reaches 1990.6. Both start at offset zero and rate 1. Previous G4.02 ends 1495.2; Sal's G4.06 begins 2036. The clip does not show the purchase, Sal's reply or Vince's reply.

## Verification

The unedited MP4 is 11,652,022 bytes. SHA256: `1749ac171e9c1be340a56fb0ac70fb39b4c2606215a03c53d154d49c4cbbb07e`. Both tracks start at zero and run 8.000 seconds. FFprobe counted 240 H.264 yuv420p frames at 1280×720, 30 fps and stereo AAC at 48 kHz. FFmpeg decoded both tracks with `-nostdin -v error -xerror -i B16291-fire.mp4 -map 0:v -map 0:a -f null -` (exit 0). The stock first-frame repeat after the last draw matched. No stand-ins were reported.

The recorder matched both lines to the script. The four caption ranges are 762–818, 819–872, 875–955 and 956–995 inclusive. Of 236 voiced frames, 232 showed fully visible plates and four had no plate. All 101 frames on which a word was due showed it. This is the recorder's coverage test, not a subjective readability score.

The stock mix used 53 shipped files and skipped none for missing files. The level stats in the receipt describe the whole take. For an independent timing check, FFmpeg decoded the MP4 audio and the shipped Opus files separately to 48 kHz mono float32. At each logged event offset (800 samples per tick from 1516), the normalized dot product of the entire source with the corresponding decoded excerpt was 0.9797 for C9.01 and 0.9794 for G4.05. All 23 word intervals from the shipped manifest matched at 0.9341 or higher. The last “man?” spans 7.429–7.750 s; the file ends at 7.910 s. No retiming, dialogue replacement, external music, gain edits or new generation. The fire.ball file is in the shipped receipt, but the mono comparison under dialogue was only 0.0140, so it does not prove a distinct audible effect.

## Run log

Three counted starts on December 21, 2026, MT. Disk checks exceeded 5 GiB. No reruns. No product or tool changes.

1. [Prep](16291-prep.log) 04:22:11.955–04:22:14.367, 90/180 s, exit 2. The pin, 15 copied picture hashes, lockfile identity and input were verified. A final listing used an incorrect audio directory. The two actual codec paths were then inspected and hashed; both existed.
2. [Take](16291-take.log) 04:22:23.898–04:22:50.403, 90/180 s, exit 0. Timing and shipped mix check before the window revision, with the same untouched take retained for drawing.
3. [Capture](16291-render.log) 04:23:11.458–04:37:54.631, 1500/3000 s, exit 0. The site was frozen on a5cafe3 before posting the first stills. One drawing process, 16 consecutive chunks, no earlier chunks reused. The tool automatically checks the first frame after the last. Command:

```sh
node tools/clip.mjs --take ../B16291-output/fire.take.json --from 758 --seconds 8 --view eyes --tier rough --format 1280x720 --shipped --captions --chunk 15 --attached --name B16291-fire --dir ../B16291-output
```
