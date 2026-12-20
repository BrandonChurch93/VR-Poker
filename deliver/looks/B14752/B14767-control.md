# B14767 and B14757 — No-release film controls

MEASURED: ticks 6284–6295 inclusive, no changed left index or any other bone in the tested controls. All 12 sequential-vs-fresh pairs per revision matched bitwise across 51 bone world matrices (816 doubles per tick) and fresh-rig local TRS. All 63 reverse-order world-matrix digests matched the forward pass per revision. Both control logs were byte-identical. B14767 also matched all 12 world-matrix digests in a separate fresh Node process for each tick. This is a bone-state comparison, not a pixel comparison or evidence for the release trial.

## Identity and separation

B14767.bundle 27,576 bytes, SHA-256 68e9860b42081c27d40607ec921d17d7ca9ee5c166320aba68a9fbf4c1136016. git bundle verify passed after fetching lead/gameplay-096ef406 through ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9. Fetched refs/heads/lead/b14767-proof. Clean detached worktrees joined (B14757) and audiojoin (B14767), git status --short empty before and after. Output order: commit, tree, src/scenes tree; then first-parent delta.

```
joined
89fd02bb8188027a36b78f6c3de1671979faebee
66f538769584bf6612109c292039eac122cff837
273a58fc1908499ae0f13501fbb555c0208d0d36
audiojoin
802f114e207b3ee382032ad9355de4de2dd112cf
b8b7c1f291d4efbf9c901b0ff5a01db9542f629b
273a58fc1908499ae0f13501fbb555c0208d0d36
A	src/capture/reachsound.ts
A	tests/capture-reach/reach.test.ts
M	tools/mix.mjs
```

## Procedure

- Node v20.20.2; over 12 GB free. Scratch controls only, no product, test, or timeout changes. No rerun of the ordinary nights. This is the scripted night.later seed 2 with list read (635 timed lines), not night.first.
- Reproduce replay() from the B14764 exit test: same scripted head and purchase inputs, step without loaded Sal, record cloned worlds 6278–6340. Assert serve at 6279; at 6280 read a hand cutting serve, quarters and null heldBy. No release code on either control revision.
- Join and seat a film rig, drawAt on cloned worlds in order, then in reverse on that same rig. After root.updateMatrixWorld(true), hash Float64Array of the 51 bone matrixWorld arrays in bone order with SHA-256, matching the exit test protocol. At each tick 6284–6295 separately join and seat a new film rig, draw that frame only, compare local TRS and world entries by Object.is with the sequential state. Record differing bone names and max translation distance in mm.
- For B14767 also run a new process with the same replay per tick. Load the film rig only after stepping the engine, draw just that one state, hash the same matrix array. Compare with the sequential digest list. No scratch or product source attached.

## Exact commands

```sh
# In joined
node --import tsx ../control.mjs | tee ../joined-control.log
# In audiojoin
set -eo pipefail
node --import tsx ../control.mjs | tee ../audiojoin-control.log
cmp ../joined-control.log ../audiojoin-control.log
seq 6284 6295 | xargs -P2 -n1 node --import tsx ../isolated.mjs | sort | tee ../audiojoin-isolated.log
diff -u <(jq -c 'select(.tick)|{tick,sha:.seq}' ../audiojoin-control.log) ../audiojoin-isolated.log
```

## SHA-256, shared control output and B14767 isolated output

