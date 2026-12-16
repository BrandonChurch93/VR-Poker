import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { eyesView, overlaps, rectOfBox, rectOfPlacement } from "../src/ui/placer";
import { ui } from "../src/ui/tuning";

it("keeps a spoken line visible and clear of each replacement card, even after placement", async () => {
  await readTheList();
  const { engine } = startNight({ preset: "night.first", seed: 1989, mode: "capture", autoplay: true });
  const hits: number[] = [];
  let inFlight = 0, stationary = 0, changes = 0;
  let previous: string | undefined;
  for (let n = 0; n < 7500; n++) {
    const w = engine.step(1);
    const line = w.ui.captions.find((c) => c.lineId === "E2.04");
    if (!line) continue;
    const view = eyesView(engine.lastInputs!.head);
    expect(line.place).not.toBeNull();
    const plate = rectOfPlacement(view, line.place!);
    expect(plate).not.toBeNull();
    const place = line.place!.p.join(",");
    if (previous && previous !== place) changes++;
    previous = place;
    const cards = w.things.list.filter((t) => t.kind === "card" && t.owner === "You" && t.where !== "away");
    if (cards.some((t) => t.data.path)) inFlight++;
    else stationary++;
    for (const { p: [x, y, z] } of cards) {
      const d = ui.cardPadM;
      const card = rectOfBox(view, { min: [x - d, y - d, z - d], max: [x + d, y + d, z + d] });
      if (card && overlaps(plate!, card)) hits.push(w.tick);
    }
  }
  expect(stationary).toBeGreaterThan(100);
  expect(inFlight).toBeGreaterThan(40);
  expect(hits).toEqual([]);
  expect(changes).toBe(0);
}, 90_000);
