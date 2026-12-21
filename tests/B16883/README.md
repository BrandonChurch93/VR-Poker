# B16883 · Desktop Play after Eject

On d320ddce63590c5e72df56afffb11176b0a5fa79 a normal six-tick T worked. But on the same deck a deliberate T down and up queued for tick 2111 gave **no transport events** and the door was still fully open at 2143. Key-up reset the finger before the sample. The camera already preserved such a trigger edge for one sample. The mouse now retains it for fresh unshifted KeyT on a settled, held open deck as well. The edge belongs to the same pointer hand and item, not XR, and cannot queue for later. No extra transport command or synthesized sound. No change to hit geometry, script, how a box is grabbed, closed-deck T, Stop/Eject, music or the load gate.

## Reproduce

Clean build 3e6442c281ef1d7e7cc363747ce3ece5c4fde637. With the repo dependencies, detached reference setup, project browser and ImageMagick, run from root:

```sh
d=$(mktemp -d)
export VRPOKER_AGENT=B16883
node_modules/.bin/tsx tests/B16883/play.ts "$d" && node tests/B16883/views.mjs "$d"
```

Omit the directory and the second command for engine and mesh tests alone. Dec 21 2026 MT, three starts including setup (under 240/480 s); red 9.930 s (60/120); final 41.463 s (145/290). Node 20.20.2, 16 GiB free before render. No repeated earlier probes.

## Route and results

Live-mode night.later seed 877 with the sound list read. The fixture orders one boombox via shop.buy:boombox on input sample 30; not a menu navigation test. Delivery tick 1022 by the chair. Look down, point at handle, lean E, grab; switch, release, sit back, drag to restore the view, switch back and hold the button, F to face cassette. Transport is entirely desktop mouse and keyboard source. Real door and button drawers run against the game each tick.

- Shift+T pressed Eject via the other fingertip at 1752. One button click, no start. Door open by 1872.
- T at 1872, held six ticks with repeated keydowns even though src/main.ts:233 suppresses browser repeat. Just one ordered set: tape.buttons, tape.load request, tape.hiss and tape.donnie, all from thing:bought.1. Radio stopped. Play down immediately while the door swung shut. T at 1904 gave the click and stopped tape and hiss; radio returned at 1905.
- Second idle Eject at 1991. T down and up in 2111 now produced exactly the same four rows once and one radio stop. Shut, playing by 2143. No button action from pickup. The same open-deck mouse state forked for cancellation, hand switch, stale tap and eight skipped samples gave no retained squeeze. These are input checks, not a two-device or live headset trial.
- As in B16859/65, tape.load is requested, not shipped. No audible load claimed. No real playback, site publication, purchase from a service or relabeling of the button/hiss.

## Seat evidence

Four distinct nine-state windows from the first cycle, drawn at their last tick through loadTake and still("eyes", 4). A state's world tick precedes processing that tick's input. Chrome 159.0.8154.6 SwiftShader, 1280×720 rough Tripo, three built men, no fallback or missing/error reports. Register still reports 23 stand-ins. Frozen code SHA256 5c8acce053e667dd757db3d9467488f7ccc75bee800d4f4f42d5e01f17ce4486. Unmodified framing; no image binaries in Git.

| View | Tick | PNG SHA256 | JPEG SHA256 | JPEG bytes |
|---|---:|---|---|---:|
| closed | 1694 | 9c8bed7946d609d48109497a23b84809faf8b12ebd11c19b29f226587debc958 | 571576991ec3c44dd827a6924115f20969f3540a4d0db0c13ffa58076ed8c393 | 141765 |
| open | 1872 | ab02ed1b6cff62d7b89fc0aa0a09d2b17ac3d2d1daaad9099afb5a21b683211d | e3c5344b6caa05f9becd811fad12a3149ff6e063081296388758e6acea64f379 | 140415 |
| closing | 1880 | 0b850459f2540e712f0cc079d951fcd1563b6bb4e0b749d1ec87829ffceacc7d | 0f79ae2a9d8ca75eebc8de45f20404ef116c79cc4f7dd61f2259c78866d8db3a | 140869 |
| playing | 1904 | bae0f5965405c1c74ffa60236e421229dccfa04768b8e1d86a3670f6388ca2fd | 68ddb183d83eecced84c3ea4e18f66b2282ae3eec0a8af7896854c6ad6568654 | 139426 |

Door shares 0, 1, 0.4501, 0. The left key goes down; the cassette remains visible. From this close seat view the top signs are nearly edge-on and the sleeve obscures the right speaker, appearing to cut through the front. The Play triangle exists (src/shop/boomkeys3d.ts) but is hard to discover here. The How to play dialog includes the F, Shift+T and T instructions via src/ui/page/page.ts:170, src/copy.ts:95 and src/hands/mouse-keys.json. That is the checked build, not a claim about an external deployed version.
