// The stand-in still of the first view: the room from the seat with the three men looking at the
// player, as plain flat shapes. It is NOT a frame of the game. It flags itself: the picture carries
// data-stand-in and the page writes copy.page.standInNote beside it, until the game draws the first
// view and the lead calls showGameFrame() (src/ui/index.ts). No surface is pure black or pure white.
import { config } from "../../core/config";

/** The id the still carries in data-stand-in. The parts register has no row for the page's picture. */
export const STILL_STAND_IN = "page.first-view";

const man = (x: number, headY: number, scale: number, coat: string, skin: string): string => {
  const r = 46 * scale;
  const w = 150 * scale;
  const eye = r * 0.16;
  return [
    `<path d="M${x - w} ${headY + r * 4.6} Q${x - w} ${headY + r * 1.5} ${x} ${headY + r * 1.25} Q${x + w} ${headY + r * 1.5} ${x + w} ${headY + r * 4.6} Z" fill="${coat}"/>`,
    `<ellipse cx="${x}" cy="${headY}" rx="${r * 0.86}" ry="${r}" fill="${skin}"/>`,
    // Eyes level and centred: the man looks at the seat.
    `<circle cx="${x - r * 0.32}" cy="${headY - r * 0.08}" r="${eye}" fill="#2a1d14"/>`,
    `<circle cx="${x + r * 0.32}" cy="${headY - r * 0.08}" r="${eye}" fill="#2a1d14"/>`,
  ].join("");
};

/** The still as SVG markup, in the preview format's shape. The same text every time. */
export const stillSvg = (): string => {
  const { width: w, height: h } = config.formats.preview;
  const cx = w / 2;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">`,
    `<defs>`,
    `<radialGradient id="still-lamp" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${h * 0.38}" r="${w * 0.56}"><stop offset="0" stop-color="#6b4a2a"/><stop offset="0.55" stop-color="#3a2618"/><stop offset="1" stop-color="#18110c"/></radialGradient>`,
    `<radialGradient id="still-felt" cx="50%" cy="20%" r="80%"><stop offset="0" stop-color="#3f6b4a"/><stop offset="1" stop-color="#1f3a2a"/></radialGradient>`,
    `</defs>`,
    // The wall reaches past the picture's own shape, so a page of another shape shows wall, not a band.
    `<rect x="${-w * 4}" y="${-h * 4}" width="${w * 9}" height="${h * 9}" fill="url(#still-lamp)"/>`,
    // The wall's dado line and the lamp over the table.
    `<rect x="${-w * 4}" y="${h * 0.47}" width="${w * 9}" height="${h * 0.012}" fill="#2a1b12"/>`,
    `<rect x="${cx - 2}" y="${-h * 4}" width="4" height="${h * 4.1}" fill="#241810"/>`,
    `<path d="M${cx - 70} ${h * 0.155} L${cx - 28} ${h * 0.095} L${cx + 28} ${h * 0.095} L${cx + 70} ${h * 0.155} Z" fill="#4f6a52"/>`,
    `<ellipse cx="${cx}" cy="${h * 0.157}" rx="60" ry="7" fill="#f0d9a0"/>`,
    // Sal across the table, Vince on the left, Donnie on the right.
    man(cx, h * 0.36, 0.86, "#4a3526", "#c79a78"),
    man(w * 0.2, h * 0.42, 1.08, "#39424d", "#b98c6c"),
    man(w * 0.8, h * 0.42, 1.08, "#6a4a2c", "#d0a685"),
    // The table from the seat, and the line on the felt.
    `<ellipse cx="${cx}" cy="${h * 1.02}" rx="${w * 0.62}" ry="${h * 0.4}" fill="#4a2f1c"/>`,
    `<ellipse cx="${cx}" cy="${h * 1.03}" rx="${w * 0.57}" ry="${h * 0.365}" fill="url(#still-felt)"/>`,
    `<ellipse cx="${cx}" cy="${h * 1.08}" rx="${w * 0.36}" ry="${h * 0.22}" fill="none" stroke="#d8c79a" stroke-opacity="0.35" stroke-width="3"/>`,
    `</svg>`,
  ].join("");
};
