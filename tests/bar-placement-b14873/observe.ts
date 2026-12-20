// Observe the historical LIFE harness's own calls, never substitute an answer.
// Both kinds are non-flat and neither is a home-return kind. Check the ordinary
// standing outlines, their 5 mm margin and the two low cards on a private copy.
import { vi } from "vitest";
import * as queries from "../../src/scenes/table/queries";
import { standingFor, LAY_CLEAR_M, LET_GO } from "../../src/scenes/table/letgo";
import { footprintOf, depthBetween, gapBetween } from "../../src/scenes/table/landing";
import { kindOf, yawOf, qLying } from "../../src/scenes/table/kinds";
import { deepInCard, gapToCard } from "../../src/scenes/table/things";
import { TABLE, type Flat } from "../../src/scenes/table/layout";
import type { Thing } from "../../src/core/world";
import { tablePort } from "../../src/hands/table-port";

// The LIFE check asks directly before mouse-up. Record the separate live
// request through the hand port as well, including submillimetre differences.
const port = tablePort as Required<Pick<typeof tablePort, "freePlace">>;
const handQuery = port.freePlace;
vi.spyOn(port, "freePlace").mockImplementation((world, id, at) => {
  const answer = handQuery(world, id, at);
  if (id === "beer_bottle.0" || id === "bottle_opener")
    console.log("MOUSE", JSON.stringify({ tick:world.tick, id, at, answer }));
  return answer;
});

const real = queries.freePlaceNear;
const seen = new Set<string>();
vi.spyOn(queries, "freePlaceNear").mockImplementation((slice, id, at, room = 0, tally) => {
  const answer = real(slice, id, at, room, tally);
  const key = JSON.stringify([id, at, room]);
  if (answer && !seen.has(key) &&
      ((id === "beer_bottle.0" && at[0] === -.15 && at[1] === .38) ||
       (id === "bottle_opener" && at[0] === -.025 && at[1] === .405))) {
    seen.add(key);
    inspect(structuredClone(slice.list), id, at, answer, room);
  }
  return answer;
});

function inspect(list: Thing[], id: string, at: readonly number[], answer: Flat, room: number) {
  const t = list.find(g => g.id === id)!;
  const yaw = yawOf(t.q);
  const laid: Thing = { ...t, p: [0, TABLE.feltY, 0], q: qLying(yaw), data: { ...t.data, tip: false } };
  const row = queries.fanRowOutline();
  const { standing, low, every } = standingFor(list, new Set([id]), [row], room, true);
  const kind = kindOf(t.kind);
  const vertices = footprintOf(laid);
  const radius = Math.max(...vertices.map(([x,z]) => Math.hypot(x,z)));
  const clear = LAY_CLEAR_M + room - 1e-9;
  const extent = Math.round(Math.hypot(at[0]-answer[0], at[1]-answer[1])*1000);
  const near = standing.filter(b => Math.hypot(b.c[0]-at[0], b.c[1]-at[1]) <= radius+b.r+clear+extent/1000);
  const points = vertices.map((): Flat => [0,0]);
  function measure(x: number, z: number, details = false) {
    laid.p[0] = x;
    laid.p[2] = z;
    let edge: number = TABLE.feltRadius;
    for (let i=0; i<vertices.length; ++i) {
      const p = points[i];
      p[0] = x + vertices[i][0];
      p[1] = z + vertices[i][1];
      edge = Math.min(edge, TABLE.feltRadius - Math.sqrt(p[0]*p[0]+p[1]*p[1]));
    }
    const gaps: Record<string,number> = {};
    if (details) gaps.edge = edge*1000;
    else if (edge < room + LET_GO.edgeM) return "felt edge";
    for (const b of near) {
      const dx = b.c[0]-x, dz = b.c[1]-z;
      if (!details && dx*dx+dz*dz > (b.r+radius+clear)**2) continue;
      const gap = gapBetween(points,b.poly);
      if (details) gaps[b.what] = 1000*(gap || -depthBetween(points,b.poly));
      else if (gap < clear) return b.what;
    }
    for (const i of low) {
      const g = every[i];
      const gap = gapToCard(g,laid,kind,x,z);
      if (details) gaps[g.id] = 1000*gap;
      else if (gap < clear && deepInCard(g,g.p[0],g.p[2],laid,kind,x,z,clear)>0) return g.id;
    }
    if (details) return Object.entries(gaps).sort((a,b)=>a[1]-b[1]).slice(0,6);
    return null;
  }
  // No skip discs, angular pruning, target substitution or motion. Count
  // first blockers, not all collisions, up to the first admissible sample.
  const barred: Record<string,number> = {};
  let first: Flat | null = null;
  outer: for (let mm=1; mm<=extent; mm++) {
    const d = mm/1000, n = Math.ceil(2*Math.PI*d/.001);
    for (let i=0; i<n; i++) {
      const angle = 2*Math.PI*i/n;
      const x = at[0]+d*Math.cos(angle), z = at[1]+d*Math.sin(angle);
      const why = measure(x,z);
      if (typeof why !== "string") { first = [x,z]; break outer; }
      barred[why] = (barred[why] ?? 0)+1;
    }
  }
  console.log("PLACEMENT", JSON.stringify({
    id, at, room, answer, yaw, dimensions:kind.size, row, extent, first, barred,
    requestedMm:measure(at[0],at[1],true), answerMm:measure(...answer,true),
  }));
}
