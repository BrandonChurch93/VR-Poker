import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { forgetActFiles, giveActFile, WITNESS_ACTS } from "../../src/faces/acts";
import { readPerformance } from "../../src/faces/performance";
import { readTheList } from "../../src/sound/testing/listread";

// No drawing or private acceptance. Establish actual public cues and competition
// before exercising equivalent public snapshots against the opt-in audio graph.
it.runIf(process.env.B16866_EDGES === "1")("locates Sal's two public witness edges in timed nights", async () => {
  console.log((await readTheList()).said);
  for (const { id } of WITNESS_ACTS)
    giveActFile(readPerformance(JSON.parse(readFileSync("public/faces/" + id + ".json", "utf8")))!);
  try {
    for (const [seed, id] of [[1987, "F1.07"], [2, "F1.09"]] as const) {
      const e = startNight({ preset: "night.first", mode: "capture", seed, autoplay: true }).engine;
      const w = e.world, sal = w.men.Sal;
      while (w.tick < 30000 && !w.game.over && sal.witness?.id !== id) e.step(1);
      const since = w.tick;
      expect(sal.witness).toEqual({ id, since });
      const event = w.game.happenings.find(a => a.tick === since - 1 &&
        (id === "F1.07" ? a.kind === "move" && a.move === "raise" && a.raisedWhose === "Sal" : a.kind === "pot_ended"));
      expect(event).toBeDefined();
      if (id === "F1.09") expect(w.game.pending).toMatchObject({ what: "push_pot", actor: "Sal" });
      const result = w.game.view?.showdown;
      console.log("EDGE", JSON.stringify({ seed, id, since, stage: w.game.view?.stage, hand: w.game.view?.handNumber,
        action: sal.action, speaker: w.talk.speaking.map(l => l.lineId), started: w.talk.started.length,
        pending: w.game.pending?.what, mouth: sal.headDrawn?.mouth, winner: result?.winners,
        shown: result?.shown.map(x => x.seat), raise: event?.kind === "move" ? event.seat : undefined }));
      const lines = new Set<string>();
      let stopped;
      for (let age = 0; age < 90; age++) {
        if (age) e.step(1);
        if (!sal.witness || sal.witness.cut != null) stopped ??= age;
        for (const l of w.talk.speaking) lines.add(l.speaker + ":" + l.lineId + ":" + (l.startTick - since));
      }
      console.log("AFTER", JSON.stringify({ id, stopped, lines: [...lines], events: w.sound.events
        .filter(r => r.kind === "line" && r.tick >= since - 120).map(r => [r.tick - since, r.id, r.action, r.rate]) }));
    }
  } finally { forgetActFiles(); }
}, 220000);
