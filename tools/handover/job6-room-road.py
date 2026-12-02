# Job 6 of the fifth owner: the mixer's older room road out, after join 30 (tools/HANDOVER.md, Part 5). Run once as: python3 tools/handover/job6-room-road.py . ; then delete this file in the same commit.
import sys, re
root = sys.argv[1]
def edit(path, pairs):
    p = root + "/" + path
    s = open(p).read()
    for old, new in pairs:
        assert s.count(old) == 1, (path, s.count(old), old[:90])
        s = s.replace(old, new)
    open(p, "w").write(s)

edit("tools/lib/mixer.mjs", [
 ("gainOf = gainDbOf, roomSendDb = null, room = null,", "gainOf = gainDbOf, room = null,"),
 ("""  // Without it the room is this file's older one, one channel for both ears, fed after the fall at roomSendDb.
""", """  // The mixer has no room of its own (the older one, one channel for both ears at a send, went out after join 30):
  // a mix that asks for the room and hands none throws.
"""),
 ("""  if (!room && reverb && mix.roomReverbSeconds > 0 && !Number.isFinite(roomSendDb)) throw new Error("The room needs its send: roomSendDb, the game's own TUNING.roomSendDb of src/sound/tuning.ts. It is never a number of tools/.");
""", """  if (!room && reverb && mix.roomReverbSeconds > 0) throw new Error("The room needs its two ears: `room`, the game's own roomEars of src/sound/room.ts (roomArgsOf of tools/mix.mjs). The mixer has no room of its own.");
"""),
 ("""  } else if (reverb && mix.roomReverbSeconds > 0) {
    const g = gainDb(roomSendDb) * Math.SQRT1_2;
    for (const name of names) {
      const room = reverbOf(send[name], mix.roomReverbSeconds);
      for (let n = 0; n < length; n++) {
        bus[name][0][n] += room[n] * g;
        bus[name][1][n] += room[n] * g;
      }
    }
  }
""", """  }
"""),
 ("""room: !(reverb && mix.roomReverbSeconds > 0) ? { on: false } : room ? { on: true,""", """room: !(reverb && mix.roomReverbSeconds > 0) ? { on: false } : { on: true,"""),
 ("""back: "the two ears added at 1, the same wherever the sound is; no send" } : { on: true, kind: "one channel for both ears (before M36)", feed: "each sound after its fall with distance", sendDb: roomSendDb },""", """back: "the two ears added at 1, the same wherever the sound is; no send" },"""),
])

edit("tools/mix.mjs", [
 ("""// distance, added at 1, with no send. Until then the mixer's older room stands in, one channel for both ears,
// fed at the game's TUNING.roomSendDb. Every record says which one a render used (`room.by`).
""", """// distance, added at 1, with no send. The mixer's older room (one channel for both ears, fed at a send of the
// game's tuning) went out after join 30, with the send itself: without the game's ears there is no room, and
// a mix that asks for one throws. Every record says where the room came from (`room.by`).
"""),
 (""" : "the mixer's own room of before M36 (reverbOf of tools/lib/mixer.mjs) at TUNING.roomSendDb of src/sound/tuning.ts: src/sound/room.ts gives no roomEars yet";""", """ : "no room: src/sound/room.ts gives no roomEars";"""),
 ("""/** What renderMix needs for the room: M36's two ears and the fold once the game gives them, else the old send. */""", """/** What renderMix needs for the room: M36's two ears and the fold, the game's own. It throws where the game gives none. */"""),
 ("""  if (!LIVE_ROOM) return { roomSendDb: SOUND_TUNING.roomSendDb };
""", """  if (!LIVE_ROOM) throw new Error("src/sound/room.ts gives no roomEars: the mix has no room of its own to stand in.");
"""),
 ("""  if (!LIVE_ROOM) return {
    by: ROOM_BY, seconds: mix.roomReverbSeconds, sendDb: SOUND_TUNING.roomSendDb, sendFrom: "TUNING.roomSendDb of src/sound/tuning.ts, read through tsx",
    click: CLICK, tailOverDryDb: Number(roomTailOverDryDb(mix.roomReverbSeconds, SOUND_TUNING.roomSendDb).toFixed(2)),
    how: "MEASURED: one test click mixed dry and its tail from the room alone; 10 log10 of the tail's energy over the dry click's energy",
  };
""", ""),
 ("""import { CLICK, OWN, RATE,""", """import { OWN, RATE,"""),
 (""" renderMix, roomTailOverDryDb, voicesOf,""", """ renderMix, voicesOf,"""),
 (""" * held against mix.roomTailBelowDryDb within mix.roomTailToleranceDb. Before it: CLICK of tools/lib/mixer.mjs
 * through the older room at the game's send.
""", """ * held against mix.roomTailBelowDryDb within mix.roomTailToleranceDb.
"""),
])

edit("tools/radiosampler.mjs", [
 (""" radioBandHz: SOUND_TUNING.radioBandHz, roomSendDb: SOUND_TUNING.roomSendDb, staticFadeSeconds""", """ radioBandHz: SOUND_TUNING.radioBandHz, staticFadeSeconds"""),
])

edit("tests/tools.media.test.ts", [
 ("""    expect(() => renderMix(base)).toThrow("roomSendDb");""", """    expect(() => renderMix(base)).toThrow("The room needs its two ears");"""),
 ("""    if (LIVE_ROOM) {
      // M36 (kit/addenda/010): the room is the game's two ears with no send; the one number is the game's own
      // measure, held against the config's. tests/tools.room.test.ts holds the rest.
      expect(room.sendDb).toBeUndefined();
      expect(room.ears).toBe(2);
      expect(room.askedDb).toBe(-cfg.mix.roomTailBelowDryDb);
      expect(room.holds).toBe(true);
    } else {
      expect(room.sendDb).toBe(SOUND_TUNING.roomSendDb);
      expect(room.click).toEqual(CLICK);
      expect(room.tailOverDryDb).toBeCloseTo(roomTailOverDryDb(cfg.mix.roomReverbSeconds, SOUND_TUNING.roomSendDb), 1);
    }
""", """    // M36 (kit/addenda/010): the room is the game's two ears with no send; the one number is the game's own
    // measure, held against the config's. tests/tools.room.test.ts holds the rest. The mixer's older room, at
    // a send of the game's tuning, went out after join 30.
    expect(LIVE_ROOM).toBe(true);
    expect(room.sendDb).toBeUndefined();
    expect(room.ears).toBe(2);
    expect(room.askedDb).toBe(-cfg.mix.roomTailBelowDryDb);
    expect(room.holds).toBe(true);
"""),
])
edit("tests/tools.room.test.ts", [
 ("""    expect(args).not.toHaveProperty("roomSendDb");
""", """    expect(Object.keys(args)).toEqual(["room"]);
"""),
])
print("job 6 edits made in", root)
