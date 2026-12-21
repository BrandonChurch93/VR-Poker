# B16395 · paid nozzle and horn after page restoration

Base 457cd2e72cf32e5102dbb8ace374dcd413c9cbea, tree 3d2bb1deda5154073a3c56e7b04dec0497fb7c5d. Branch agent/b16395-loop-family. Test only. No installation, browser, render or generated sound. All devices and clocks modeled; actual shop, sound player and loader, paid servings, settled grip fixtures, Opus headers and probe. Harness adapted from B16393 at 42696539b114e7627292e599110d9a71343b67ae. Two unrelated squeezes avoid changing any ignition interaction.

## Read-only inventory

Cross-check sound/sounds.json loop kinds against actual play/stop code and src/sound/log.ts. Excludes five room beds and clip.buzz motor. The id is also the key except where noted.

- src/sound/things.ts:318–343: lighter.flame while a lit lighter is held, quiet on lost hold or extinguish. Strike and lid close are edges, not loops.
- src/sound/things.ts:409–455: pour.stream follows spill or flow, set on owner transfer, quiet on the owner's short or expiry of the hold window. Glug, short and end cues are not loops.
- src/shop/items.ts:460–532: tape.hiss under boombox.hiss while tape plays. Stop, eject and natural end withdraw it. The simultaneous boombox.tape is finite keyed music, not another loop. Buttons and loading are edges.
- src/shop/hears.ts:1171–1201, src/shop/items.ts:540–563,721–730, src/shop/engine.ts:770: spray.stream after the initial burst; shared, renewed by held nozzle, stop with lost heartbeat or ignition. Burst and fireball are not loops.
- src/shop/items.ts:587–611,755–760 and src/shop/engine.ts:763: flare.burn persists through the lit interval; stop on expiry or extinguishing. Strike is not a loop.
- src/shop/hears.ts:1236–1261, src/shop/items.ts:635–665 and src/shop/engine.ts:1040–1052: ext.blast on squeeze after removing pin, one shared voice with owner set, stop on final release. Pin, start and end are not loops.
- src/shop/items.ts:778–797 and src/shop/system.ts:1286: clip.cut is a separate continuous cutting voice, not the motor. Ends on loss of hair contact, bare scalp, switch off, release or clear.

## Starts

1. 300/600 seconds setup/read. During asset enumeration a lazy size read reported “error: RPC failed; HTTP 429 curl 22 The requested URL returned error: 429” and “fatal: expected 'packfile'”. No install; sparse exact-path checkout succeeded. setup.log includes base, manifest, hashes, storage. Only out/verified copies checked.
2. 540/1080 seconds, 12:57:36–45 UTC. Raw red.log: vitest run tests/B16395/loops.test.ts --reporter=verbose; tsc --noEmit -p tests/B16395. Five setup failures, not product evidence. Both files remained waiting: one retry slot per delay (src/sound/loader.ts:164–170,728–755,1048–1066), only one file's worth of elapsed retry slots in this first harness. Narrow type graph excluded the heldBusiness augmentation in src/scenes/sal/puppet/system.ts. No change to the loader, player or game.
