# Beer delivery and Vince’s reply from the player’s seat

The delivery and reply read clearly. The pour itself does not read in these four samples. This preset scripts a shop use, not a physical grab and tilt by the player. It is not evidence about the success or failure of manual pouring.

| Image | Frame / tick | What the player can see |
| --- | --- | --- |
| [Delivery](delivery.jpg) | 405 / 810 | Sal holds out a brown beer bottle near the middle of the table. All three faces, both player hands and the house card are in view. |
| [Before](before.jpg) | 469 / 938 | The brown bottle stands to the right of the house card beside a larger bottle. Both hands rest on the felt. Donnie’s beer caption covers part of Vince’s torso. |
| [After the use](onset.jpg) | 473 / 946 | The bottle remains upright and the player’s hands are still down. Vince’s nearer hand looks glossier and darker; no distinct stream or splash is visible. |
| [Vince replies](reaction.jpg) | 611 / 1222 | Vince turns toward the others, mouth open around his toothpick, with the caption “You missed the glass.” The bottle is still upright. |

The seat view trims the men at both side edges but keeps their faces in view. The caption covers part of the left side, not Vince’s face. The two frames bracketing the use are eight ticks apart; they cannot exclude a transient effect between them or establish continuity of motion. No free camera, crop or added caption was used.

## Recorded sequence

The take begins at tick 0. The slide sound starts at 770, the shop enters sliding at 771, and the purchase is in the bought list at 850. The recorded use and liquid.poured are at 940. Vince’s wet mark first appears at 941 and has wetUntil 1420. The game slice at 942 reports hands.drink.vince with happenedTick 940. His H1.11 line starts at 1198, 24 ticks before the last still. These are recorded events, not an audio review.

## Capture receipt

Clean commit `bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd`, tree `1904ed23c3fde09c46b6f860d1833220b23519f3`, sole parent `d74a3f10bc02ed780de90fa1eb8cd9e8fa3f7580`. One bounded start on December 21, 2026, 04:17:43.499–04:18:20.167 MT, estimate 240 s, process-group hard limit 480 s, exit 0. All 15 checksums passed on the ignored copies; the stock reference verifier checked the copy against the pinned tree. More than 5 GiB was available before setup, opening the page and each draw. The tree remained clean until evidence was copied in after capture.

One stock `tools/lib/page.mjs` openPage session, width 1280, height 720, rough tier, seed 1987, preset `gag.hands.drink.vince`. One 1,740-tick take, no custom inputs. Reproduction using the page’s capture controls:

```js
const api = window.vrPoker;
const take = await api.makeTake({ preset: "gag.hands.drink.vince", seed: 1987 });
await api.loadTake(take.text);
for (const frame of [405, 469, 473, 611]) {
  const pngDataUrl = await api.still("eyes", frame);
  // Read as PNG bytes for this frame before advancing.
}
```

The original page PNG bytes were passed directly to `magick png:- -strip -sampling-factor 4:4:4 -quality 96 jpg:-`. The four stock writeRecord sidecars include source and output hashes, display size, frame, take timing, frozen site hash and draw calls. The build warned about deprecated inlineDynamicImports; the page log filter found no pageerror, Shader Error, WebGLProgram, GL_INVALID or CONTEXT_LOST match.

Take SHA-256: `74ecfa988b5535f03001aa0edded98b060700ecac68fbef3d4e67bad2717568d`. The original [capture log](16274-capture.log) includes the SHA-256 of each JPEG and sidecar. Verify all eight with:

```sh
grep -E '^[0-9a-f]{64}  ' 16274-capture.log | sha256sum -c -
```
