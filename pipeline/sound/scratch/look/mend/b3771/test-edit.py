p='tests/livesound.heldlines.test.ts'; s=open(p).read()
def rep(s,a,b,n=1):
    assert s.count(a)==n,(a[:60],s.count(a)); return s.replace(a,b)
s=rep(s,'''// decode times 7, 1 and 5 held lines of the three nights lost sound over -45 dB, and 48, 20 and 39 at four
// times those times''','''// decode times 6, 1 and 5 held lines of the three nights lost sound over -45 dB, and 48, 20 and 40 at four
// times those times''')
s=rep(s,'''// What is real and what is made up in the nights:''','''// THE SECOND ROW (the lead's B3771 (3)): a held line runs behind the night, and the same man's next line starts
// on the night's tick and ends it: the held line's tail is cut by its lag. Over the same nights and decode
// times, 0 samples over -45 dB of a held line's file lie in the part that the same man's next line cuts (from
// the place the voice is told to end, to the file's end; the voice fades over the player's 0.05 s from that
// place). Before the trial the night itself cut 1.7 to 6.7 ms there, all under -85 dB. A stop row is the
// night's own cut and is not counted.
//
// What is real and what is made up in the nights:''')
s=rep(s,'''describe("a held line of a night is played from its own first sample (B3745 (2))", () => {''','''type Run = { factor: number; held: Held[]; never: { id: string }[]; rows: { key: string | null; readAt: number; stop?: boolean; id: string }[] };
type Held = { id: string; tick: number; key: string | null; readAt: number; offsetTicks: number; intoSeconds: number; seconds: number | null; when: number; stopAt: number | null; heldTicks: number };
// One night for each seed, run once and read by both rows.
const nights = new Map<number, Promise<Run[]>>();
const nightOf = (seed: number): Promise<Run[]> => {
  let n = nights.get(seed);
  if (!n) {
    n = heldNight({ startNight, createLoader, createPlayer, FakeAudio, settle, config, clock, TUNING, radioAt }, seed, FACTORS) as Promise<Run[]>;
    nights.set(seed, n);
  }
  return n;
};
/** The samples over -45 dB of a held line's file in the part the same man's next line cuts; 0 where it plays to its end or a stop row ends it. */
const cutTail = (r: Run, h: Held): { cutMs: number; samplesOver: number; by: string } | null => {
  if (h.seconds === null || h.stopAt === null) return null;
  const left = h.seconds - h.offsetTicks / clock.tickHz - h.intoSeconds - (h.stopAt - TUNING.stopFadeSeconds - h.when);
  if (left <= 1e-9) return null;
  const next = r.rows.find((x) => x.key === h.key && x.readAt > h.readAt);
  if (!next || next.stop) return null;
  const s = samplesOf(h.id);
  let over = 0;
  for (let i = Math.max(0, s.length - Math.round(left * RATE)); i < s.length; i++) if (Math.abs(s[i]) > LINE) over++;
  return { cutMs: Math.round(left * 10000) / 10, samplesOver: over, by: next.id };
};

describe("a held line of a night is played from its own first sample (B3745 (2))", () => {''')
s=rep(s,'''        const runs = await heldNight({ startNight, createLoader, createPlayer, FakeAudio, settle, config, clock, TUNING, radioAt }, seed, FACTORS);
''','''        const runs = await nightOf(seed);
''')
s=rep(s,'''      240_000,
    );
  }
});
''','''      240_000,
    );
    it(
      `seed ${seed}: at decode times x1, x4 and x10 the same man's next line cuts no sample over -45 dB off a held line's end (B3771 (3))`,
      async () => {
        const runs = await nightOf(seed);
        for (const r of runs) {
          const said = `seed ${seed}, decode x${r.factor}`;
          const cut = r.held.map((h) => ({ id: h.id, tick: h.tick, lagTicks: h.heldTicks, ...cutTail(r, h) })).filter((c) => (c.samplesOver ?? 0) > 0);
          const total = cut.reduce((n, c) => n + (c.samplesOver ?? 0), 0);
          expect(total, `${said}: ${cut.length} held lines lose samples over -45 dB at their end to the same man's next line: ${JSON.stringify(cut.slice(0, 3))}`).toBe(0);
        }
      },
      240_000,
    );
  }
});
''')
open(p,'w').write(s)
