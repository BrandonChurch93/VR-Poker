p='tests/livesound.demand.test.ts'; s=open(p).read()
a='''    expect(intoMs).toBe(0);
    expect(behindMs).toBe(500);
  });
});
'''
assert s.count(a)==1
b='''    expect(intoMs).toBe(0);
    expect(behindMs).toBe(500);
  });
  // The lead's B3771 (3), on the trial of B3745 (2). Before it the next line started on the night's tick and ended
  // the held line 12 ticks (200 ms) before its own end. If the trial is taken back, this row goes with it.
  it("the same man's next line waits by the held line's lag: held 12 ticks, the line plays to its own end and the next starts 12 ticks behind the night, at its own first sample", async () => {
    const seconds = 2;
    const site = madeUpSite({ sounds: ["bed.room_tone"], lines: ["E1.01", "E1.02"], music: [], lineSeconds: seconds });
    const audio = new FakeAudio();
    let release: () => void = () => {};
    const gate = new Promise<void>((r) => (release = r));
    const isALine = (b: ArrayBuffer) => new TextDecoder().decode(new Uint8Array(b)).split(" ")[2] === String(seconds);
    const loader = createLoader(
      {
        fetchBytes: site.fetchBytes,
        decode: async (b) => {
          if (isALine(b)) await gate;
          return audio.decodeAudioData(b);
        },
        log: () => {},
        now: () => 0,
      },
      { decodedLineBytesPerSecond: audio.sampleRate * 4 },
    );
    loader.begin();
    await settle();
    expect([loader.fileState("E1.01"), loader.fileState("E1.02")]).toEqual(["fetched", "fetched"]);
    const hz = config.clock.tickHz;
    const player = createPlayer({ audio, loader, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
    await player.resume();
    const events: SoundEvent[] = [];
    const world = { tick: 1, sound: { events }, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
    // The made-up clock goes with the night: one tick of it for each tick of the night.
    let now = 2;
    const to = (tick: number) => {
      for (; now < tick; now++) audio.advance(1 / hz);
      (world as { tick: number }).tick = tick;
      player.sync(world);
    };
    const said = (tick: number, id: string): SoundEvent => ({ tick, id, kind: "line", action: "play", take: 0, key: "line:Sal", source: "Sal.mouth", at: [0, 1.2, -0.6], gain: 1, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0 });
    // Sal says the first line on tick 1; its decode lands 12 ticks later: it starts at its top, 12 ticks behind.
    events.push(said(1, "E1.01"));
    to(2);
    expect([player.stats().started, player.stats().waitingForFile]).toEqual([0, 1]);
    const lag = 12;
    to(1 + lag);
    release();
    await settle();
    expect([loader.fileState("E1.01"), loader.fileState("E1.02")]).toEqual(["loaded", "loaded"]);
    to(2 + lag);
    expect(player.stats().started).toBe(1);
    const first = audio.starts[0];
    expect(first.started?.offset).toBe(0);
    const ownEnd = (first.started?.when ?? NaN) + seconds;
    // The night says his next line on the tick the first one ends by the night: 120 ticks after tick 1.
    const next = 1 + seconds * hz;
    events.push(said(next, "E1.02"));
    to(next + 1);
    // On time by the night, and decoded: it is not started, and the held line is not told to stop.
    expect([player.stats().started, player.stats().waitingForFile, player.stats().notLoaded, player.stats().late]).toEqual([1, 1, 0, 0]);
    expect(first.stopped).toBeNull();
    to(next + lag);
    expect(player.stats().started).toBe(1);
    to(next + 1 + lag);
    expect([player.stats().started, player.stats().waitingForFile, player.stats().notLoaded, player.stats().late]).toEqual([2, 0, 0, 0]);
    const second = audio.starts[1];
    expect(second.started?.offset).toBe(0);
    expect(Math.round(((second.started?.when ?? NaN) - (next - 1) / hz) * 1000)).toBe(Math.round((lag / hz) * 1000));
    // The held line was let play to its own end: where it is told to stop at all, its fade begins no sooner.
    if (first.stopped !== null) expect((first.stopped as number) - TUNING.stopFadeSeconds).toBeGreaterThanOrEqual(ownEnd - 1e-9);
    // A third line that comes after a gap as long as the lag starts on the night's tick: the lag is taken up.
    const third = next + seconds * hz + lag;
    events.push(said(third, "E1.01"));
    to(third + 1);
    expect(player.stats().started).toBe(3);
    expect(audio.starts[2].started?.offset).toBe(0);
    expect(second.stopped === null || (second.stopped as number) - TUNING.stopFadeSeconds >= (second.started?.when ?? NaN) + seconds - 1e-9).toBe(true);
  });
});
'''
s=s.replace(a,b); open(p,'w').write(s)
