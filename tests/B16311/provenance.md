# B16311 review extracts

These two JSON arrays contain only saved numeric line measurements and the timing review, not audio, captions or face assets. The [method and table](README.md) at commit `05ee5083d2cd3204c4eacda7ac851901f7f26042` have SHA-256 `408cefa722546f250ffc2bffa4175ccb7c680fd3259256b0af0c7fee61c70ded`.

- [lines.json](lines.json) SHA-256 `6a17cf4a862b2c8ff2787854aa14f9cfab3cd4ea50dbe813f7aca4f47e6d4d23`. Complete line objects in record order from [B16289](https://github.com/BrandonChurch93/VR-Poker/blob/69bdd25dd53eaefbdf7fbc5b5ab670dae53ff045/tests/B16289/README.md) mix record SHA-256 `d468dca6eedc10dfb733c8e225b1c89226220a703d466169044dbf9f6aa2d398` at game commit `a5cafe3f5b4ae578cb8ac774efe3182dc63be3f2`. Verified compact JSON equality to `[.stats.lines[] | select(.overRestDb != null)]`; only three null pre-roll lines omitted.
- [windows.json](windows.json) SHA-256 `456bb13c14c18ee7c60ccbee2d54873997aad99b0c08d05f578e6b8aa6921328`. Machine-readable transcription of the 37 review rows. Each ID, start, dB and miss count matched the source line. Each interval lasts 0.4 s from the stated start. Repeated plays remain separate. IYA and NB are the radio IDs abbreviated as in the table. Values in ms are rounded. The 134 other misses lack timestamps; nothing was synthesized for them.

To recover the counts and the seven review candidates, from this directory:

```sh
jq '[length, (map(.blocks)|add), (map(.blocks-.blocksAtOrOver)|add)]' lines.json
jq '[.[] | select(.wordMs >= 200) | .id]' windows.json
```

Results: 44 lines, 1,009 windows, 171 below 10 dB. E1.21, D4.05, C6.01, A1.10, A3.10, A8.01 and A1.06 have at least 200 ms of timed words in their saved minimum. This is not an audibility test.
