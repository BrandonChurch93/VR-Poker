import sys
p='tests/livesound.loader.test.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
rep('import { createLoader, isFirstNightLine, loadRank, statsLine, WANTED_HOLD_SECONDS } from "../src/sound/loader";',
    'import { createLoader, isFirstNightLine, loadRank, PLAYED_AHEAD, statsLine, WANTED_HOLD_SECONDS } from "../src/sound/loader";')
rep('import { FakeAudio, settle } from "../src/sound/testing/fake-audio";','import { FakeAudio, fakeFile, settle } from "../src/sound/testing/fake-audio";')
rep('const heldLine = (site: ReturnType<typeof madeUpSite>, filesPerSecond: number) => {','const heldLine = (site: Pick<ReturnType<typeof madeUpSite>, "fetchBytes">, filesPerSecond: number) => {')
rep('''  it("fetches nothing but the list and the probe before it is told to begin", async () => {''','''  it("puts the game's own sounds that a line of the code plays ahead of the first night's lines, and leaves the sounds nothing plays yet behind them (the lead's B2484 (2))", async () => {
    // A sound has no other to take its place: one that is due before its file is asked for is not heard.
    // A line has: the talk picks another (kit/02-SUBJECT.md, Progressive loading).
    const { site, loader } = make({ sounds: ["glass.clink", "catch.palm", "beads.click", "street.car_pass", "cards.deal", "menu.pick", "bed.room_tone"], lines: ["D2.01", "A1.01"], music: [] });
    loader.begin();
    await loader.idle();
    const short = site.asked.map((u) => u.replace("audio/opus/", "").replace(/\\.ogg$/, ""));
    expect(short.slice(2)).toEqual([
      "sfx/bed.room_tone.1",
      // Played by a line of the code, of rank 2 and then of rank 3.
      ...[1, 2, 3, 4, 5].map((n) => `sfx/cards.deal.${n}`),
      ...[1, 2, 3, 4].map((n) => `sfx/beads.click.${n}`),
      ...[1, 2].map((n) => `sfx/street.car_pass.${n}`),
      "voice/A1.01",
      // Nothing plays them yet (src/sound/plan.json): they keep their place after the first night's lines.
      ...[1, 2, 3].map((n) => `sfx/glass.clink.${n}`),
      ...[1, 2].map((n) => `sfx/catch.palm.${n}`),
      "voice/D2.01",
      ...site.asked.filter((u) => u.includes("menu.pick")).map((u) => u.replace("audio/opus/", "").replace(/\\.ogg$/, "")),
    ]);
    expect(short.filter((u) => u.includes("menu.pick")).length).toBeGreaterThan(0);
    // The ranks keep their numbers: what goes ahead is said beside them.
    expect(loadRank("cards.deal", "sound")).toEqual({ stage: "button", rank: 2, ahead: true });
    expect(loadRank("street.car_pass", "sound")).toEqual({ stage: "button", rank: 3, ahead: true });
    expect(loadRank("glass.clink", "sound")).toEqual({ stage: "button", rank: 2 });
    expect(loadRank("catch.palm", "sound")).toEqual({ stage: "button", rank: 3 });
  });
  it("holds as going ahead every sound of rank 2 or 3 that a line of the code plays, and beside them only the street's three (the lead's B2484 (2))", () => {
    // "Plays today" is not read here from the code: src/sound/plan.json holds an entry for every row of the
    // game's own that no line of the code plays, and src/sound/testing/played.mjs --check holds it to the code.
    const rows = (JSON.parse(readFileSync("sound/sounds.json", "utf8")) as { sounds: { id: string; group: string; order: number }[] }).sounds;
    const planned = new Set((JSON.parse(readFileSync("src/sound/plan.json", "utf8")) as { entries: { id: string }[] }).entries.map((e) => e.id));
    const own = rows.filter((r) => r.group !== "shop" && r.order >= 2);
    expect(own.length).toBe(82);
    const played = own.filter((r) => !planned.has(r.id)).map((r) => r.id);
    expect(played.length).toBeGreaterThan(0);
    for (const id of played) expect(PLAYED_AHEAD, id).toContain(id);
    // The street's three are the room's by the lead's B234 and are played on the street's builder's branch
    // (653b3870), which is not in this tree yet: they go ahead by name. Once his code is here they are
    // "played" above and this line still holds.
    const beside = PLAYED_AHEAD.filter((id) => !played.includes(id));
    for (const id of beside) expect(["street.car_pass", "street.horn_far", "street.siren_pass"], id).toContain(id);
    for (const id of ["street.car_pass", "street.horn_far", "street.siren_pass"]) expect(PLAYED_AHEAD, id).toContain(id);
    expect(new Set(PLAYED_AHEAD).size).toBe(PLAYED_AHEAD.length);
    for (const id of PLAYED_AHEAD) {
      expect([2, 3], id).toContain(loadRank(id, "sound").rank);
      expect(loadRank(id, "sound").ahead, id).toBe(true);
    }
  });
  it("asks for every file of a played sound of rank 2 or 3 before the first line: on the list as it ships, on a line held to 0.35 files a second, the last of them is asked for 137,143 ms after the first file (the lead's B2484 (2))", async () => {
    // The list as it ships (public/audio/manifest.json), with made bytes of each file's own length.
    const text = readFileSync("public/audio/manifest.json", "utf8");
    const list = JSON.parse(text) as { sets: { first: { probe: string } }; items: Record<string, { kind: string; pieces: { file: string; seconds: number }[] }> };
    const byFile = new Map<string, { kind: string; seconds: number }>();
    for (const item of Object.values(list.items)) for (const p of item.pieces) byFile.set(p.file, { kind: item.kind, seconds: p.seconds });
    const site = {
      fetchBytes: async (url: string): Promise<ArrayBuffer | null> => {
        if (url.endsWith("manifest.json")) return new TextEncoder().encode(text).buffer as ArrayBuffer;
        const name = url.replace(/^audio\\/[^/]+\\//, "").replace(/\\.[a-z0-9]+$/, "");
        if (name === list.sets.first.probe) return fakeFile("opus", 0.25, 1);
        const f = byFile.get(name);
        return f ? fakeFile("opus", f.seconds, f.kind === "line" ? 1 : 2) : null;
      },
    };
    const line = heldLine(site, 0.35);
    const order: string[] = [];
    const askedMs = new Map<string, number>();
    const audio = new FakeAudio();
    const loader = createLoader(
      {
        fetchBytes: (url) => {
          const name = url.replace(/^audio\\/[^/]+\\//, "").replace(/\\.[a-z0-9]+$/, "");
          if (byFile.has(name)) {
            order.push(name);
            askedMs.set(name, line.ms());
          }
          return line.fetchBytes(url);
        },
        decode: (b) => audio.decodeAudioData(b),
        log: () => {},
        now: () => 0,
      },
      { decodedLineBytesPerSecond: audio.sampleRate * 4 },
    );
    loader.begin();
    await settle();
    const inQueue = [...byFile.values()].filter((f) => f.kind !== "music").length;
    for (let i = 0; i < inQueue; i++) await line.carry(1);
    await loader.idle();
    expect(order.length).toBe(inQueue);
    const ahead = PLAYED_AHEAD.flatMap((id) => list.items[id].pieces.map((p) => p.file));
    const beds = Object.entries(list.items).filter(([id, item]) => loadRank(id, item.kind).rank === 0).flatMap(([, item]) => item.pieces).length;
    expect([beds, ahead.length]).toEqual([8, 44]);
    const place = (file: string) => order.indexOf(file) + 1;
    const last = ahead.reduce((a, b) => (place(a) > place(b) ? a : b));
    // The time of the last of them, from the first file's asking, at 0.35 files a second from the first file
    // on. Before the mend: 1,728,571 ms (its place was 609 of 906).
    expect(Math.round(askedMs.get(last) as number)).toBe(137143);
    expect(place(last)).toBe(52);
    expect(place(order.find((f) => f.startsWith("voice/")) as string)).toBe(53);
    // What the street's builder measured on the page in the sandbox (his Report 12): 239 audio requests by
    // the seat, 79 s after the page was opened, and 16 to 24 files a minute after it; his four files were
    // asked for 996 to 1,009 s after the page was opened. Here they are the 44th to the 47th file, and every
    // played sound's file is inside the 239, the list and the probe counted with them.
    expect(["sfx/street.car_pass.1", "sfx/street.car_pass.2", "sfx/street.horn_far.1", "sfx/street.siren_pass.1"].map(place)).toEqual([44, 45, 46, 47]);
    expect(place(last) + 2).toBeLessThanOrEqual(239);
    // Nothing is lost: every file of the list but the music's comes in the end.
    expect(loader.stats().waiting).toBe(0);
  });
  it("fetches nothing but the list and the probe before it is told to begin", async () => {''')
open(p,'w').write(s); print('row applied')
