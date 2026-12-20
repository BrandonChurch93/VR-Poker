import type { World } from "../../core/world";

// Only the original glass can borrow this hand. Include the approach
// and withdrawal, not just the ticks when the vessel is off the felt.
export function returningGlass(w: World, man: "Vince" | "Sal") {
  const g = w.things.list.find(t => t.id === "glass." + man);
  return g?.kind === "glass" && g.owner === man && !g.data.bought &&
    typeof g.data.glassSince === "number";
}
