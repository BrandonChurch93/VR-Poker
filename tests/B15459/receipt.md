# B15459 · Vince's clipper strips

Dec 20, 2026 MT. Source handoff only from AE 0d151e14f4068a1ed7418c2f42554db691d41bd9, tree 92f603f51e3eef69aa4ccbba73d50b4443f6b49f. Gameplay request 9 in kit/REQUESTS.md. Pair with B15458; this branch does not change hit detection, actor reactions, events, shop state, assets or tests outside this folder.

## Contract and source trace

kit/13-SHOP.md:80–81 asks for hair removed where the clippers pass, retained until tonic or another night. AE src/shop/items.ts:830–836 had one Vince flag; script/lines.json:14350–14359 has him offer the other side. B15458 owns distinct accepted passes. The optional field is read structurally so playback accepts an AE ShopHair with no new key.

AE src/shop/hairmap.tool.ts:89–107 transforms the actual file's mesh points back to the head root and subtracts middleOwn before normalizing. src/scenes/vince/built/head.json:3–7,54–62 records both head hashes and middleOwn x = −0.00002 m. The B15458 owner reports that both files' head nodes preserve X, with only Z translation. The agreed classification is projected contact x in head-box axes minus 0.00002 m, middle for |x| < 0.0235 m, else negative or positive. Playback uses mesh rest x directly, not the projected contact, the current deformed position, or room x. The two signs are local, not anatomical.

src/scenes/vince/built/load.ts:32–49 loads the head by tier; built/man.ts:199–204 mounts it and :700–703 passes the shop hair to playback. No change to the baked performances or material. In src/faces/hair.ts:140–168 only part 6 at rest y ≥ −0.05 m participates. Middle bit 1 is exactly the old fade from 17 to 30 mm. Negative bit 2 and positive bit 4 complement that fade on their respective sides. Mask 3 fully cuts the negative side plus the old middle, 5 the positive plus middle, 6 both flanks leaving the centre, and 7 all eligible points. No additional cut is applied where two ramps meet.

The display key remains vince.strip. The existing per-head mask comparison at src/faces/hair.ts:371–399 distinguishes changed patches even when the key is unchanged, returning before any new mesh work for a repeat. The original positions and colours are restored before laying a new mask (:95–130). Missing or invalid location on a cut is legacy centre; no cut ignores any stale mask. The Sal mask is never used for Vince, and the existing Donnie and Sal effects are unchanged.

## Paired mapping evidence

B15458 stock fixture 0cf76c025760d292eb4e42213f6aba08366bb1b4, tests/B15458/vince.test.ts:19–52 compares raw and projected labels on eligible part 6 points through the existing hair gate. The owner reports identity axes with Z translation 0.10773000121116638 m on both tiers. Outside the fade, 0 of 872 rough and 0 of 2,974 film points differed. Across all eligible points, 9 of 951 rough and 27 of 3,223 film differed, all inside the fade. The midpoint classification is therefore approximate in the transition, not a guarantee at every vertex. These are the owner's measurements, not a playback run on this branch.

## Verification handoff

No prior start of this new file found. Zero starts here: free disk below 5 GiB. No install, typecheck, build, test, render, reference access, deployment or live acceptance. The shop owner's coordinate evidence is separate. This playback test cannot prove contact classification on the live actor or that the page loaded a built head instead of a timed-out stand-in.

After lead approval only, use a clean joined checkout with Node 20, lockfile dependencies and the verified whole copy in out/ (15/15). Check free space before each install and test. One start estimated 60 s, cap 120 s. No automatic retry.

    git status --short
    git hash-object tests/B15459/strips.test.ts src/faces/hair.ts
    df -h .
    test "$(df -Pk . | awk 'NR==2 {print $4}')" -ge 5242880 &&
      VRPOKER_REFERENCE_COPY="${VRPOKER_REFERENCE_COPY:?set to verified whole copy}" timeout 120s node_modules/.bin/vitest run --project unit tests/B15459/strips.test.ts --maxWorkers=1 --reporter=verbose --no-color

Expected test blob 59af1ba0b6384ec0efe9fb73aa2870e545edadf9 and playback blob 4a42c30d0711572c5603f3746913a31a2a341e4a. The two cases use public/assets/men/vince-head.rough.glb (b8de1b3f95d5de4ba7b3567688b892013957f8fc) and vince-head.film.glb (4bcaaff2541e780a61e9c549424e8c0e0a355568). They check all seven masks in four orders, every point's displacement and tint, repeat draws, material and geometry retention, stale and absent flags, restoration and reset. Results pending joined verification.
