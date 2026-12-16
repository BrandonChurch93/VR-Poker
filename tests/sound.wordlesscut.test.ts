// A WORDLESS SOUND CUT SHORT, IN THE PLAYER (the lead's B8341, Dec 16, 2026: "Check an already-started take really
// stops in playback and on seek"). src/faces/wordless.ts cuts a man's wordless sound short for a line of another
// man's that nobody had booked when the sound began (seed 6: Donnie's F1.45 under Sal's call of the player's fold):
// one play row and one stop row under the key `wordless:<man>`, the stop with gain 0 and a fade of ticks. Here
// those two rows go through the live player on a made-up AudioContext (no device, no wall time):
//   PLAYBACK   the voice starts on its row and is stopped on the stop row, over the row's fade or the player's
//              least fade (TUNING.stopFadeSeconds), whichever is longer; it is out of the graph after;
//   SEEK IN    a player that first reads the log between the two rows (20 ticks into the sound) starts the held
//              line and the stop row then stops it;
//   SEEK PAST  a player that first reads the log after both rows starts nothing for them and holds nothing.
// Asserted by ticks of the made-up clock; nobody here can hear. A real headset is UNKNOWN.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { addSound, type FrameInfo, type SoundEvent, type World } from "../src/core/world";
import { CUT_FADE_SECONDS } from "../src/faces/wordless";
import { createSound } from "../src/sound/index";
import { FakeAudio, settle, type FakeBuffer } from "../src/sound/testing/fake-audio";
import { madeUpSite, stepNight } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";

const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: true };
const hz = config.clock.tickHz;
const KEY = "wordless:Donnie";
const AT: [number, number, number] = [0.9, 1.07, 0];
const FADE = Math.max(1, Math.round(CUT_FADE_SECONDS * hz));
/** The sound's own rows as src/faces/wordless.ts writes them (seed 6's numbers from the sound's start: the stop 51 ticks in). */
const BEGIN = 100, STOP = 151;
const playRow = { id: "F1.45", kind: "line", source: "Donnie.mouth", at: AT, key: KEY } as const;
const stopRow = { id: "F1.45", kind: "line", action: "stop", key: KEY, gain: 0, fadeTicks: FADE } as const;

const page = async () => {
  // A made-up site that ships the row: its file is 1.5 s there (the shipped one is 1.11 s; the length is not what is read here).
  const site = madeUpSite({ lines: ["F1.45", "A1.01"], music: [] });
  const audio = new FakeAudio();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
  await sound.prepare();
  await sound.parts().loader?.idle();
  sound.sitDown();
  await settle();
  const lines = () => audio.starts.filter((s) => Math.abs((s.buffer as FakeBuffer).duration - 1.5) < 1e-6);
  return { audio, sound, lines };
};
const row = (r: Partial<SoundEvent> & Pick<SoundEvent, "id" | "kind" | "tick">): SoundEvent => ({ action: "play", at: null, source: null, gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0, ...r }) as SoundEvent;
const worldAt = (tick: number, events: SoundEvent[]): World => ({ tick, hands: { head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] } }, things: { list: [] }, sound: { events } }) as unknown as World;

