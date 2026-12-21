// One cold page per file: production singleton, authored press schedule and live step/draw.
// Only transport, decoding and Web Audio are fake. No loader demand or direct replies.
import { afterEach, expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type SpokenLine } from "../../src/core/world";
import { priceInStacks } from "../../src/shop/catalog";
import { SHOP_GAGS } from "../../src/shop/gags";
import { sound } from "../../src/sound";
import { FakeGain, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { LINE, MOMENT, SHOP_EVENT } from "../../src/talk/data";
import { coldPage } from "../purchase-speech/cold";

afterEach(() => { sound.standUp(); vi.unstubAllGlobals(); });

const words = (s: string) => s.trim().replace(/\s+/g, " ");

export function paid(item: "tonic" | "boombox" | "camera", gag: string, ids: string[]) {
  it("links payment to live answers: " + gag, async () => {
    const { advance, audio, decoded, hz } = await coldPage(sound);
    const night = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true,
      autoplay: false, captions: true, gag });
    night.setSource({ name: "scripted", at: t => stillInputs(t, config) });
    const w = night.engine.world;
    const initial = { ...w.shop.hair };
    const stages = new Map<string, { uid: string; tick: number }>();
    const moments = [...new Set(["buy." + item, gag])].map(event => ({
      event, moment: MOMENT.get(SHOP_EVENT.get(event)!.moment!)!,
    }));
    const answers = moments.flatMap(({ event, moment }) => moment.entries.map(({ id, speaker, kind }) => ({
      id, speaker, kind, event, moment: moment.id, count: sound.lineTiming(id)?.words.length,
    })));
    expect(answers.map(a => a.id)).toEqual(ids);
    const choices: (SpokenLine & { draw: number; state: string })[] = [];
    const captions: { id: string; speaker: string; text: string; from: number; to: number; placed: boolean }[] = [];
    const starts: { id: string; draw: number; scheduled: number; offset: number; connected: boolean;
      gain: number; pans: { model: string; at: number[] }[]; mouth?: number[] }[] = [];
    let seen = 0;
    while (w.tick < SHOP_GAGS[gag].seconds * hz) {
      await advance();
      night.engine.step(1);
      for (const stage of ["orders", "held", "bought"] as const) {
        const row = w.shop[stage].find(o => o.item === item);
        if (row && !stages.has(stage)) stages.set(stage, { uid: row.uid, tick: w.tick });
      }
      for (const line of w.talk.started) {
        if (moments.some(m => m.moment.id === line.momentId) || ids.includes(line.lineId))
          choices.push({ ...line, draw: w.tick, state: sound.parts().loader!.fileState(line.lineId) });
      }
      for (const c of w.ui.captions) {
        if (!ids.includes(c.lineId)) continue;
        const prior = captions.find(p => p.id === c.lineId && p.from === c.fromTick);
        if (prior) {
          if (c.place) prior.placed = true;
        } else captions.push({ id: c.lineId, speaker: c.speaker, text: words(c.text),
          from: c.fromTick, to: c.toTick, placed: !!c.place });
      }
      audio.currentTime = w.tick / hz;
      sound.system.draw?.(w, { tick: w.tick, seed: w.seed, frame: -1, shutter: 0, next: null,
        tier: "rough", diagnostic: "none", captions: true });
      await settle(80);
      for (; seen < audio.starts.length; seen++) {
        const s = audio.starts[seen], file = s.buffer && decoded.get(s.buffer);
        const id = ids.find(i => file === "voice/" + i);
        if (!id) continue;
        const choice = choices.find(c => c.lineId === id);
        const mouth = choice && w.men?.[choice.speaker]?.headDrawn?.mouth;
        const pans = audio.made.filter((p): p is FakePanner => p instanceof FakePanner && s.reaches(p));
        starts.push({ id, draw: w.tick, scheduled: Math.round(s.started!.when * hz), offset: s.started!.offset,
          connected: s.reaches(audio.destination) && s.stopped === null, gain: (s.outputs[0] as FakeGain)?.gain?.value,
          pans: pans.map(p => ({ model: p.panningModel, at: p.at })), mouth: mouth && [...mouth] });
      }
    }
    const events = night.set.game.night()!.events;
    const payment = events.filter(e => e.kind === "money_spent");
    const sent = night.set.shop.dispatchedEvents();
    const refused = night.set.shop.refusedPresses();
    const plays = w.sound.events.filter(e => ids.includes(e.id) && e.action === "play");
    const notes = night.set.talk.talk()!.takeNotes().filter(n => moments.some(m => m.moment.id === n.moment));
    console.log("MEASURED FakeAudio", JSON.stringify({ gag, notes, tick: w.tick, initial, hair: w.shop.hair,
      stages: Object.fromEntries(stages), payment, sent, refused, answers, choices, captions, plays, starts }));
    expect(refused).toEqual([]);
    const stacks = priceInStacks(item);
    expect(payment).toMatchObject([{ what: item, stacks, dollars: stacks * config.game.stackValue, to: "house" }]);
    expect([...stages.keys()]).toEqual(["orders", "held", "bought"]);
    expect(new Set([...stages.values()].map(s => s.uid)).size).toBe(1);
    expect(w.shop.bought).toMatchObject([{ item, uid: stages.get("orders")!.uid }]);
    if (gag === "use.tonic.grow.sal") {
      expect(initial.salBald).toBe(true);
      expect(w.shop.hair).toMatchObject({ ...initial, salBald: false });
    } else expect(w.shop.hair).toEqual(initial);
    // B369 (tests/talk.ahead.test.ts): play during Donnie's purchase drops Sal's
    // unanswered tail. Require the actual reason, and the inverse on buy alone.
    if (gag === "use.boombox.play") {
      const use = sent.find(e => e.event === gag)!;
      expect(choices[0].startTick).toBeLessThan(use.dispatchedTick);
      expect(use.dispatchedTick).toBeLessThan(choices[0].endTick);
      expect(choices[1].startTick).toBeGreaterThanOrEqual(choices[0].endTick);
      expect(notes.some(n => n.moment === "G3.m16" &&
        n.note.includes("(G3.m17) went ahead of the rest of it: dropped for the night"))).toBe(true);
      expect(choices.map(c => c.lineId)).toEqual(["G3.17", "G3.19", "G3.20", "G3.21"]);
      expect([...captions, ...plays, ...starts].filter(x => x.id === "G3.18")).toEqual([]);
    } else {
      expect(choices.map(c => c.lineId)).toEqual(ids);
      if (gag === "buy.boombox") expect(sent.some(e => e.event === "use.boombox.play")).toBe(false);
    }
    for (const a of answers) {
      const { id, event, moment, speaker, kind } = a;
      const dispatch = sent.filter(e => e.event === event);
      expect(dispatch, id).toMatchObject([{ moment }]);
      const { dispatchedTick, givenTick } = dispatch[0];
      expect(givenTick).toBe(dispatchedTick + 1);
      expect(events.filter(e => e.kind === "thing_done" && e.name === event), id)
        .toMatchObject([{ happenedTick: dispatchedTick }]);
      if (gag === "use.boombox.play" && id === "G3.18") continue;
      const c = choices.find(l => l.lineId === id)!;
      expect(c, id).toMatchObject({ speaker, what: kind, momentId: moment, setOffTick: dispatchedTick, state: "loaded" });
      expect(c.notLoaded, id).toBeFalsy();
      expect(plays.filter(p => p.id === id), id).toMatchObject([{ tick: c.startTick,
        source: speaker + ".mouth", key: "line:" + speaker, offsetTicks: 0 }]);
      const onset = starts.filter(s => s.id === id);
      expect(onset, id).toMatchObject([{ draw: c.draw, scheduled: c.draw, offset: 0, connected: true }]);
      expect(onset[0].gain, id).toBeGreaterThan(0);
      expect(onset[0].mouth, id).toHaveLength(3);
      expect(onset[0].pans, id).toEqual([{ model: "HRTF", at: onset[0].mouth }]);
      const shown = captions.filter(p => p.id === id);
      if (kind === "cue") {
        expect(a.count).toBe(0);
        expect(shown).toEqual([]);
      } else {
        expect(a.count, id).toBeGreaterThan(0);
        const first = sound.lineTiming(id)!.words[0].start;
        expect(shown[0].from, id).toBe(c.startTick + Math.round(first * hz));
        expect(shown.map(p => p.text).join(" "), id).toBe(words(LINE.get(id)!.spoken));
        for (const p of shown) {
          expect(p, id).toMatchObject({ speaker, placed: true });
          expect(p.from).toBeGreaterThanOrEqual(c.startTick);
          expect(p.to).toBeLessThanOrEqual(c.endTick);
        }
      }
    }
  }, 120000);
}
