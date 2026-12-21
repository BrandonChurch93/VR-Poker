# B16529 — joined release inventories and local checks

The checked child is [b514ea2efc0271690cbb489cc75f777d827231ba](https://github.com/BrandonChurch93/VR-Poker/commit/b514ea2efc0271690cbb489cc75f777d827231ba) (tree ce81fe4b95b0ebe3aae29152b61af5038d218b84), not the evidence commit. Both inventory checks and typecheck exited 0. [Parts](./parts.log) exited 1: 1,815/1,838 pass; all 23 failures are sound stand-ins (tape.load and 22 F1 voice rows). No other unit failed. There were no unrecognized or stray flags.

## Chain and limits

1. The outer 180-second shell wrapper was killed after 0.104 s, exit 137, before any guard output. No checkout, fetch or stock command took place.
2. Verified [34a19feea38c2bc63abf79c4d2563dff8c438bf4](https://github.com/BrandonChurch93/VR-Poker/commit/34a19feea38c2bc63abf79c4d2563dff8c438bf4) (tree 96f622497704bb2689610a737f968581628c7a40), hydrated and verified ten missing non-reference blobs. The command git sparse-checkout add --no-cone rejected the option (129). No switch or stock command.
3. Existing non-cone profile, plain sparse add and exact switch. All 9,884 included file hashes matched both the respective joined source and the later child when checked separately. All registered paths were present, including pipeline/sound/reports/f1-rows-nights.tsv (d16d70a45633d167c7f0d8c55881defd62ad6562). Lock blob 311fe9aedbe1735f976057892739a223459a5644. Detached tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 via VRPOKER_REFERENCE_COPY, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 hashes verified. No original pictures materialized.

The [step log](./steps.txt) records UTC timestamps as emitted, free bytes, remaining stage cap in seconds, commands and exits. The sandbox clock's fractional timestamps are not strictly monotonic. Disk cutoff was 7 GiB. Setup and generation allowed 180 seconds, verification 130 seconds, aggregate 310 seconds. npm ran offline. No builds, browser runs, uploads or deployment.

## One stock pass

On the joined source, [ordinary generation](./generate.log) and [shop/music generation](./shop-generate.log) each ran once. The only changes were src/sound/PLAYED.md (blob 20b5f23bdd354287ac9dccb4d6430669addb815c, money.jacket now points to index.ts:304) and src/sound/PLAYED-SHOP-MUSIC.md (a0672c3667a52dd447b56e2f980ed0944fbcdb7b).

On the clean report child, the [ordinary check](./check.log) matched 89 rows, the [shop/music check](./shop-check.log) matched 49 (48 played, tape.load called without a file), and [typecheck](./typecheck.log.gz) passed. These checks establish consistency, not playback. The last command was the non-passing stock parts check. Its [original JSON](./parts.json.gz) decompresses to 293,129 bytes, SHA256 2a8bbfd574c85deb7ab7735004500083b3d31dc0dc3c7d41c7a947cc17c22bb4. No commands were retried after this result.
