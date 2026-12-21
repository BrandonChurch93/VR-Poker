# B15665 | Headset lobby, red baseline

AW 525ae34f190d14f99b693bdf905e750771befa46 plus only the new suite at c9d86dc301578968e39c9554558d029f8ca5fa28. No product edit. The test uses the real page module with synthetic Page, DOM, frame queue and device events. It checks DOM text and behavior, not layout, real headset support, actual session creation, or the deployed game.

One invocation, 5,802,315,776 bytes free beforehand. Verified the external out/ copy through prepareReferences with VRPOKER_REFERENCE_COPY set and lazy Git fetching off. Node v20.20.2, Vitest 4.1.12:

    NO_COLOR=1 timeout 50s node_modules/.bin/vitest run tests/page.headset-hint-b15665.test.ts --project unit --maxWorkers=1 --retry=0 --reporter=verbose

Exit 1, 517 ms. [Raw red output](red.txt): 11 failed and 13 passed out of 24. All 12 misses were soft status-text assertions:

- Explicit top denial was blank both pending and after a positive support answer.
- Missing or unreadable API, rejected support, narrow headset and allowed frame lacked the fallback.
- Latest negative answer lacked the fallback before and after the obsolete positive answer.
- The farewell lacked the appended fallback. The lobby after session end and the newly ready seat also lacked it.

No failed click, support-count, focus, loading guard, existing frame warning, link count, refusal, failure state or shutdown assertion. The soft assertions allow the controls to continue even when text is missing. No second start.

SHA-256:

- tests/page.headset-hint-b15665.test.ts: 5e561e5394ae95faf61c95498699484cfd28cbf4eaa437117bf19a0148469700
- red.txt: f1b8c11b5909ebddb9ea65b83078d6c808d650b02b32e2184a4895f04d5d552e
