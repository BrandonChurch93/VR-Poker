# B7036 (2) Probe Words, Forecast & Outer Bound — `40f717131`

Headset: UNKNOWN.

- Target: `scratch/engine-film-onepass-gated` (`40f717131`, existing `dist/` stamped `40f717131fed`), ZERO `src/` changes.
- Probe words: On `?tier=film&seed=7&sw=0` (`1280x720`, `Cache-Control: no-store`), wait for `Sit` offered, click `#sit`, wait `vrPoker.seated()` + `2 s`, drain the in-flight lobby queue with `gl.finish()`, then:
  - (A) Teardown alone: navigate the drawn page to `${baseUrl}/__blank.html` (`waitUntil: "commit"`) and time `toBlankServerReqS` and `toBlankCommitS`.
  - (B) New page alone: from `${baseUrl}/__blank.html`, navigate to `${baseUrl}/?tier=film&seed=7&sw=0` (`waitUntil: "commit"`) and time `fromBlankServerReqS` and `fromBlankCommitS`.
- Decision rule (stated first): `toBlankCommitS ~ 4–6 s` with `fromBlankCommitS < 0.5 s` names old-page teardown as the cause; `toBlankCommitS < 0.5 s` with `fromBlankCommitS ~ 4–6 s` names new-page commit as the cause.
- Forecast:
  - Wall time: `96 s` (outer bound `1.25x`: `120 s`).
  - `gl.finish()` drain: `~50–75 s`.
  - `toBlankCommitS` (teardown alone): `~3.0–7.5 s`.
  - `fromBlankCommitS` (new page commit alone): `< 1.0 s`.
