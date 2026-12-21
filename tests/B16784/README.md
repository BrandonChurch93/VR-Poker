# B16784 · Deferred speech across a refused wake

Base f858c0f90e9729ef947e154260d57f461a612acc (tree 6c217e89495090a3f949e69f709e3288e621ee83). The live player and real visibility owner use FakeAudio and manifest timing. This measures graph connectivity, scheduled start, stop and offset, not native audio output or the incidence of a rejected wake.

Sal D1.165 arrives 48 ticks late; Vince D1.166 due at 123 is scheduled at 138. Freeze the owned audio clock at 124, reject the wake and advance the game independently. Before another running draw a trusted retry can pass the scheduled time. An unread matching stop, voiced replacement, silent replacement or natural expiry left the voice connected and unstopped. Now each stops at 124/60 s before 138/60 s and disconnects. The unread replacement still starts at sample zero. Refusal between draws is covered separately.

The new check runs only for the same log, a confirmed refused wake and an unbegun deferred reply. It does not consume unread events. It leaves a still-valid pending reply, a mismatched stop, already-started held words, ordinary visibility pauses, and running-clock routing to existing rules. No changes to simulation, presentation, authored overlaps, or policies for excessively long delays on a running clock.

## Chronology · Dec 21, 2026 MT

1. 10:17:53 setup, estimate/limit 20/40 s. Verified base, detached manifest blob, 15 checksums and 14 configured names. More than 6 GiB free before and after all starts.
2. 10:18:13–18, estimate/limit 30/60 s. At a27617ed392ed65dc3e4d7dce148bd70d8298aff, node_modules/.bin/vitest run tests/B16784/wake.test.ts --reporter=verbose --no-color exited 1. Six failures: five stale-source cases and a separate control setup mistake (tried a gesture while hidden). Two controls passed.
3. 10:18:34–48, estimate/limit 90/180 s. At bd2b919e29028772f95b113217708e0d24b73866, same command exited 0, 8/8. The normal control now shows the tab via visibility(false); the five red product cases are unchanged. In the same timed batch node --max-old-space-size=4096 node_modules/typescript/bin/tsc --noEmit exited 0. No further starts.

## Raw log SHA-256

- setup.log: 4e24c391e3f40dda87ba18b0f3d08b964f1c07bf651d16e90f3d632aa3bac83c
- red.log: 03256b02718ca3cab87c50fe021cfb46eb89cd2e0d7d3f4f4a54c3e830034466
- green.log: 1baf7f946d74c9960c8ea6fdf2000ce99bb8ef680981eb5362860f42ccf07af2
