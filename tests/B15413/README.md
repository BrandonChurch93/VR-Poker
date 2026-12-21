# B15413 — split pot and outstanding price at Leave

AC f6fdca817b6a8c29deebf067d539de736fc5ca35, tree 5fb50ff8b67f7ee1cadb6fd81ea5c6fda63f98e5.
Test SHA256 dedd03cac5a0988d5439f0b85e01782d2a51bcaf57a8adc9d4a9959d04e6f639.
Only this test and receipt added. No further starts.

The split in tests/table.leaveaward.test.ts has no sale. B15326 at
cabee9612e4908669920a43fcf123987eff6040c leaves before the player's
ante. No joined receipt found in the available history.

Unit engine, full systems in capture mode with local sound list, page-only
live keeper to carry memory. No controller, UI timing or browser claim.
Stock seed 299101, no deck or ledger edits, no autoplay or named presses.
At each player prompt after 90 ticks: ante, call or check, stand pat, show.
After pot_ended: pick up card, Buy it again, lighter, Buy, put down.
Leave via legal move on the first tick with the price held. Sit again with
the same keeper and seed through the next player ante.

## Start ledger, December 20 2026 MT

Git inventory before the test existed: sparse-checkout add rejected the
--no-cone option; added the folder pattern in existing non-cone mode.
Both Vitest starts had 13,482,487,808 free bytes and the same test hash.
Estimate 60 s, outer timeout 120 s.

    timeout -k 2s 120s node_modules/.bin/vitest run tests/B15413/settlement.test.ts --maxWorkers=1 --no-color --reporter=verbose --no-cache

1. 20:48:28 startup failed, exit 1, no cases: vite.config.ts reported
   BLOCKED: Missing local picture objects. Use a full Git clone.
2. 20:48:52–20:49:07 job 70041, VRPOKER_REFERENCE_COPY set to the
   existing external verified copy (realpath ../out/verified), exit 0.
   Vitest 4.1.12 unit 1 file, 1 test passed, 8923 ms, 12.94 s total.

## Captured events

Order requested at 7472, uid bought.1. At 7561 Sal still had push_pot
pending and the shop held one lighter stack. The game and felt finished
with 21 player stacks and one odd stack in the pot. The seat had $180
before the order, $170 after the debit, $210 after the $30 share and
$10 refund. The night end repeated the result without paying it again.
Next player ante at world 329: night 2, $200, no purchase, held order,
loose purchase, outstanding spend or refund.

~~~json
{"leave":7561,"log":[{"kind":"pot_ended","endedBy":"showdown","keysHand":false,"winners":["Donnie","You"],"potStacks":7,"potDollars":70,"shares":{"Donnie":3,"You":3},"oddStacksLeft":1,"putInStacks":{"Donnie":2,"You":2,"Vince":1,"Sal":2},"lostAtTheEnd":["Sal"],"tie":"exact","lastBetOrRaiseBy":"Donnie","lastBetOrRaiseCalled":true,"winnerKind":"high_card","winnerStrength":"weak","winnerWasBluffing":true,"tick":7471,"hand":1},{"kind":"money_spent","to":"house","stacks":1,"dollars":10,"what":"lighter","tick":7560,"hand":1},{"kind":"pot_pushed","to":["Donnie","You"],"tick":7561,"hand":1},{"kind":"player_left","dollars":210,"midHand":false,"givenBack":10,"tick":7561,"hand":1},{"kind":"night_ended","reason":"left","handsPlayed":0,"playerDollars":210,"givenBack":10,"tick":8333,"hand":1}],"refunds":[{"uid":"bought.1","item":"lighter","stacks":1,"dollars":10,"tick":7562,"phase":"taking_payment"}]}
~~~