describe("a wordless sound cut short for a line nobody had booked, through the live player", () => {
  it("PLAYBACK: it starts on its play row and is stopped on its stop row, over the longer of the row's fade and the player's least; it is let go after", async () => {
    const { audio, sound, lines } = await page();
    stepNight(1987, "live", 220, {
      system: sound.system,
      quietTable: true,
      afterTick(w, tick) {
        if (tick === BEGIN) addSound(w, playRow);
        if (tick === STOP) addSound(w, stopRow);
        audio.advance(1 / hz);
        sound.system.draw?.(w, { ...live, tick, frame: -1 });
        if (tick === STOP - 1) {
          expect(lines().length, "started before the stop").toBe(1);
          expect(lines()[0]!.stopped, "not stopped before its stop row").toBeNull();
          expect(sound.parts().player?.sounding()).toContain(KEY);
        }
      },
    });
    const voices = lines();
    expect(voices.length, "one voice for the one play row").toBe(1);
    const v = voices[0]!;
    expect(v.started?.offset ?? 0, "from its own first sample").toBeCloseTo(0, 9);
    expect(v.stopped, "the stop row stopped it").not.toBeNull();
    const fade = Math.max(FADE / hz, TUNING.stopFadeSeconds);
    // The stop row is read on the draw after its tick: the source is told to stop one fade after that.
    const stoppedTicks = (v.stopped as number) * hz - (v.started?.when ?? 0) * hz;
    console.log(`MEASURED the cut in the live player: play row tick ${BEGIN}, stop row tick ${STOP} (fade ${FADE} ticks; the player's least ${TUNING.stopFadeSeconds} s); the voice ran ${stoppedTicks.toFixed(2)} ticks of the made-up clock from its start to its stop; the whole file there is ${1.5 * hz} ticks`);
    expect(stoppedTicks).toBeGreaterThanOrEqual(STOP - BEGIN);
    expect(stoppedTicks).toBeLessThanOrEqual(STOP - BEGIN + fade * hz + 2);
    expect(stoppedTicks, "short of the whole file").toBeLessThan(1.5 * hz - 20);
    expect(v.connected, "taken out of the graph").toBe(false);
    expect(sound.parts().player?.sounding()).not.toContain(KEY);
  });

  it("SEEK IN, between the two rows: the held line is started, and the stop row that follows stops it", async () => {
    const { audio, sound, lines } = await page();
    const player = sound.parts().player!;
    const events = [row({ ...playRow, tick: BEGIN })];
    player.sync(worldAt(BEGIN + 20, events));
    await settle();
    audio.advance(1 / hz);
    player.sync(worldAt(BEGIN + 21, events));
    expect(lines().length, "the line is started though the player came to it 20 ticks late").toBe(1);
    expect(lines()[0]!.stopped).toBeNull();
    expect(player.sounding()).toContain(KEY);
    events.push(row({ ...stopRow, tick: STOP }));
    audio.advance((STOP - BEGIN - 21) / hz);
    player.sync(worldAt(STOP + 1, events));
    expect(lines()[0]!.stopped, "stopped by its stop row").not.toBeNull();
    audio.advance(1);
    player.sync(worldAt(STOP + 61, events));
    expect(player.sounding()).not.toContain(KEY);
    expect(lines().length, "and never started again").toBe(1);
  });

  it("SEEK PAST both rows: nothing is started for them, nothing is held or waited for, and a line after them plays", async () => {
    const { audio, sound, lines } = await page();
    const player = sound.parts().player!;
    const before = player.stats();
    const events = [row({ ...playRow, tick: BEGIN }), row({ ...stopRow, tick: STOP }), row({ id: "A1.01", kind: "line", tick: STOP + 60, source: "Sal.mouth", at: [0, 0.93, -0.9], key: "line:Sal" })];
    player.sync(worldAt(STOP + 61, events));
    await settle();
    audio.advance(1 / hz);
    player.sync(worldAt(STOP + 62, events));
    await settle();
    const after = player.stats();
    expect(player.sounding(), "the cut sound is not sounding").not.toContain(KEY);
    expect(player.sounding(), "the line after it is").toContain("line:Sal");
    const stillOn = lines().filter((s) => s.stopped === null);
    expect(stillOn.length, "one voice left sounding: the line after").toBe(1);
    expect(after.waitingForFile, "nothing waits for a file").toBe(before.waitingForFile);
    expect(after.waitingForLine).toBe(before.waitingForLine);
    console.log(`MEASURED a seek past the cut: sources of a line's file made ${lines().length}, still sounding ${stillOn.length} (line:Sal); sounding keys [${player.sounding().join(", ")}]`);
  });
});
