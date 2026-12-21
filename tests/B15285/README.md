# B15285 — Sal's occupied dealer arm

T 8d86c9561fb9e45b6ba467c42ff5eeff66eced9d. Estimate 14 min / cap 28 min from Dec 20 19:54 MT, stop before 20:23. New state regression only, zero previous starts of this signature. First targeted Vitest invocation on T, then one unchanged invocation on the isolated candidate; estimate 30 s / cap 60 s each. No other runs planned. Disk preflight >=5 GiB per start. No renderer.

B15109, B15257 and B15262 exhausted the aimed deal-contact work. No repeat here. The paid Sal flight in 294e0745932ccb4dee0f66d05e5ddc476fc3c9ae hit at 1651 (before_draw), with the dealer already committed when the shop read him. This is NOT another aimed throw, nor evidence of visual quality. Purchase, turn progression, dealer, table response, game, talk and puppet run normally. The test supplies synthetic grip/release and a jacket result after table stepping; the shop must decide from the acting dealer, not a guessed poker stage. Smaller boundary cases use separate copies at the same input seam.

## Receipts

Both starts: `NO_COLOR=1 timeout 60s node_modules/.bin/vitest run tests/B15285/lock.test.ts --testTimeout=45000`. Test blob 90fb36742934ca23aaaf26a964482f9813b0b152 unchanged. No other gameplay starts.

- 1: 4f06fd14c6c819ede27bae92c96ee0a79eacff7e, exit 1 in 7.57 s (14 GiB free). Raw red.log, saved separately in c403f6d49fc39af50176ab2e8d28936f23f4dd16. Eight assertions failed, including the later catch, wrong sound, removal, exact lock boundary and two answers instead of one.
- 2: c5ed0d5cf27df249df228add1c2a41858f52eb3e, exit 0 in 7.98 s (13 GiB free). Raw candidate.log. No threshold or fixture edits. Logs retain Vitest's final empty line.

The deal ran from 1220 to 1508. After one $20 spend, G3.01 at 992, the injected contact at 1222 led to exactly one dispatch and +1 temper at 1223; the game and G3.04 answered at 1224 on both starts. Formerly catch.palm at 1223, 60 ticks held, 1005 away, and the empty answer from 1599 through 1706. Now darts.bounce at 1223, zero table requests, away ticks, held ticks, catch motion or delayed answer through 2227, including 296 free idle ticks after unlock. The dart settled on the table. Free idle counts are not the same (332 before); this is not proof of identical later poses, poker outcomes or full-night timing.

Both action and busy deadlines must be strictly later than the away tick. At equality, minus one, either deadline short, idle or a take with a spare left hand, the request still goes to the table. A simultaneous second id for Vince still goes to the board, not a player bull. An unstamped matching request still gets its own response. The shop slice alone was replaced by its JSON round trip after hit and after dispatch; the private game and engine remain live. No whole-engine cold restore is claimed.

For adjacent misses: the previous array is detached before new contacts. Only a pending row from the immediately preceding tick can issue a use. Only an event raised by that use creates a resolved row, so a debounced second miss cannot borrow an older event. The ordinal counts identical Sal dart stamps including earlier input moves. Only the matching ordinal on hit + 2 bypasses the answer queue. All resolved entries expire that same shop step, even if the event went unheard. This is a code-path review, not another consecutive-hit run.

Static wrapper start 1: estimate 30 s / cap 60 s, exit 1 before compilation. TypeScript 7.0.2's default export is version-only; ts.sys was absent. See static.log.

Static start 2 (native, same estimate and cap, 16 GiB free): exit 0, no diagnostics (native.log is the unmodified empty output). Four product files and the regression, no stock gate:

```sh
timeout 60s node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client src/core/world.ts src/shop/system.ts src/shop/stuck.ts src/scenes/sal/puppet/system.ts tests/B15285/lock.test.ts
```

The same event's 1.5-second throttle (src/shop/temper.ts) is unchanged. With several ids the physical outcome is per dart; an already throttled use does not issue another body receipt. Scripted requests without the shop's timestamp are not candidates for suppression. If an earlier move has the identical name, actor and timestamp, game.shopGives counts that move before inserting the shop batch. An earlier event from within that batch was already counted when the use was resolved. Vince is a different actor with an independent event. No arm is reserved for a future attempt.

For a content-only join, the test commit 4f06fd14c6c819ede27bae92c96ee0a79eacff7e has T as its parent. Take lock.test.ts from there and the four product changes only from c5ed0d5cf27df249df228add1c2a41858f52eb3e relative to its parent c403f6d49fc39af50176ab2e8d28936f23f4dd16. All raw receipts stay on the evaluation branch.
