// The page clock is in milliseconds. LoaderDeps.now can have a different origin and can be paused.
import { afterEach, describe, expect, it, vi } from "vitest";
import { createLoader, PackedAudioUnavailable } from "../src/sound/loader";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";

const song = "radio.apero_hour";
const room = "bed.room_tone";
const rig = async (failures: number, withRoom = false, declined = false) => {
  const site = madeUpSite({ sounds: withRoom ? [room] : [], music: [song], lines: [] });
  const audio = new FakeAudio();
  const time = { seconds: 100, ms: 18000 };
  vi.spyOn(performance, "now").mockImplementation(() => time.ms);
  const asks: string[] = [];
  let songs = 0;
  const loader = createLoader({
    now: () => time.seconds,
    log: () => {},
    decode: (b) => audio.decodeAudioData(b),
    async fetchBytes(url) {
      if (url.includes("/music/")) {
        asks.push(song);
        if (++songs <= failures) throw Object.assign(new PackedAudioUnavailable("pack down"), {
          retryAtMs: time.ms + 4000, noRequest: declined,
        });
      } else if (url.includes("/sfx/")) {
        asks.push(room);
        if (asks.length === 1) throw new Error("room interrupted");
      }
      return site.fetchBytes(url);
    },
  });
  loader.begin();
  await loader.idle();
  const want = async (seconds: number, ms: number) => {
    Object.assign(time, { seconds, ms });
    loader.want([song]);
    await settle();
    await loader.idle();
  };
  await want(100, 18000);
  return { loader, asks, time, want };
};

afterEach(() => { vi.restoreAllMocks(); });

describe("the pack wait and the file budget", () => {
  it("holds the shared retry slot for a real pack failure, then lets the wanted music go first", async () => {
    const { asks, loader, want } = await rig(1, true);
    await want(101, 19000);
    await want(103.999, 21999);
    expect(asks).toEqual([room, song]);
    await want(104, 22000);
    expect(asks).toEqual([room, song, song, room]);
    expect(loader.fileState(song)).toBe("loaded");
    expect(loader.fileState(room)).toBe("loaded");
  });

  it("does not reserve the pack wait for a refusal that made no request", async () => {
    const { asks, loader, want } = await rig(1, true, true);
    await want(101, 19000);
    expect(asks).toEqual([room, song, room]);
    expect(loader.stats().failedAsks).toBe(1);
    await want(105, 21999);
    loader.buffer(song);
    await loader.demand(song);
    expect(asks).toEqual([room, song, room]);
    await want(105, 22000);
    expect(asks).toEqual([room, song, room, song]);
    expect(loader.fileState(song)).toBe("loaded");
  });

  it("renews the file budget once on return but keeps its shelf entry until its pack is ready", async () => {
    const { asks, loader, want, time } = await rig(3);
    await want(104, 22000);
    await want(108, 26000);
    expect(loader.fileState(song)).toBe("failed");
    loader.broughtBack();
    loader.broughtBack();
    await settle();
    expect(asks).toEqual([song, song, song]);
    expect(loader.stats().onShelf).toBe(1);
    time.seconds = 200;
    time.ms = 29999;
    await loader.demand(song);
    await want(200, 29999);
    expect(asks).toHaveLength(3);
    expect(loader.stats().onShelf).toBe(1);
    await want(200, 30000);
    expect(asks).toHaveLength(4);
    expect(loader.stats().onShelf).toBe(0);
    expect(loader.fileState(song)).toBe("loaded");
    expect(loader.stats().failedAsks).toBe(3);
  });
});
