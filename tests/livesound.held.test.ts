// THE TWO HELD ROWS (kit/12-SOUND.md, section 4): tape.load and rocket.launch are rows of the list
// (sound/sounds.json) that ship no file, and each "stays silent in the game until the manager
// answers". What src/sound does when a unit asks for such a row: the log writes the row as for any
// other (src/sound/log.ts, `sounding`: the id is on the list; src/sound/manifest.ts,
// `bookFromManifest`: a sound with no shipped file keeps the planner's count), and the live player
// starts nothing for it and counts it (src/sound/player.ts, `pieceOf` and `begin`: `stats.unknown`).
// No error, no fetch, nothing started. Nobody here can hear: these tests say what was started.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type SoundEvent, type World } from "../src/core/world";
import { bookFromManifest, createSound, readManifest, SOUND, sounding, unknownSoundIds, useBook } from "../src/sound/index";
import { FakeAudio, FakeSource, settle } from "../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite } from "../src/sound/testing/night";

const HELD = ["tape.load", "rocket.launch"];
const row = (r: Partial<SoundEvent> & Pick<SoundEvent, "id" | "kind">): SoundEvent => ({ tick: 1, action: "play", at: [0.4, 0.9, -0.2], source: null, gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0, ...r }) as SoundEvent;

describe("a row of the list with no shipped file (tape.load, rocket.launch)", () => {
  it("both are rows of the list", () => {
    for (const id of HELD) expect(SOUND.has(id), id).toBe(true);
  });
  it("the log writes the row, with the planner's own pieces and with the list that ships: the night's log does not change when the file comes", () => {
    const shipped = bookFromManifest(readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8"))).manifest);
    try {
      for (const id of HELD) {
        useBook(null);
        const planned = emptyWorld(config, 1, "capture");
        const a = sounding(planned, ctxOf(7), { id, force: 0.5 });
        useBook(shipped);
        const live = emptyWorld(config, 1, "capture");
        const b = sounding(live, ctxOf(7), { id, force: 0.5 });
        expect(a, id).not.toBeNull();
        expect(b, id).not.toBeNull();
        expect(planned.sound.events).toHaveLength(1);
        expect(JSON.stringify(live.sound.events)).toBe(JSON.stringify(planned.sound.events));
        expect(unknownSoundIds()).not.toContain(id);
      }
    } finally {
      useBook(null);
    }
  });
  it("the live player starts nothing for it and counts it: silent, counted in stats.unknown, no error, and the row beside it plays", async () => {
    // A site that ships every sound of the list but the two.
    const site = madeUpSite({ sounds: [...SOUND.keys()].filter((id) => !HELD.includes(id)) });
    const audio = new FakeAudio();
    const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
    await sound.prepare();
    await sound.parts().loader?.idle();
    sound.sitDown();
    await settle();
    const player = sound.parts().player;
    const before = player?.stats();
    const sources = () => audio.made.filter((n) => n instanceof FakeSource).length;
    const madeBefore = sources();
    const world = { tick: 2, hands: { head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] } }, things: { list: [] }, sound: { events: [...HELD.map((id) => row({ id, kind: "sound" })), row({ id: "cards.deal", kind: "sound" })] } } as unknown as World;
    expect(() => player?.sync(world)).not.toThrow();
    await settle();
    const after = player?.stats();
    expect((after?.unknown ?? 0) - (before?.unknown ?? 0)).toBe(HELD.length); // counted
    expect((after?.started ?? 0) - (before?.started ?? 0)).toBe(1); // cards.deal alone
    expect(sources() - madeBefore).toBe(1); // nothing was started for the two
    expect(after?.notLoaded).toBe(before?.notLoaded); // not held as a file that failed to load
    expect(after?.waitingForFile).toBe(before?.waitingForFile); // and not waited for
    for (const id of HELD) expect(sound.parts().loader?.fileState(id, 0), id).toBe("absent");
  });
});
