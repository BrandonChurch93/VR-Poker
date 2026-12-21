# B16225 | Top-level tracking denial in How to play

Dec 21, 2026, Mountain time. Paper receipt from the original command responses. No rerun. Full raw streams were not saved; the red tool response itself was truncated. These are selected intact lines, not reconstructed full logs. Terminal color escapes are omitted; runner times are as printed.

## Identity and scope

- AI base 04558ed03a54a82bb3687d14c869b74be0e0c641, tree 102dab14859aff35d4e47778cfc1f4b4ae4134a2.
- [Red: additive fixture](https://github.com/BrandonChurch93/VR-Poker/commit/6217b215124ab6c1a90837186b7e48a84853d3d1) 6217b215124ab6c1a90837186b7e48a84853d3d1, tree 9775450ed40e9364e751ba217cf22292c17ca281.
- [Green: page only](https://github.com/BrandonChurch93/VR-Poker/commit/ccf98c982681667d0afd645b5bf8a6e199cf12d5) ccf98c982681667d0afd645b5bf8a6e199cf12d5, tree 720e94187051e695d635a400bef4b5ea19c047fc. Same tests/B16225/guide.test.ts blob 45620a9f9a74725627dbf7f24df7586a29ad2662 on both. Receipt branch based on green.
- Sparse worktree, existing [AI npm ci dependencies](https://github.com/BrandonChurch93/VR-Poker/blob/b1ce4c77a56a1c545aeb33d3c1fe5641825451c4/tests/B16199/RESULT.md) reused by hard link. No installation here. Root package-lock.json blob 311fe9aedbe1735f976057892739a223459a5644, SHA-256 9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098 identical on AI and guide. Local Vitest 4.1.12, project unit. Node engine requirement >=20; exact Node/npm versions not logged by these commands.
- External reference copy, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15 verified hashes. Clean status required before each run. Three starts: setup 45/90 s estimate/limit (0.510 s and 4.237 s timed setup commands); red and green each 30/60 s. Free bytes before setup/red/green: 10472984576 / 9971339264 / 9971277824.

Both tests used:

```sh
export VRPOKER_REFERENCE_COPY=$(realpath ../out/B16164)
time timeout 60 node_modules/.bin/vitest run --project unit tests/B16225/guide.test.ts tests/page.headset-hint-b15665.test.ts
```

## Red | exit 1

```text
   × top denied pending: guide and next press 94ms
   × top denied despite support: guide and next press 4ms
```

```text
 Test Files  1 failed | 1 passed (2)
      Tests  2 failed | 35 passed (37)
   Start at  10:46:07
   Duration  527ms (transform 299ms, setup 0ms, import 221ms, tests 381ms, environment 0ms)
```

```text
real	0m3.012s
user	0m2.950s
sys	0m0.567s
```

Only those two guide comparisons at line 109 failed. Both received the ordinary hands/controller instructions instead of the existing policy denial. The other eight new cases and all 27 existing B15665 cases passed.

## Green | exit 0

```text
 ✓ unit tests/B16225/guide.test.ts (10 tests) 137ms
 ✓ unit tests/page.headset-hint-b15665.test.ts (27 tests) 249ms

 Test Files  2 passed (2)
      Tests  37 passed (37)
   Start at  10:46:17
   Duration  561ms (transform 348ms, setup 0ms, import 251ms, tests 387ms, environment 0ms)
```

```text
real	0m2.908s
user	0m2.872s
sys	0m0.587s
```

Clean after green. Synthetic DOM and Page only. No build, typecheck, browser, guest, headset, deployment or permission change. The guide fix does not unblock tracking.
