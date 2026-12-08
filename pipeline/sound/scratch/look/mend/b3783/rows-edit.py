# B3783 (2): the small rows on the wait. Tests only (row red first for the stat).
root='/home/user/workspace/VR-Poker/'
p=root+'tests/livesound.demand.test.ts'; s=open(p).read()
old='''    expect([player.stats().started, player.stats().waitingForFile, player.stats().notLoaded, player.stats().late]).toEqual([1, 1, 0, 0]);
    expect(first.stopped).toBeNull();'''
assert s.count(old)==1
s=s.replace(old,'''    // It waits for the line before it, not for a file: the two are counted apart (the lead's B3783 (2)).
    const waits = player.stats() as ReturnType<typeof player.stats> & { waitingForLine?: number };
    expect([waits.started, waits.waitingForFile, waits.waitingForLine, waits.notLoaded, waits.late]).toEqual([1, 0, 1, 0, 0]);
    expect(first.stopped).toBeNull();''')
anchor='''describe("a row's later lines are asked for at the row's start (the lead's B3771 (2))", () => {'''
assert s.count(anchor)==1
new='''describe("a line that waits for the held line before it, and gets a newer row under its key (the lead's B3783 (2))", () => {
  it("is dropped: the newer row takes its place, the dropped line never starts, late or otherwise, and nothing is counted skipped or late", async () => {
    const seconds = 2;
    const site = madeUpSite({ sounds: ["bed.room_tone"], lines: ["E1.01", "E1.02", "E1.03"], music: [], lineSeconds: seconds });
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
    const hz = config.clock.tickHz;
    const player = createPlayer({ audio, loader, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
    await player.resume();
    const events: SoundEvent[] = [];
    const world = { tick: 1, sound: { events }, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
    let now = 2;
    const to = (tick: number) => {
      for (; now < tick; now++) audio.advance(1 / hz);
      (world as { tick: number }).tick = tick;
      player.sync(world);
    };
    // Each row has its own rate, so that a started voice says which row it is.
    const said = (tick: number, id: string, rate: number): SoundEvent => ({ tick, id, kind: "line", action: "play", take: 0, key: "line:Sal", source: "Sal.mouth", at: [0, 1.2, -0.6], gain: 1, rate, loop: false, offsetTicks: 0, fadeTicks: 0 });
    // Sal's first line is held 12 ticks for its decode and runs 12 ticks behind the night.
    const lag = 12;
    events.push(said(1, "E1.01", 1));
    to(1 + lag);
    release();
    await settle();
    to(2 + lag);
    expect(player.stats().started).toBe(1);
    // His next line comes on the night's tick and waits for the held one.
    const next = 1 + seconds * hz;
    events.push(said(next, "E1.02", 0.99));
    to(next + 1);
    expect(player.stats().started).toBe(1);
    // Three ticks on a newer row comes under his key while the second still waits.
    events.push(said(next + 3, "E1.03", 0.98));
    to(next + 4);
    expect(player.stats().started).toBe(1);
    // Long after: two voices have started in all, the first and the newest; the one between never did.
    for (let tick = next + 5; tick <= next + 3 * seconds * hz; tick++) to(tick);
    const stats = player.stats();
    expect([stats.started, stats.waitingForFile, stats.notLoaded, stats.late, stats.unknown, stats.skipped.length, stats.lateRows.length]).toEqual([2, 0, 0, 0, 0, 0, 0]);
    expect(audio.starts.map((s) => s.playbackRate.value)).toEqual([1, 0.98]);
    expect(audio.starts[1].started?.offset).toBe(0);
  });
});

'''
s=s.replace(anchor,new+anchor)
open(p,'w').write(s)

p=root+'tests/livesound.player.test.ts'; s=open(p).read()
anchor='''  it("skips a sound whose file is not loaded, counts it, and goes on", async () => {'''
assert s.count(anchor)==1
new='''  // THE TAIL (the lead's B3771 (3), B3783 (1), (2)): the wait is by the held line's lag and no longer than what is
  // left of the held line. The same row on the loader and the player alone is in tests/livesound.demand.
  it("makes the same man's next line wait for a held line by its lag: held nine ticks, the next starts nine ticks behind the night at its own first sample, and is counted as waiting for a line, not for a file", async () => {
    const { audio, sound, night } = await page({ music: [] }, true, 0.3);
    const world = night(110, { lines: [{ tick: 100, speaker: "Sal", lineId: "A1.02", ticks: 90 }] });
    await settle();
    sound.system.draw?.(world, { ...live, tick: 110, frame: -1 });
    const [held] = startsOf(audio, 1.5);
    expect(held.started?.offset).toBe(0);
    const draw = (tick: number) => {
      audio.advance(1 / hz);
      (world as { tick: number }).tick = tick;
      world.talk.started = [];
      sound.system.draw?.(world, { ...live, tick, frame: -1 });
    };
    for (let tick = 111; tick < 190; tick++) draw(tick);
    // Sal's next line, on the tick the first ends by the night: the row of the first with another id and tick.
    const row = world.sound.events.find((e) => e.id === "A1.02");
    expect(row?.key).toBe("line:Sal");
    world.sound.events.push({ ...(row as NonNullable<typeof row>), tick: 190, id: "D2.01" });
    draw(190);
    type Waits = { waitingForFile: number; waitingForLine?: number };
    const waits = (): Waits => sound.parts().player?.stats() as Waits;
    expect(startsOf(audio, 1.5).length).toBe(1);
    expect([waits().waitingForFile, waits().waitingForLine]).toEqual([0, 1]);
    await settle();
    for (let tick = 191; tick < 199; tick++) draw(tick);
    // Eight ticks on it has not started and the held line has not been told to stop.
    expect(startsOf(audio, 1.5).length).toBe(1);
    expect(held.stopped).toBeNull();
    draw(199);
    const [, next] = startsOf(audio, 1.5);
    expect(next.started?.offset).toBe(0);
    expect([waits().waitingForFile, waits().waitingForLine]).toEqual([0, 0]);
    // The held line is ended by the next one no sooner than its own end.
    if (held.stopped !== null) expect((held.stopped as number) - TUNING.stopFadeSeconds).toBeGreaterThanOrEqual((held.started?.when ?? NaN) + 1.5 - 1e-9);
  });
'''
s=s.replace(anchor,new+anchor)
open(p,'w').write(s)
