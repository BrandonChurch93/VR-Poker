# The lighter and the hairspray: player-seat working excerpt

This is a stock rough capture, not a scored shop clip, hardware test or ad hoc gameplay recording. The head and both hands follow the unchanged B14962 simulated input. The player sprays through the lighter, not at anyone. Donnie warns the player about the lighter and then answers the fire.

## First frames from the live capture

| Source frame | Tick | Clip time | What is visible |
| --- | --- | --- | --- |
| [758](f758.jpg) · [small](f758-small.jpg) | 1516 | 0.000 s | Lighter in left hand and can in right, before ignition. |
| [767](f767.jpg) · [small](f767-small.jpg) | 1534 | 0.300 s | Fire between the hands. Donnie's plate reads “Careful with that near my hair.” |
| [777](f777.jpg) · [small](f777-small.jpg) | 1554 | 0.633 s | The orange glow spreads behind the left hand as Donnie winces. |

These JPEGs are direct conversions of the draw's native 1280×720 PNGs, not rerenders. ImageMagick flags: `-strip -sampling-factor 4:4:4 -quality 95 -write NAME.jpg -resize 640x360 -quality 90 NAME-small.jpg`. The early log includes a file check before local PNG 8 existed. No frame was requested again; local PNG 9 is the second picture.

## Take and chronology

Clean base `a5cafe3f5b4ae578cb8ac774efe3182dc63be3f2`, tree `8ff94b7304a1f567dd63456a6a474b8ec25b9c32`, parent `bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd`. [B14962 input](https://github.com/BrandonChurch93/VR-Poker/blob/f1de6de758a14c44d11d9d2c6c74c09c8e380a9b/deliver/looks/B14962/B14962.inputs.json.gz), blob `168b336594c2e068bd5deb4299d402f4eb086c19`, expanded SHA256 `5d0c5c363f8f5ff3c840afc866aa20a8ec38498cc5617f4108a81af786f54f5e`. There are 3,539 consecutive rows, no injected presses or moves. With VRPOKER_HANDS_REACH=1, stock preparePhase6Timing({list:true,checkSound:true}) loaded the shipped list before makeWorldTake({preset:"night.later",seed:1987,ticks:3539,script,autoplay:false,byHands:true,captions:true}). The worldTakeText output SHA256 is `5bf2bb1fdbc6eb41198ce1489bfded9f74beceae2bc78c832bb505faf689ebac`.

The shop spends two stacks at slice 606 and records the hairspray as bought at 1136. Both hands hold their items at ticks 1336–1748. The lighter sets off C9.01 at 1447. The game records use.hairspray.fire (man null) with happenedTick 1531, matching fire.ball. The left hand is empty at 1749; the right stops holding the can after 1893.

The original proposed frame 760 would have cut two ticks off C9.01. Only the starting frame was revised before drawing. The approved window is frames 758–997 inclusive, ticks [1516,1996) at 60 Hz. C9.01 starts 1518 and its shipped 3.76 s file ends at 1743.6. G4.05 is set off by the fire at 1531, plays at 1744, and its full 4.11 s reaches 1990.6. Both start at offset zero and rate 1. Previous G4.02 ends 1495.2; Sal's G4.06 begins 2036. The clip does not show the purchase, Sal's reply or Vince's reply.
