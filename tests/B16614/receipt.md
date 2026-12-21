# B16614 joined loose firecrackers, tonic and flares

The [checked join](https://github.com/BrandonChurch93/VR-Poker/commit/ab5f6c1cc34dbb5866650f4a2404d505b29fa915) passed full typecheck, 262 unit tests and both M178 tiers. The test target was the clean parent, tree e7de4daf76655595c713f57b373e2c5bed472a5b, not this evidence-only child. No production changes, stock edits, dependency installation or retries.

| Start | Estimate / cutoff | Result |
| --- | --- | --- |
| [Setup](./setup.log) | 120 / 240 s | Exit 0. Verified remote, clean checkout, tree, lock and detached reference hashes. |
| [Full typecheck and units](./units.log) | 180 / 360 s | Both exit 0. Stock tsc --noEmit; 21/21 unit files passed, 146.23 s Vitest duration. |
| [Isolated M178](./M178.log) | 330 / 660 s | Exit 0. Two browser tests passed, 218.69 s Vitest duration. |

## Scope

The six stock shop files cover items, comeback, gags, disposal, flow3d and buying (163 tests). The singles group ran B16589 plus finite-string, crackers, loose-cracker flight, mouse-single and quarters-cap (57 tests). The other 42 tests cover tonic and flares, including B16570 and B16571; there is no tests/B16596 directory in this tree. These exercise the joined code in separate scenarios, not a simultaneous three-item controller sequence.

The B16589 baseline's [allocation importer issue](../B16589/README.md) is separate and remains open. The allocation suite was not repeated or counted here. This selection is not a whole-repo result.

M178 stock blob 2fb2084325d3d290102f5b715d45ab35b1020eef. Rough compiled/linked 142/71 with wall RGB 117/84/60 in 30.657 s. Film compiled/linked 216/108 with wall RGB 116/83/59 in 181.822 s. Both had zero shader, console shader and GL errors, six slots and a developed print drawn. The Vite deprecation warning remains in the log. These are browser checks, not physical headset or FPS measurements.

## Reproducibility

Offline npm with lock 311fe9aedbe1735f976057892739a223459a5644. Detached VRPOKER_REFERENCE_COPY tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 hashes verified. Free space exceeded 5 GiB plus 4 GiB projected growth before every stage. Unit and browser logs list inputs and exact commands. The only redaction in the combined stdout and stderr logs is the absolute workspace prefix in each Vitest banner. Original SHA-256:

- M178.log: e9f1aa47d41bbcffebefeb159073cd6fd0e476efcf6597e2f09c5780948bff25
- setup.log: ebc7fefb056766c9bce6b70d885fe3e250d7e74e36272c5d694838590e32bf9c
- units.log: 7eaf338764c8027aed8a35c12a9457bd1e738e82ccd327673713710534e5cf4b
