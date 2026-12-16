// The plan of tools/keyimages.mjs: for every key of `keys`, the judged view the kit sets beside that approved
// picture. Pure; the words are the kit's (kit/07-QUALITY-BAR.md, Judged views).

/**
 * The view beside each approved picture, from the kit's table of stills: "`sal.sheet`: ... beside P1",
 * "`sal.faces`: ... beside F1", "`room.v1`; beside V1", "`table.top`: ... beside T", "`hands.h3`: ... beside H3",
 * "`hands.seat`: ... beside H5"; and under the table: "`men.lineup`, the three men standing side by side as in
 * L. It is the comparison image for picture L". V1, V2 and V3 are also sat beside by `sal.seat`, `donnie.seat`
 * and `vince.seat`; the room's own three views are taken here, since the pictures are the room's from the seat.
 */
export const KEY_VIEWS = {
  P1: "sal.sheet",
  P2: "vince.sheet",
  P3: "donnie.sheet",
  F1: "sal.faces",
  F2: "vince.faces",
  F3: "donnie.faces",
  L: "men.lineup",
  V1: "room.v1",
  V2: "room.v2",
  V3: "room.v3",
  T: "table.top",
  H3: "hands.h3",
  H4: "hands.h4",
  H5: "hands.seat",
};

const sizeInName = (file) => {
  const m = /(\d+)x(\d+)\.[a-z]+$/i.exec(String(file));
  return m ? { width: Number(m[1]), height: Number(m[2]) } : null;
};

/**
 * One row for each key of `cfg.keys`, in that order. "The size of a still is read from the file of the
 * approved picture it sits beside": `sizeOf(key)` reads it (through a copy); without it the size written in
 * the file's name is taken.
 */
export const keyImagePlan = (cfg, { sizeOf = null, only = null } = {}) => {
  const unknown = (only || []).filter((k) => !cfg.keys[k]);
  if (unknown.length) throw new Error(`No approved picture has the key ${unknown.join(", ")}. The keys are ${Object.keys(cfg.keys).join(", ")}.`);
  return Object.keys(cfg.keys)
    .filter((k) => !only || only.includes(k))
    .map((key) => {
      const view = KEY_VIEWS[key];
      if (!view) throw new Error(`The kit names no judged view beside the picture ${key}.`);
      const size = (sizeOf ? sizeOf(key) : null) || sizeInName(cfg.keys[key].file);
      if (!size || !(size.width > 0) || !(size.height > 0)) throw new Error(`The size of the picture ${key} could not be read.`);
      return { key, view, shows: cfg.keys[key].shows, format: `${size.width}x${size.height}` };
    });
};

/** The name a kept comparison image has in the folder it is kept in. */
export const keptName = (row) => `${row.key}.${row.view}.beside.${row.key}.jpg`;

/** The line the tool prints for a key. Never PASS: how near the build is to the picture is judged by eye. */
export const keyImageLine = (row, result) => {
  const head = `key ${row.key}, ${row.view} beside ${row.key} (${row.shows})`;
  if (result.made) return `MADE  ${head}: ${result.kept ?? result.file}; ${result.seconds.toFixed(1)} s. How near it is to the picture is judged by eye, not by this tool.`;
  return `NOT MADE  ${head}: ${result.why}`;
};

/** The last line. Pure. */
export const keyImagesLast = (results) => {
  const made = results.filter((r) => r.made);
  const not = results.filter((r) => !r.made);
  return `Key images: ${made.length} of ${results.length} made${not.length ? `; not made: ${not.map((r) => r.key).join(", ")}` : ""}.`;
};
