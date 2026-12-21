# B16502 — independent parts and typecheck evidence

Clean lead/join-b16501 at 3b019415c5284aa799a15e670c8e1b92620ef874, tree 5934408c1ea6272daf5deae3c6563a14d4bcdbdc. This is not a release pass. Only evidence was added after all commands finished.

## Results

- Register freshness: npm run parts:made (stock --check) exited 0. The register SHA-256 stayed c91c9e66a460b7e9daeded6fe4cdf2f51292d4e550bf772f9888d5fb726a1523.
- All parts: npm run parts -- --record out/work/B16502/parts.json exited 1. 1,815/1,838 passed. All eight non-sound units passed. Sound passed 761/784. Each of the 23 failed rows has exactly one reason, its state is stand-in: sound.tape.load and sound.voice.F1 suffixes 07, 09–15, 17, 21, 28, 30, 36–44 and 46. No source flags, stray IDs or unread calls. All 2,781 distinct paths in the register's file lists were tracked and present. The failure is not a missing checkout input. This was not a rendered unit view.
- Typecheck: npm run typecheck (tsc --noEmit) exited 1. My sparse preparation covered the 2,716 tracked TS/TSX files under src, tools and tests but missed four tracked dependencies outside those roots: kit/notes/third_reader/backed22.ts, pipeline/faces/lips_gap.ts and pipeline/look/bench/hands_tools/{card_fit,hold_fit}.ts. There are 27 TS2307, nine TS7006 and two TS7053 diagnostics. The latter eleven cannot be dismissed as cascades or confirmed as product errors from this run. No passing typecheck claim.

## Receipts

1. [Setup](setup.log), 90 s estimate / 180 s hard cutoff, 512 MiB projected. Reused installed root dependencies and ignored reference copies only; verified manifest blob and all 15 SHA-256 entries. No original materialization.
2. [Register and parts output](parts.log), 60 / 120 s, 128 MiB projected per step. [Complete stock record](parts.json) SHA-256 0050cc5d320b2e382fc096faaeb68ca13c873257ca2ba987958b795769e2f3e2. The stock record's agent label is its default; this was run independently on agent/release-B16502.
3. [Typecheck output](tsc.log), 60 / 120 s, 256 MiB projected. No retries. Each step checked the 5 GiB floor plus projection. The logs show UTC, bytes available, and the tracked parent before evidence staging.
