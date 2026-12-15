// A still asked at a view the page does not name is refused, never drawn from another view under the asked name:
// the page's `still` falls back to the player's eyes for a name it does not know (src/capture/api.ts).
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the tools
import { viewRefusal } from "../tools/lib/stillview.mjs";

const game = ["room.v1", "room.v2", "room.v3", "table.top", "table.player"];

describe("the view of a still", () => {
  it("a view the page names is drawn", () => {
    expect(viewRefusal("room.v1", game)).toBeNull();
    expect(viewRefusal("table.top", game)).toBeNull();
  });
  it("the player's eyes are always a view", () => {
    expect(viewRefusal("eyes", game)).toBeNull();
    expect(viewRefusal("eyes", [])).toBeNull();
  });
  it("a fixed test view of the kit that the page does not name is refused, with the views it does name", () => {
    for (const v of ["sal.seat", "hands.seat", "vince.seat", "donnie.seat", "shop.things"]) {
      const r: string | null = viewRefusal(v, game);
      expect(r).toContain(`no view named ${v}`);
      expect(r).toContain("room.v1, room.v2, room.v3, table.top, table.player");
      expect(r).toContain("eyes");
    }
  });
  it("a page that names no view refuses every name but the eyes", () => {
    expect(viewRefusal("room.v1", [])).toContain("names no view");
    expect(viewRefusal("room.v1", undefined)).toContain("names no view");
  });
});
