# AX · Two hands from the desktop seat

The guest finished both hands in one private session. The first pot fell from $220 to zero with the player at $130. On the second hand the player marked the first card, drew and reached showdown. The $210 pot then fell to zero as the player's stack rose from $70 to $280. Hand three opened at $280. The driver sent no further input.

| Hand | Player prompt | Draw keys | Pot push | End of hand | Next ante round |
| --- | --- | --- | --- | --- | --- |
| 1 | [Ante](h1-ante.jpg) | D, keep five | [$220](h1-pot.jpg) | [$130 left](h1-settled.jpg) | [Hand 2](h1-next.jpg) |
| 2 | [Ante](h2-ante.jpg) | [1 marks the first card](h2-marked.jpg), then D | [$210](h2-pot.jpg) | [$280 left](h2-settled.jpg) | [Hand 3](h2-next.jpg) |

## Timing and checks

All times are seconds on one monotonic run clock. The Sit down click finished at 30.8602. The first captured seat frame spanned 31.1926–31.3338. The first observed “You: ante” was at 90.4608, **59.6006 seconds after the click finished**. This measures when the reader saw that prompt, not first paint or display latency.

The first checkpoint was taken at 168.0885 when the panel showed hand two. Its save finished at 174.253. The second checkpoint was at 243.2212. The [measurements](measurements.json) include key timings, visible panel changes, both checkpoints, original receipt digests and the nine returned images out of 20 recorded. All nine are unmodified 1280 × 900 game views. The page error and HTTP error counter stayed at zero.

The first checkpoint's ten recorded image hashes matched the first ten entries in the final receipt. The original receipts have different hashes. The driver leaves the diagnostic phase field at “lobby” until finalization, when it updates the field to “second”. A local attempt to reproduce the first digest from the final observation did not match. The comparison here uses the saved image hashes, not a reconstructed receipt. Neither original was changed.

The first hand used A, B, D, B, S. The second used A, B, B, 1, D, B, S. The last S finished at 222.8347, before the second pot push. No key or click was sent at the third ante.

## Scope

This was the [second attempt](../attempt2/README.md), against the [same AX package](../build/pin.json) as the [incomplete first attempt](../evidence/README.md). The [driver](../attempt2/driver.mjs) opened the normal local lobby without query parameters, clicked Sit down and opened the visible desktop panel with Backquote. The [reader](../attempt2/panel.mjs) used visible prompts at native speed. There was no game autoplay or simulation stepping.

The blank-page WebGL2 probe passed on ANGLE, NVIDIA Tesla T4, OpenGL ES 3.2 before navigation. The first actual seat capture passed a separate image-variation check before keyboard inputs. These observations do not establish public access, physical headset play, exact card or ledger conservation, or audio behavior. Check the returned files against [SHA256SUMS](SHA256SUMS).
