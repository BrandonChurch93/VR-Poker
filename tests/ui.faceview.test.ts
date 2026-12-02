// The page side of ?mode=face (kit/14-FACES.md, section 9; kit/REQUESTS.md, row 3): the address, the
// call of the viewer by its signature, and the switch that turns the mode on when the viewer's file is
// in the tree. The viewer itself is the face player's and has its own tests.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { LINE } from "../src/talk/data";
import { FACE_MEN, faceViewerLoader, headPlace, mountFace, readFaceAsk, type FaceViewerAsk } from "../src/ui/faceview";

const speakerOf = (id: string) => LINE.get(id)?.speaker ?? null;

describe("?mode=face, the page side", () => {
  it("reads the man, the row and stepped or smooth from the address", () => {
    expect(readFaceAsk("?mode=face&man=Vince&line=D1.79&stepped=0", "D1.79", speakerOf)).toEqual({ man: "Vince", lineId: "D1.79", stepped: false, notes: [] });
    expect(readFaceAsk("?mode=face&man=donnie&stepped=1", null, speakerOf)).toEqual({ man: "Donnie", lineId: null, stepped: true, notes: [] });
  });

  it("with no man named it shows the row's own speaker, with no row Sal, and stepped", () => {
    expect(LINE.get("A6.79")!.speaker).toBe("Donnie");
    expect(readFaceAsk("?mode=face&line=A6.79", "A6.79", speakerOf)).toEqual({ man: "Donnie", lineId: "A6.79", stepped: true, notes: [] });
    expect(readFaceAsk("?mode=face", null, speakerOf)).toEqual({ man: "Sal", lineId: null, stepped: true, notes: [] });
  });

  it("repairs a bad man and a bad stepped with one sentence each and never fails", () => {
    const ask = readFaceAsk("?mode=face&man=Bob&stepped=maybe", null, speakerOf);
    expect({ man: ask.man, stepped: ask.stepped }).toEqual({ man: "Sal", stepped: true });
    expect(ask.notes).toEqual(["VR Poker: man=Bob is not Sal, Vince or Donnie; Sal is shown.", "VR Poker: stepped=maybe is not 0 or 1; the row is shown stepped."]);
  });

  it("mounts the viewer with the six fields of its signature and the head file's place, waits for it, and hands back its dispose", async () => {
    const seen: FaceViewerAsk[] = [];
    const order: string[] = [];
    const container = { id: "faces" } as unknown as HTMLElement;
    const viewer = await mountFace(
      async () => ({
        mountFaceViewer: (ask) => {
          seen.push(ask);
          return { ready: Promise.resolve().then(() => void order.push("ready")), dispose: () => void order.push("disposed") };
        },
      }),
      { container, config, man: "Sal", lineId: "D1.79", stepped: true, url: "/VR-Poker/" },
    );
    order.push("mounted");
    viewer.dispose();
    expect(seen.length).toBe(1);
    expect(Object.keys(seen[0]).sort()).toEqual(["config", "container", "headUrl", "lineId", "man", "stepped", "url"]);
    const { headUrl, ...rest } = seen[0];
    expect(rest).toEqual({ container, config, man: "Sal", lineId: "D1.79", stepped: true, url: "/VR-Poker/" });
    // The kit's place (kit/14, section 3; ruling B91): public/assets/men/<man>-head.film.glb and .rough.glb.
    expect(FACE_MEN.map((man) => headUrl?.(man))).toEqual(["/VR-Poker/assets/men/sal-head", "/VR-Poker/assets/men/vince-head", "/VR-Poker/assets/men/donnie-head"]);
    expect(headPlace("/site")("Sal")).toBe("/site/assets/men/sal-head");
    expect(order).toEqual(["ready", "mounted", "disposed"]);
  });

  it("is switched on exactly when src/faces/viewer.ts is in the tree, and then finds mountFaceViewer in it", async () => {
    const there = existsSync("src/faces/viewer.ts");
    const load = faceViewerLoader();
    expect(load !== null).toBe(there);
    if (load) expect(typeof (await load()).mountFaceViewer).toBe("function");
  });
});
