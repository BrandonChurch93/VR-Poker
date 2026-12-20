import { describe, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { loadStudy, studySlot, studyViews } from "../../src/capture/studies";
// @ts-expect-error The CLI's existing key table is plain JavaScript.
import { KEY_VIEWS } from "../../tools/lib/keyimages-plan.mjs";

// Only lifetime is under test here; no renderer, camera or model is substituted on the page.
type Handle = Awaited<ReturnType<typeof loadStudy>>;
const handle = () => ({ dispose: vi.fn() } as unknown as Handle);
const base = "https://example.invalid/nested/";

describe("capture study preparation", () => {
  it("registers exactly the nine non-camera key views, leaving H5 alone", async () => {
    const keys = ["P1", "P2", "P3", "F1", "F2", "F3", "L", "H3", "H4"];
    expect(studyViews).toEqual(keys.map(k => KEY_VIEWS[k]));
    expect(KEY_VIEWS.H5).toBe("hands.seat");
    const load = vi.fn(loadStudy);
    const slot = studySlot(load, config, base);
    for (const name of ["hands.seat", "room.v1", "sal.close", "unknown.sheet", "hands.h5"]) {
      await expect(slot.prepare(name, "rough")).rejects.toThrow("Not a study");
    }
    expect(load).not.toHaveBeenCalled();
  });

  it("shares an in-flight load, rejects wrong name/tier, and disposes on switch and shutdown", async () => {
    const load = vi.fn(async () => handle());
    const slot = studySlot(load, config, base);
    const ready = slot.prepare("sal.sheet", "preview");
    expect(() => slot.get("sal.sheet", "preview")).toThrow("prepareStudy");
    await Promise.all([ready, slot.prepare("sal.sheet", "preview")]);
    await slot.prepare("sal.sheet", "preview");
    expect(load).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledWith("sal.sheet", config, "preview", base);
    const first = slot.get("sal.sheet", "preview");
    expect(() => slot.get("sal.faces", "preview")).toThrow("not ready");
    expect(() => slot.get("sal.sheet", "film")).toThrow("not ready");
    await slot.prepare("sal.sheet", "film");
    expect(first.dispose).toHaveBeenCalledTimes(1);
    const second = slot.get("sal.sheet", "film");
    slot.clear();
    slot.clear();
    expect(second.dispose).toHaveBeenCalledTimes(1);
    expect(() => slot.get("sal.sheet", "film")).toThrow("not ready");
  });

  it("disposes a late result without dislodging a newer study", async () => {
    let finish!: (result: Handle) => void;
    const late = handle(), current = handle();
    const slot = studySlot(async name => name === "men.lineup"
      ? new Promise<Handle>(resolve => { finish = resolve; }) : current, config, base);
    const older = slot.prepare("men.lineup", "film");
    await slot.prepare("hands.h3", "film");
    finish(late);
    await expect(older).rejects.toThrow("superseded");
    expect(late.dispose).toHaveBeenCalledTimes(1);
    expect(slot.get("hands.h3", "film")).toBe(current);
    expect(current.dispose).not.toHaveBeenCalled();
  });

  it("never serves an old study after a model load fails and permits a fresh request", async () => {
    const load = vi.fn(async () => handle());
    const slot = studySlot(load, config, base);
    await slot.prepare("hands.h3", "rough");
    load.mockRejectedValueOnce(new Error("missing model"));
    await expect(slot.prepare("hands.h4", "rough")).rejects.toThrow(/hands.h4.*missing model/);
    for (const name of ["hands.h3", "hands.h4"]) expect(() => slot.get(name, "rough")).toThrow("not ready");
    await slot.prepare("hands.h4", "rough");
    expect(slot.get("hands.h4", "rough")).toBeDefined();
  });
});