```
be3010df78a6798fe978f625748b61c5ab53af7f9923fe9f9c8ec1268cca02ea  control.mjs
cae691667e18bdefe77b808429df7404597278c97d72d8c2dda9e595ed1142c3  isolated.mjs
58f8e30013926fc54eb76ea0775142d54b4d36c1f3df976099e23e0d561b85b1  joined-control.log
58f8e30013926fc54eb76ea0775142d54b4d36c1f3df976099e23e0d561b85b1  audiojoin-control.log
21dfa78c0b170c379ccff25b2688810c4d7ef1775aa85c17f61f47b8fc1558b3  audiojoin-isolated.log
{"timing":635,"first":6278,"last":6340,"bones":51,"reverseDelta":[]}
{"tick":6284,"seq":"72b8bf787954de3c66204019b9761fda0dec68487a4d8fee1dab5a17c6fe14d2","cold":"72b8bf787954de3c66204019b9761fda0dec68487a4d8fee1dab5a17c6fe14d2","rev":"72b8bf787954de3c66204019b9761fda0dec68487a4d8fee1dab5a17c6fe14d2","local":[],"world":[],"max":0,"mm":0}
{"tick":6285,"seq":"8d242a4be1e48daf9b055fd23117e3c81e66fa08d3bb6de553e2563609d5b9f0","cold":"8d242a4be1e48daf9b055fd23117e3c81e66fa08d3bb6de553e2563609d5b9f0","rev":"8d242a4be1e48daf9b055fd23117e3c81e66fa08d3bb6de553e2563609d5b9f0","local":[],"world":[],"max":0,"mm":0}
{"tick":6286,"seq":"3ce69b404bd47e6f3f25c263e2e4bf4e7bc86ea5559ef216d9a84e7d1ac28214","cold":"3ce69b404bd47e6f3f25c263e2e4bf4e7bc86ea5559ef216d9a84e7d1ac28214","rev":"3ce69b404bd47e6f3f25c263e2e4bf4e7bc86ea5559ef216d9a84e7d1ac28214","local":[],"world":[],"max":0,"mm":0}
{"tick":6287,"seq":"7bde9acfed8741d9ff60c601e2f7c0d8b894d1909987bc1214d8d09d0b56a2d6","cold":"7bde9acfed8741d9ff60c601e2f7c0d8b894d1909987bc1214d8d09d0b56a2d6","rev":"7bde9acfed8741d9ff60c601e2f7c0d8b894d1909987bc1214d8d09d0b56a2d6","local":[],"world":[],"max":0,"mm":0}
{"tick":6288,"seq":"1137a83eef2d823df525c123ec7b863a63af39ffdae1cab4867fa666922fb47a","cold":"1137a83eef2d823df525c123ec7b863a63af39ffdae1cab4867fa666922fb47a","rev":"1137a83eef2d823df525c123ec7b863a63af39ffdae1cab4867fa666922fb47a","local":[],"world":[],"max":0,"mm":0}
{"tick":6289,"seq":"e25cfca4614ead8ca9597536c721bc846724e78ce3b038d7471713f0c9dd01a2","cold":"e25cfca4614ead8ca9597536c721bc846724e78ce3b038d7471713f0c9dd01a2","rev":"e25cfca4614ead8ca9597536c721bc846724e78ce3b038d7471713f0c9dd01a2","local":[],"world":[],"max":0,"mm":0}
{"tick":6290,"seq":"455ae3ff1ab16dbc7fad182fb61a7b44345d88683593b97fad9386312cd2dcf4","cold":"455ae3ff1ab16dbc7fad182fb61a7b44345d88683593b97fad9386312cd2dcf4","rev":"455ae3ff1ab16dbc7fad182fb61a7b44345d88683593b97fad9386312cd2dcf4","local":[],"world":[],"max":0,"mm":0}
{"tick":6291,"seq":"f18dcf1fc0540af7aa3391ff6f792970b4e83cf76e0e2908d4707ed93d7074ff","cold":"f18dcf1fc0540af7aa3391ff6f792970b4e83cf76e0e2908d4707ed93d7074ff","rev":"f18dcf1fc0540af7aa3391ff6f792970b4e83cf76e0e2908d4707ed93d7074ff","local":[],"world":[],"max":0,"mm":0}
{"tick":6292,"seq":"31518fe57b440a23442a4d351ca319da7f72fb36ba43c805f025fd7f380ba53d","cold":"31518fe57b440a23442a4d351ca319da7f72fb36ba43c805f025fd7f380ba53d","rev":"31518fe57b440a23442a4d351ca319da7f72fb36ba43c805f025fd7f380ba53d","local":[],"world":[],"max":0,"mm":0}
{"tick":6293,"seq":"0c8689faafdc0341b2fbcbc9797ff3136cf33b79ffd35e3e69e6f39877dd6033","cold":"0c8689faafdc0341b2fbcbc9797ff3136cf33b79ffd35e3e69e6f39877dd6033","rev":"0c8689faafdc0341b2fbcbc9797ff3136cf33b79ffd35e3e69e6f39877dd6033","local":[],"world":[],"max":0,"mm":0}
{"tick":6294,"seq":"4e769d6b43a872c8aeb5d097c9418dbaae88db43568b399086b2801572d26c2b","cold":"4e769d6b43a872c8aeb5d097c9418dbaae88db43568b399086b2801572d26c2b","rev":"4e769d6b43a872c8aeb5d097c9418dbaae88db43568b399086b2801572d26c2b","local":[],"world":[],"max":0,"mm":0}
{"tick":6295,"seq":"878dd8ba71f7a5915aec0aae0ab2706f2aeff4bf38dbca1f1670eb82bbbd21cb","cold":"878dd8ba71f7a5915aec0aae0ab2706f2aeff4bf38dbca1f1670eb82bbbd21cb","rev":"878dd8ba71f7a5915aec0aae0ab2706f2aeff4bf38dbca1f1670eb82bbbd21cb","local":[],"world":[],"max":0,"mm":0}
{"tick":6284,"sha":"72b8bf787954de3c66204019b9761fda0dec68487a4d8fee1dab5a17c6fe14d2"}
{"tick":6285,"sha":"8d242a4be1e48daf9b055fd23117e3c81e66fa08d3bb6de553e2563609d5b9f0"}
{"tick":6286,"sha":"3ce69b404bd47e6f3f25c263e2e4bf4e7bc86ea5559ef216d9a84e7d1ac28214"}
{"tick":6287,"sha":"7bde9acfed8741d9ff60c601e2f7c0d8b894d1909987bc1214d8d09d0b56a2d6"}
{"tick":6288,"sha":"1137a83eef2d823df525c123ec7b863a63af39ffdae1cab4867fa666922fb47a"}
{"tick":6289,"sha":"e25cfca4614ead8ca9597536c721bc846724e78ce3b038d7471713f0c9dd01a2"}
{"tick":6290,"sha":"455ae3ff1ab16dbc7fad182fb61a7b44345d88683593b97fad9386312cd2dcf4"}
{"tick":6291,"sha":"f18dcf1fc0540af7aa3391ff6f792970b4e83cf76e0e2908d4707ed93d7074ff"}
{"tick":6292,"sha":"31518fe57b440a23442a4d351ca319da7f72fb36ba43c805f025fd7f380ba53d"}
{"tick":6293,"sha":"0c8689faafdc0341b2fbcbc9797ff3136cf33b79ffd35e3e69e6f39877dd6033"}
{"tick":6294,"sha":"4e769d6b43a872c8aeb5d097c9418dbaae88db43568b399086b2801572d26c2b"}
{"tick":6295,"sha":"878dd8ba71f7a5915aec0aae0ab2706f2aeff4bf38dbca1f1670eb82bbbd21cb"}
```
