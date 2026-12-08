# The temporary line in the player, for a measure (never committed in src/)

For the reads of B3520 (5), B3585's self-set read and B3593, one line is added to the object
`createPlayer` returns in `src/sound/player.ts`, straight after the line `sounding: (): string[] => [...keyed.keys()].sort(),`,
and taken out again by `git checkout -- src/sound/player.ts` when the scratch test has run:

```ts
    /** TEMPORARY MEASURE, never committed. */
    voices: () => [...new Set<Voice>([...keyed.values(), ...loose])].map((v) => ({ v: v as object, id: v.row.id, key: v.row.key, source: v.row.source, tick: v.row.tick, loop: v.row.loop, kind: v.row.kind, endsAt: v.endsAt, told: (v.source as unknown as { stopped: number | null }).stopped !== null })),
```

`told` is true once the source has been told to stop. With the least fade of B3593 (2) in, a voice is told
to stop 0.05 s ahead and stays in the list until that time has passed: a count of "alive" must read `endsAt`
against the made-up clock, not `told` alone.

The scratch test that used it for every id the 125 gags ask for is `zz-scratch-shopall.test.ts.txt` beside
this note: copy it to `tests/zz-scratch-shopall.test.ts`, run it alone with `--project unit`, remove it.
The scratch test for the shop's loops alone (record `look/send/shoploops.tsv`) was removed after its run and
is not kept: it was the same test with the ids held to the list's loops and a row written per gag and id.
