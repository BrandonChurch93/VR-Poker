# B3771 (2): the unit pins of the row's want, in tests/livesound.demand.test.ts.
root='/home/user/workspace/VR-Poker/'
p=root+'tests/livesound.demand.test.ts'; s=open(p).read()
old='import { createPlayer } from "../src/sound/player";'
assert s.count(old)==1
s=s.replace(old,'import { createPlayer, laterLinesOfRow } from "../src/sound/player";')
anchor='describe("a sound asked for before its file is here", () => {'
assert s.count(anchor)==1
new='''describe("a row's later lines are asked for at the row's start (the lead's B3771 (2))", () => {
  it("names the later lines by the row's own play: a sequence the lines after it, a pick the lines that answer, a who those and the other men's", () => {
    // E1.m01 is a sequence of 13 lines: after its second, the eleven behind it, in the file's order.
    expect(laterLinesOfRow("E1.m01", "E1.02").slice(0, 3)).toEqual(["E1.03", "E1.04", "E1.05"]);
    expect(laterLinesOfRow("E1.m01", "E1.02")).not.toContain("E1.01");
    // D4.m01 is a pick: D4.03 answers D4.05; D4.02 is another pick and is not asked for.
    expect(laterLinesOfRow("D4.m01", "D4.05")).toEqual(["D4.03"]);
    // A6.m03 is a who (Call): after Sal's, the other two men's own lines.
    expect(laterLinesOfRow("A6.m03", "A6.29")).toEqual(["A6.34", "A6.38", "A6.39", "A6.43"]);
    expect(laterLinesOfRow("no.such.row", "E1.01")).toEqual([]);
  });

  it("while the row's first line is speaking its next line is decoded, a line of no row is not, and the next line starts on its own tick, not held", async () => {
    const seconds = 2;
    const site = madeUpSite({ sounds: ["bed.room_tone"], lines: ["E1.01", "E1.02", "A1.01"], music: [], lineSeconds: seconds });
    const audio = new FakeAudio();
    // No room for a decoded line at load: every line is fetched and waits for a want, as a night's later lines do.
    const loader = createLoader({ fetchBytes: site.fetchBytes, decode: (b) => audio.decodeAudioData(b), log: () => {}, now: () => 0 }, { decodedLinesMb: 0, decodedLineBytesPerSecond: audio.sampleRate * 4 });
    loader.begin();
    await settle();
    expect([loader.fileState("E1.01"), loader.fileState("E1.02"), loader.fileState("A1.01")]).toEqual(["fetched", "fetched", "fetched"]);
    const hz = config.clock.tickHz;
    const player = createPlayer({ audio, loader, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
    await player.resume();
    const events: SoundEvent[] = [];
    const spoken = (id: string, speaker: string, start: number) => ({ lineId: id, speaker, what: "line", startTick: start, endTick: start + seconds * hz, cutTick: null, momentId: "E1.m01" });
    const talk = { started: [] as unknown[], speaking: [] as unknown[], coming: [] };
    const world = { tick: 1, sound: { events }, talk, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
    let now = 2;
    const to = (tick: number) => {
      for (; now < tick; now++) audio.advance(1 / hz);
      (world as { tick: number }).tick = tick;
      player.sync(world);
    };
    const said = (tick: number, id: string, man: string): SoundEvent => ({ tick, id, kind: "line", action: "play", take: 0, key: `line:${man}`, source: `${man}.mouth`, at: [0, 1.2, -0.6], gain: 1, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0 });
    // Donnie says the row's first line on tick 1. The row's first line is held as before: the talk tells of it on its tick.
    events.push(said(1, "E1.01", "Donnie"));
    talk.speaking = [spoken("E1.01", "Donnie", 1)];
    to(2);
    await settle();
    expect([loader.fileState("E1.01"), loader.fileState("E1.02"), loader.fileState("A1.01")]).toEqual(["loaded", "loaded", "fetched"]);
    to(3);
    expect(player.stats().started).toBe(1);
    // Sal answers on the tick the first line ends by the night: his line is decoded, and starts on that read.
    const next = 1 + seconds * hz;
    events.push(said(next, "E1.02", "Sal"));
    talk.speaking = [spoken("E1.02", "Sal", next)];
    to(next + 1);
    expect([player.stats().started, player.stats().waitingForFile, player.stats().notLoaded, player.stats().late]).toEqual([2, 0, 0, 0]);
    expect(audio.starts[1].started?.offset).toBe(0);
  });
});

'''
s=s.replace(anchor,new+anchor)
open(p,'w').write(s)
