import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { viewerSound } from "../src/faces/viewer-sound";
import { canFetchLooseAudio, fetchPackedAudio } from "../src/core/packs";

vi.mock("../src/core/packs", () => ({ canFetchLooseAudio: vi.fn(), fetchPackedAudio: vi.fn() }));
const packed = vi.mocked(fetchPackedAudio);
const loose = vi.mocked(canFetchLooseAudio);
const manifest = {
  sets: { opus: { dir: "opus", ext: "ogg" }, mp3: { dir: "mp3", ext: "mp3" } },
  items: { first: { pieces: [{ file: "voice/first" }] }, next: { pieces: [{ file: "voice/next" }] } },
};
const play = vi.fn<() => Promise<void>>();
let created: FakeAudio[];
let blobs: string[];
let released: string[];
class FakeAudio {
  onended: (() => void) | null = null;
  pause = vi.fn();
  play = play;
  constructor(readonly src: string) { created.push(this); }
}

beforeEach(() => {
  created = [];
  released = [];
  blobs = [];
  vi.stubGlobal("fetch", vi.fn(async () => ({ json: async () => manifest })));
  vi.stubGlobal("Audio", FakeAudio);
  vi.spyOn(URL, "createObjectURL").mockImplementation(b => "blob:" + blobs.push((b as Blob).type));
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(url => { released.push(url); });
  packed.mockReset().mockResolvedValue(new ArrayBuffer(5));
  loose.mockReset().mockResolvedValue(false);
  play.mockReset().mockResolvedValue(undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("A single voice in the face viewer", () => {
  it("falls back to packed MP3 after the first decoder rejects and frees each URL just once", async () => {
    const v = viewerSound("./");
    play.mockRejectedValueOnce(new Error("unsupported codec"));
    expect(await v.play("first")).toBe("playing");
    expect(packed.mock.calls).toEqual([["./audio/opus/voice/first.ogg"], ["./audio/mp3/voice/first.mp3"]]);
    expect(loose).not.toHaveBeenCalled();
    expect(blobs).toEqual(["audio/ogg", "audio/mpeg"]);
    expect(released).toEqual(["blob:1"]);
    expect(v.audio).toBe(created[1]);
    created[1]!.onended!();
    v.stop();
    expect(released).toEqual(["blob:1", "blob:2"]);
    expect(v.audio).toBeNull();
  });

  it("does not restart an old recording whose pack arrived after a replacement", async () => {
    const v = viewerSound("/poker/");
    let finish!: (bytes: ArrayBuffer) => void;
    const waiting = new Promise<ArrayBuffer>(resolve => { finish = resolve; });
    let started!: () => void;
    const fetching = new Promise<void>(resolve => { started = resolve; });
    packed.mockImplementationOnce(() => { started(); return waiting; });
    const old = v.play("first");
    await fetching;
    expect(await v.play("next")).toBe("playing");
    finish(new ArrayBuffer(9));
    expect(await old).toBe("cancelled");
    expect(v.audio).toBe(created[0]);
    expect(play).toHaveBeenCalledTimes(1);
    expect(released).toEqual([]);
    v.stop();
    expect(created[0]!.pause).toHaveBeenCalledOnce();
    expect(released).toEqual(["blob:1"]);
  });

  it("does not fall through to a second decoder or stop the new line after a cancelled play rejects", async () => {
    const v = viewerSound("./");
    let reject!: (err: Error) => void;
    const pending = new Promise<void>((_, r) => { reject = r; });
    let started!: () => void;
    const playing = new Promise<void>(resolve => { started = resolve; });
    play.mockImplementationOnce(() => { started(); return pending; });
    const old = v.play("first");
    await playing;
    const oldEnd = created[0]!.onended!;
    expect(await v.play("next")).toBe("playing");
    oldEnd();
    reject(new Error("interrupted by pause"));
    expect(await old).toBe("cancelled");
    expect(packed).toHaveBeenCalledTimes(2);
    expect(created[0]!.pause).toHaveBeenCalledOnce();
    expect(v.audio).toBe(created[1]);
    expect(released).toEqual(["blob:1"]);
    v.stop();
    expect(released).toEqual(["blob:1", "blob:2"]);
  });

  it("keeps missing compact rows silent, and standalone rows playable as loose files", async () => {
    const v = viewerSound("/poker/");
    packed.mockResolvedValue(null);
    expect(await v.play("first")).toBe("silent");
    expect(created).toHaveLength(0);
    loose.mockResolvedValue(true);
    expect(await v.play("next")).toBe("playing");
    expect(created[0]!.src).toBe("/poker/audio/opus/voice/next.ogg");
    expect(await v.play("missing")).toBe("silent");
    expect(created[0]!.pause).toHaveBeenCalledOnce();
    expect(v.audio).toBeNull();
    expect(released).toEqual([]);
  });
});
