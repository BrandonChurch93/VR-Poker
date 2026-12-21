# B15247 — A lost quarter is not a throw

Donnie used to take a lost quarter despite the shop recording no throw. A real collision alone admitted it. The guard at src/shop/coins.ts now rejects the table's explicit non-flight stamp (-1) on admission only. This preserves unstamped legacy inputs and a real claim through subsequent natural rest. No protocol changes.

## Scope

The fixture supplies loose quarters, a static seated head and controller trajectories. It runs production hands, table and shop together without a game, purchase, AI animation, headset or measured human reach. The glass control starts airborne. The other cases use controller poses, grip and trigger, not named holds or injected hit rows. See loss.test.ts for all inputs. This does not test unmarked passive impacts or validate a whole night.

A stationary opening and tracking loss both release at tick 197, collide at 209 and settle at 244. Before the fix both yield reach at 241, removal request at 305 and away with receipt at 306, even though the lost single and pair have no throw. Afterward both loss cases remain on the table without reach, request or receipt through 456. Tracked single and pair still retire; the pair elicits one throw response. Regripping before removal cancels a real claim. A free fall into the player's glass counts inGlass only.

## Machine record (2026-12-20 MST)

- Q 7594175b506ef163df656bebf353d59ac9411f7e; sparse checkout with existing clean-install dependencies, external verified reference copy. Initial test commit blocked in hook before any Vitest start (missing copy environment variable); exported the verified copy, then normal hooks passed. No bypass.
- A: 86274 at 19:43:54, 17,457,573,888 bytes free. a1c1b12480736c4e98acbbed126a31a3be0318ca (test only on Q), tree 0846614f656f209e6e3dc3e3781c682afba249a9. Exit 1, two loss cases red, four controls green; Vitest 5.42 s.
- B: 48171 at 19:44:10–20, 17,457,516,544 bytes free. 42f5bfba2c1fc21cbee7dceb62001478afda92e2 (production change only on A), tree 873edbdce95863682f19ebbdee30d4f55c584a30. Exit 0, same six cases green; Vitest 8.24 s.
- Types: 87623 at 19:44:12–22 on B, 17,457,451,008 bytes free, exit 0. Clean before and after all three jobs. Two total starts for each case. No stock game probes repeated.

Commands (pipefail, combined stdout/stderr via tee; estimates 45 s unit and 60 s types):

```sh
export VRPOKER_REFERENCE_COPY="$(realpath ../out/verified)" VRPOKER_AGENT=lost-quarter-b15247 TZ=America/Boise
timeout -s KILL 90 node_modules/.bin/vitest run --project unit tests/B15247/loss.test.ts --maxWorkers=1 --reporter=verbose --no-color
timeout -s KILL 120 npm run typecheck
```

receipts.json stores merged output as newline-split strings with checkout root replaced by <checkout>. SHA256 before path normalization:

```
dc7b3b383fb5aa7acb7ed7c9ddd52034cce219cfaa4ad44c493a6f6d470f570d  red
9d5b30080598a46deb195abfa7adb33425342ebafd65ef5cb99debd5b51ea8ff  green
898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1  types
```
