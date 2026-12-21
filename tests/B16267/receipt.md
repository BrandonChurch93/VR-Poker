# B16267 — settled physical row, one returned ten

Base bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd. Reproducer ac17b50cb6105df207262ee20b676712f22e5566. Red proof 092f4aaf95eb3b5e6f75e22e794ff4a3b96aca9e. Code c521ee4f69f042eacaba0cb380694af01b2f4fa4 from the reproducer, changing only the reported everHeld label in the original live test. The table checks the row before discard, without setting a shortcut or changing ownership of held cards.

Final start 3 (360 s estimate, 720 s limit). One serial run, no retries. Archived pins matched 15/15 immediately before each command. Lock unchanged.

| Command | Free bytes | Wall seconds | Result |
|---|---:|---:|---|
| ./node_modules/.bin/vitest run tests/B16267 tests/B16251 tests/B15549 tests/hands.moves.test.ts tests/table.refusedhome.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose | 7280005120 | 136.429 | exit 0, 95/95 across seven files, see serial.log |
| ./node_modules/.bin/tsc --noEmit | 7279947776 | 9.483 | exit 0, no output |

Live night.later seed 1987, emulated tracked Touch inputs, 9,746 frames. Same refused stack.You.18 at 5886, release 6001, physical five-card fold 6079 after 72 settled ticks, no X. Same camera debit $40 at 6157. Sal took .17, .16, .15 at 6280 and now .18 at 6580, leaving zero. Serve 6815, delivery 7403, one bought.4 camera receipt 7404 and matching item. Next prompt 8125, kept_keys at 9565. Final $0, all seat and pot counts agree, no refund, debt, held price, queue or referee problems.

The boundary tests include 21 rejection cases and one exact-deadline return. The existing X pair and no-X rejection remain unchanged. This does not cover a split fan, another round or a different prompt as a positive receipt. Serial output has trailing whitespace removed and working path normalized.
