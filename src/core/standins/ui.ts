// STAND-IN for src/ui (slot "ui"). The real system letters the captions in the room, the watch card and
// its help. This one keeps world.ui as plain data: which caption part shows now (the timing is the talk's
// own, src/talk/captions.ts), whether the help is open, and the name of the player's hand.
import { LINE } from "../../talk/data";
import { captionParts } from "../../talk";
import { standIn } from "../parts";
import type { Caption, System } from "../world";

export const uiStandIn = (): System => ({
  name: "ui",
  slot: "ui",
  init(world) {
    for (const id of ["table.words.captions", "table.words.watch-help"]) standIn(id);
    world.ui.screen = "seated";
  },
  step(world, _inputs, tick, ctx) {
    const ui = world.ui;
    for (const press of world.hands.presses) {
      if (press === "watch.help") ui.helpOpen = !ui.helpOpen;
      if (press === "watch.up") ui.watchUp = !ui.watchUp;
    }
    const captions: Caption[] = [];
    if (ui.captionsOn) {
      for (const line of world.talk.speaking) {
        if (line.what !== "line" || (line.cutTick !== null && line.cutTick <= tick)) continue;
        const words = LINE.get(line.lineId)?.spoken ?? "";
        const part = captionParts(line.lineId, line.startTick, line.endTick, ctx.config).find((p) => p.startTick <= tick && tick < p.endTick);
        if (part) captions.push({ lineId: line.lineId, speaker: line.speaker, text: words.slice(part.from, part.to), fromTick: part.startTick, toTick: part.endTick });
      }
    }
    ui.captions = captions;
    const view = world.game.view;
    ui.handName = ui.helpOpen && view ? view.seats.You.handName : null;
    ui.screen = view?.nightOver ? "over" : "seated";
  },
});
