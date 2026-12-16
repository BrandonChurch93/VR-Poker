// The plan of tools/unitstills.mjs: for every unit, its fixed test view, the approved picture it sits beside
// and the name it is kept under. Pure; the words are the kit's (kit/07-QUALITY-BAR.md, Units and views).

/** "the fixed test views are `sal.seat`, `room.v1`, `table.top`, `hands.seat`, `vince.seat`, `donnie.seat` and `shop.things`" */
export const FIXED_TEST_VIEWS = { sal: "sal.seat", room: "room.v1", table: "table.top", hands: "hands.seat", vince: "vince.seat", donnie: "donnie.seat", shop: "shop.things" };
/** The picture each fixed test view sits beside in the kit's table of stills; `shop` has none ("all of `shop`"). */
export const BESIDE = { sal: "V1", room: "V1", table: "T", hands: "H5", vince: "V3", donnie: "V2", shop: null };
/**
 * The moment a unit's still is taken at, where the tool's own (--preset, --frame) would not show the unit:
 * the shop's things stand in their rows from tick 2 of the preset `show.things` and Sal's first line comes
 * after tick 12, so frame 4 (the shop's builder, Dec 15, 2026). A unit not named here takes the tool's.
 */
export const MOMENT_OF = { shop: { preset: "show.things", frame: 4 } };
/** <Unit> of export.files.unitStill, as the Phase 7 gate reads the kept names. */
export const UNIT_NAMES = { sal: "Sal", room: "The Room", table: "The Table", hands: "The Hands", vince: "Vince", donnie: "Donnie", shop: "The Shop" };

const sizeInName = (file) => {
  const m = /(\d+)x(\d+)\.[a-z]+$/i.exec(String(file));
  return m ? { width: Number(m[1]), height: Number(m[2]) } : null;
};

/**
 * One row for each unit of `cfg.units`, in that order. `sizeOf(key)` gives the size read from the approved
 * picture's file (through its copy); without it the size written in the file's name is taken.
 * "The size of a still is read from the file of the approved picture it sits beside. A still with no picture
 * beside it is made at `formats.seatStill`."
 */
export const unitStillPlan = (cfg, { sizeOf = null, only = null, preset = "hand.before-draw", frame = 0 } = {}) => {
  const units = Object.keys(cfg.units).filter((u) => !only || only.includes(u));
  const unknown = (only || []).filter((u) => !cfg.units[u]);
  if (unknown.length) throw new Error(`No unit is named ${unknown.join(", ")}. The units are ${Object.keys(cfg.units).join(", ")}.`);
  return units.map((unit) => {
    const view = FIXED_TEST_VIEWS[unit];
    if (!view) throw new Error(`The kit names no fixed test view for the unit ${unit}.`);
    const key = BESIDE[unit] ?? null;
    if (key && !cfg.keys[key]) throw new Error(`The unit ${unit} sits beside ${key}, and no approved picture has that key.`);
    if (key && !(cfg.units[unit].keys || []).includes(key)) throw new Error(`${key} is not one of the keys of the unit ${unit} in config/showcase.json.`);
    const size = key ? (sizeOf ? sizeOf(key) : null) || sizeInName(cfg.keys[key].file) : cfg.formats.seatStill;
    if (!size || !(size.width > 0) || !(size.height > 0)) throw new Error(`The size of the still of ${unit} could not be read.`);
    const own = MOMENT_OF[unit] ?? null;
    return { unit, view, key, name: UNIT_NAMES[unit] ?? unit, format: `${size.width}x${size.height}`, alone: !key, preset: own ? own.preset : preset, frame: own ? own.frame : Number(frame) };
  });
};

/** The line the tool prints for a unit. Never PASS: the still's number is the critics'. */
export const unitStillLine = (row, result) => {
  const head = `${row.unit}, ${row.view}${row.key ? ` beside ${row.key}` : ", shown alone"}`;
  if (result.made) return `MADE  ${head}: ${result.file}${result.kept ? `, kept as ${result.kept}` : ""}; ${result.seconds.toFixed(1)} s. Its number is the critics', not this tool's.`;
  return `NOT MADE  ${head}: ${result.why}`;
};
