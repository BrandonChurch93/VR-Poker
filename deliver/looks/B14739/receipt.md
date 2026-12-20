# B14739 · Original one-glass night tests

Tested commit `a951fb86ba51bd598e413539e071c51be9aacb1d` (tree `691e1e0860863055c7cf556c6d96b478d4bc8a5a`). This evidence branch contains no changes to the tested game.

- Tests tree: `81abce203bc571a8a88f3df4777cc37696b97e7d`
- Source tree: `57cf58933ba5a1042c6d51df0a7e07a8dcc0eca1`
- Men's assets tree: `6e058b53f86ef6042cb16dca6e057697a6d1b2fc`
- Audio tree: `f836bde3864a0230baf0af5b24b7d79bc5e03f7d`
- Reference tree: `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`

Node v20.20.2, Vitest 4.1.12, pinned packages via `npm ci --ignore-scripts --no-fund --no-audit`. The first six invocations stopped before collection because sparse checkout lacked local picture objects. The stock verifier accepted a separate export of the reference tree under out/ via VRPOKER_REFERENCE_COPY. No test, pin or limit changed.

One command per file: `npm test -- tests/join.oneglass.<tier>.<seed>.test.ts`. Two concurrent lanes, film and rough, each in order 9, 5, 2. Each log is unedited combined stdout and stderr.

| Tier | Seed | Verdict | Vitest duration | Test time | Ticks |
| --- | ---: | --- | ---: | ---: | ---: |
| film | 9 | FAIL: timeout | 676.49 s | 671.45 s | 144248 |
| rough | 9 | FAIL: timeout | 640.19 s | 635.03 s | 144248 |
| film | 5 | PASS | 444.72 s | 439.86 s | 98836 |
| rough | 5 | PASS | 411.87 s | 407.18 s | 98836 |
| film | 2 | PASS | 312.87 s | 308.36 s | 71057 |
| rough | 2 | PASS | 292.87 s | 288.24 s | 71057 |

Final count: 4 passed, 2 failed, 0 not started. Both seed 9 logs report exactly one glass at each place on every tick, no duplicate or out-of-range fan, and no hidden face turned to the eye. The synchronous night walk finished before Vitest reported `Error: Test timed out in 600000ms.` at join.oneglass.walk.ts:390:7. These are two failures, not passes.

## SHA-256 of logs

```
fd274775dcf0613620eb8bda65565e482dc42286d6fae9198f2eb51dd85f6f61  film.2.log
54da839ea4cf9c472503ffbc5f76139b74ae9a7f24de5abe22f415a6a8fc5a76  film.5.log
eabaf02bc99714ef29340a11c07c312583835af9a8013dc8140b12da9bb12efd  film.9.log
8fd8c0d2c420591c8345515e904ab549a26253f8f9a1bbb573a5c8c7229a3d09  rough.2.log
775ae0bb2d0de18a63bd2e2c5f5f2103f77a71f7ca5cd1611799ba6a208ac0f7  rough.5.log
a8771bb6e29fed30a1098169aa74893ab80f2e21d79dd243b582f98a4be39a32  rough.9.log
```

## SHA-256 of original tests and shared helper

```
b1f51d766aad308f88403acfecfe9eca71ec52b40b1fde2b42345728185ea2d9  tests/join.oneglass.film.2.test.ts
71c02b362a880074a1809692db0710f72bc4cb85ece722ba363c49a8955fe0c0  tests/join.oneglass.film.5.test.ts
ffac071c2765a41a709aa7ab80efca93b0ed41d46955076dbb1e836855833636  tests/join.oneglass.film.9.test.ts
a46203481a8eedc86f16a5439c2f5acfb54b9f2fdbca91d05ed79149b56ae100  tests/join.oneglass.rough.2.test.ts
9b152e00491a9f0f0bee4d253211a111facf0cfac56c0fe2bad41ac62c6bbfe9  tests/join.oneglass.rough.5.test.ts
cff75ea0505c4e4180a3f2938e7dd94c38b27ace7eccb52b19e9f7e2db8fe755  tests/join.oneglass.rough.9.test.ts
e7d7d189e9f7d4ab9e9e0dbae87b71ef25367aa6a5ff74cf241bd4f5df31044b  tests/join.oneglass.walk.ts
```
