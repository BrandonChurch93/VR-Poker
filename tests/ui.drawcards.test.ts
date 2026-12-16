import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { streetOff } from "../src/scenes/room";
import { readTheList } from "../src/sound/testing/listread";
import { eyesView, overlaps, rectOfBox, rectOfPlacement } from "../src/ui/placer";
import { ui } from "../src/ui/tuning";

// Both failures had a clear plate when the words were placed. Watching the first frame alone
// misses the card paths that enter the picture while the same words are still on screen.
it.each([
  { id: "E2.04", deal: "replacements", until: 7500, street: true },
  { id: "E4.09", deal: "the first five cards after an ante", until: 82000, street: false },
  { id: "E4.09", deal: "the first five cards after an ante", until: 98000, street: true },
])("keeps $id in place and clear of $deal (street: $street)", async ({ id, until, street }) => {
  await readTheList();
  const { engine } = startNight({ preset: "night.first", seed: 1989, mode: "capture", autoplay: true });
  // Preserve the original ante regression as well as the later deal in a live street night.
  if (!street) streetOff(engine.world as World);
  const hits: number[] = [];
  let inFlight = 0, stationary = 0, changes = 0;
  let previous: string | undefined;
  let beforeDeal = 0, waiting = 0, flying = 0;
  for (let n = 0; n < until; n++) {
    const w = engine.step(1);
    const line = w.ui.captions.find((c) => c.lineId === id);
    if (!line) continue;
    const view = eyesView(engine.lastInputs!.head);
    expect(line.place).not.toBeNull();
    const plate = rectOfPlacement(view, line.place!);
    expect(plate).not.toBeNull();
    const place = line.place!.p.join(",");
    if (previous && previous !== place) changes++;
    previous = place;
    const cards = w.things.list.filter((t) => t.kind === "card" && t.owner === "You" && t.where !== "away");
    if (w.game.view?.stage === "ante" && !cards.length) beforeDeal++;
    if (cards.length === 5 && cards.every(t => t.data.path && t.where === "table")) waiting++;
    if (cards.some(t => t.where === "air")) flying++;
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
  if (id === "E4.09") {
    expect(beforeDeal).toBeGreaterThan(100);
    expect(waiting).toBeGreaterThan(0);
    expect(flying).toBeGreaterThan(0);
  }
  expect(hits).toEqual([]);
  expect(changes).toBe(0);
}, 180_000);
