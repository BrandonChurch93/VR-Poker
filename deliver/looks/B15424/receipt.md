# B15424 · Independent split-pot and held-price check

MEASURED Dec 20, 2026 MT. Final historical start 3/3 passed on clean lead/join-b15421 819c604dc8f6cde9c6f0efa645888a668dcb7a0e, tree 338b16a41b4025f5ecf8045621307aed0d4cc5cf. No remaining starts. The only change after the check is this receipt.

STATED in tests/B15413/README.md at 9cc3cfd6b4fb6721d36fb3f52c58ee500633cbdd: start 1 exited 1 at startup (missing local picture objects); start 2 job 70041 passed. This independent run used the original tests/B15413/settlement.test.ts blob 683484bc5404bd0b4fb0011e781197098e7dede5, SHA-256 dedd03cac5a0988d5439f0b85e01782d2a51bcaf57a8adc9d4a9959d04e6f639. No test or product edits.

MEASURED before start: 17,563,529,216 bytes free. Whole external copy verified 15/15 before launch. Local public/audio/manifest.json blob 48219cb8271a9cbd58860769acc8e16d03320886, audio/FORMAT.json and sound/sounds.json matched HEAD. Command with the original 60 s estimate and 120 s outer limit:

    export VRPOKER_REFERENCE_COPY=/home/user/workspace/out/B15424-verified
    timeout -k 2s 120s node_modules/.bin/vitest run tests/B15413/settlement.test.ts --maxWorkers=1 --no-color --reporter=verbose --no-cache

Job 21955, 20:53:12–27 MT, exit 0. Vitest 4.1.12 unit, 1 file and 1 test passed; case 8656 ms, total 12.38 s. External combined log ../out/B15424-settlement.log SHA-256 1f9b397abbde4d5368559fb2fc18546f9b677d560f0fbb2ff34a79ab0ae52aab. The emitted leave, events and refunds JSON row matched the earlier receipt byte for byte.

- Tick 7471: exact showdown split of seven stacks, Donnie and player three each, one retained in the pot. Lighter order bought.1 requested at 7472, $10 spent at 7560.
- Tick 7561: Sal's push still pending, one stack held for the undelivered lighter. Leave pushed the pot once. Player $180 before order, $170 after debit, $210 after the $30 share and $10 refund. One refund record at 7562. Night ended at 8333 with $210 and the same $10 given back, not a second payment.
- Next night, tick 329: player ante prompt with $200; no carried order, purchase, outstanding spend or refund.

This is a capture-mode engine check with the local sound list and the live memory keeper, seed 299101. It is not a gesture, physical headset, browser or UI-timing check. No other test was launched.
