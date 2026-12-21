# B15034 · Vince cannot take debris

Base 0400f69da12acf40f970f99134dcc52422129481. Code and regression 13b092db98a3949cf186053dd5837e78f02013bc.
Joined game, night.later 1987, live with hands, no autoplay. No render, headset, or claim of a mouse route. One real shop buy and debit; scripted right grip and throw, table impact with Donnie and floor break. Three subsequent anonymous stock beer actions at Vince use the production usePress input, not a physical stream or injected event. Both antes and folds use pokerKeys. The test looks directly at the resting shards via normal head inputs, checking the forward dot product, the broken-draw predicate, physical state and loose order each watched step. It turns away during hand two.

The betweenHandsMess flags in comeback.ts are bookkeeping, not the physical sweep. The table already waits for an unseen gap. The loophole was the delayed reply: an anonymous use could name a still-counted purchase, and laststep.ts allowed a scripted grip on any non-away row. That issued a take and a return for shards. The fix checks the real thing when deciding the reply, leaving the use accepted, the debris counted and the ordinary dodge available (kit/13 §§6–7). No timer, view or table changes.

## Before · 14996

Vitest 4.1.12, tests/B15034 --maxWorkers=1 --testTimeout=30000, 1 failed, 13.96 s. Excerpt:

```
WATCHED false true {"tick":8028,"pending":{"actor":"You","what":"turn"},"spent":["beer"],"trace":[[1293,"shards",[2.433392748355938,0.03,0.13787446462280667]],[3280,"before_draw",["bought.1"],null],[3281,"before_draw","away"],[6625,"none",null,["bought.1"]]],"ends":[6625],"missing":3280,"swept":3281,"gap":120,"where":"shards","events":["buy.card","buy.beer","hands.drink.donnie","hands.drink.vince","hands.drink.vince","temper.vince.2","hands.drink.vince","temper.vince.3"],"refused":[]}
AssertionError: expected [ false, true, 3280, 3281, 4 ] to deeply equal [ true, true, -1, -1, 1 ]
```

Here swept means first away, not necessarily legitimate cleanup. On the base this was forced by the take. Initial focused TS 79046 found the optional back feed absent from ShopSlice; the test now types that feed structurally. Inputs and assertions unchanged.

## After · 29438

Same test with tests/shop.vincekeeps.test.ts and tests/shop.wetglass.test.ts, same flags. Excerpts:

```
WATCHED true true {"tick":7953,"pending":{"actor":"You","what":"turn"},"spent":["beer"],"trace":[[1293,"shards",[2.433392748355938,0.03,0.13787446462280667]]],"ends":[6625],"missing":-1,"swept":-1,"gap":120,"where":"shards","events":["buy.card","buy.beer","hands.drink.donnie","hands.drink.vince","hands.drink.vince","temper.vince.2","hands.drink.vince"],"refused":[]}
UNSEEN {"tick":10916,"pending":{"actor":"Sal","what":"start_hand"},"spent":["beer"],"trace":[[1293,"shards",[2.433392748355938,0.03,0.13787446462280667]],[10914,"none","away"]],"ends":[6625,10913],"missing":-1,"swept":10914,"gap":120,"where":"away","events":["buy.card","buy.beer","hands.drink.donnie","hands.drink.vince","hands.drink.vince","temper.vince.2","hands.drink.vince"],"refused":[]}
MEASURE the take: tick 1955; away from tick 1956; hand_ended tick 5825; back tick 5825; at rest tick 5852 at (-0.151, 0.828, 0.044) on table
Test Files  3 passed (3)
Tests  14 passed (14)
Duration  45.20s
```

The last take above is the existing intact hairspray control. In the new test dodge cleared at the first hand end; after the undisturbed hand Vince cooled to 2. Only the historical paid uid remained, not a loose object. Focused strict TS 18137 exit 0:

```
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/B15034/*.ts src/shop/laststep.ts
```
