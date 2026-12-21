# B16400 start 3 — transfer tests passed; type check failed

Dec 21 2026, 06:05:09–06:05:33 MT including setup (14/28 min estimate/cutoff). Final start, no retries. [Raw combined stdout and stderr](candidate.log), 37,398 bytes, SHA-256 39a958f7424294be7435a4289574e3eab538a6af55eaca345719dd14f6bb59d5, Git blob 281577cfc553799772a6f3403f1d9caae40eaba8.

Detached lead/join-b16398 at 157a32d30928d2c5db1c9706bcd486ef2e59183a, tree 465bd32fb484477e59584a51904ded4f61167095. Unmodified tests/B16400/transfer.test.ts blob 0eaf88ad275ed84e9010126b150f49e9211fa16d, SHA-256 012bcbc1b38d5d8dd734d55b21854af8870cdc3ac97613a405f3f1225c374665. Package and lock compared equal to the reused dependency checkout. No install. Manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, all 15 reference copies and six fixture byte checks passed. No tracked file changes.

- node_modules/.bin/vitest run tests/B16400/transfer.test.ts --reporter=verbose: exit 0, 12/12 in 5.09 s. Both hand orders, both props, waiting/loaded/stopped. Simulated device and transport, not hardware or acoustic proof. Free 7,762,423,808 bytes before launch.
- node_modules/.bin/tsc --noEmit -p tsconfig.json: exit 1, 26 TS2307, 9 TS7006 and 2 TS7053. Free 7,762,391,040 bytes before launch. Combined exit 1.

I omitted three imported pipeline sources in the sparse checkout. The candidate tree contains pipeline/faces/lips_gap.ts (90fda2693b58345af183abd21e79bc735890ee65), pipeline/look/bench/hands_tools/card_fit.ts (4c7ca4034c88b34198bdd877dafa6f9822f23339), and pipeline/look/bench/hands_tools/hold_fit.ts (8489ea483f587bc0cdcbef935a6084ff887ad6a5). Their absence explains the missing-module diagnostics. The other diagnostics are not independently resolved. This run does not establish the complete checkout's type status. [Start 2](baseline.md) measured no baseline.
