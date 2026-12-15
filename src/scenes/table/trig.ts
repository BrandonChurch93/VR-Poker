// The table's own sine, cosine, arc cosine, arc tangent and logarithm, in plain arithmetic (+, -, *, / and
// Math.sqrt, which every engine rounds the same way, and a number's own bits), so that a number is the same
// bits in every browser and in Node. An engine's own Math.sin and the like may differ in the last bit from
// one engine to the next (B8037, measured: the page's Chrome 159 against Node 20). The sums are those of
// fdlibm (Sun Microsystems, 1993, freely usable), which Node 20's Math also is: tests/table.trig.test.ts
// holds that these give Node 20's bits. Nothing is allocated. NOT YET CALLED by the game: see B8037 (3).

const PIO2_1 = 1.5707963267341256; // the first 33 bits of pi/2
const PIO2_2 = 6.077100506303966e-11; // the next 33 bits
const PIO2_1T = 6.07710050650619224932e-11; // pi/2 less its first 33 bits
const PIO2_2T = 2.02226624879595063154e-21; // pi/2 less its first 66 bits
const PIO2_3 = 2.0222662487111664558e-21; // the third 33 bits
const PIO2_3T = 8.47842766036889956997e-32; // what is left after those
const TWO_OVER_PI = 0.6366197723675814;
const PI_HI = 3.141592653589793;
const PI_LO = 1.2246467991473532e-16;
const PIO2_HI = 1.5707963267948966;
const PIO2_LO = 6.123233995736766e-17;

const bits = new Float64Array(1);
const words = new Uint32Array(bits.buffer); // words[1] is the upper half of a number's 64 bits (little end first, as on every machine the game runs on)
const upperOf = (x: number): number => {
  bits[0] = x;
  return words[1]! & 0x7fffffff;
};

/** The sine of x + y for |x| up to pi/4; `whole` when y is 0 and x was never cut down. */
const kSin = (x: number, y: number, whole: boolean): number => {
  if (upperOf(x) < 0x3e400000) return x; // under 2^-27
  const z = x * x;
  const v = z * x;
  const r =
    8.33333333332248946124e-3 +
    z *
      (-1.98412698298579493134e-4 +
        z *
          (2.75573137070700676789e-6 +
            z * (-2.50507602534068634195e-8 + z * 1.58969099521155010221e-10)));
  if (whole) return x + v * (-1.66666666666666324348e-1 + z * r);
  return x - (z * (0.5 * y - v * r) - y - v * -1.66666666666666324348e-1);
};
const kCos = (x: number, y: number): number => {
  const ix = upperOf(x);
  if (ix < 0x3e400000) return 1;
  const z = x * x;
  const r =
    z *
    (4.16666666666666019037e-2 +
      z *
        (-1.38888888888741095749e-3 +
          z *
            (2.48015872894767294178e-5 +
              z *
                (-2.75573143513906633035e-7 +
                  z *
                    (2.0875723212981748279e-9 +
                      z * -1.13596475577881948265e-11)))));
  if (ix < 0x3fd33333) return 1 - (0.5 * z - (z * r - x * y));
  let qx = 0.28125;
  if (ix <= 0x3fe90000) {
    words[0] = 0;
    words[1] = ix - 0x00200000;
    qx = bits[0]!; // about a quarter of |x|
  }
  const hz = 0.5 * z - qx;
  const a = 1 - qx;
  return a - (hz - (z * r - x * y));
};

let rem0 = 0;
let rem1 = 0;
/** Cuts |x| (over pi/4, under 2^19 * pi/2) down by whole quarter turns: the count, with what is left in rem0 + rem1. */
const cutDown = (x: number): number => {
  const ix = upperOf(x);
  const neg = x < 0;
  const t = neg ? -x : x;
  let n: number;
  if (ix < 0x4002d97c) {
    // under 3 pi / 4: one quarter turn
    n = 1;
    let z = t - PIO2_1;
    if (ix !== 0x3ff921fb) {
      rem0 = z - PIO2_1T;
      rem1 = z - rem0 - PIO2_1T;
    } else {
      z -= PIO2_2;
      rem0 = z - PIO2_2T;
      rem1 = z - rem0 - PIO2_2T;
    }
  } else {
    n = Math.floor(t * TWO_OVER_PI + 0.5);
    let r = t - n * PIO2_1;
    let w = n * PIO2_1T;
    const j = ix >>> 20;
    rem0 = r - w;
    const plain = n < 32 && ix !== upperOf(n * PIO2_HI);
    if (!plain && j - ((upperOf(rem0) >>> 20) & 0x7ff) > 16) {
      let was = r;
      w = n * PIO2_2;
      r = was - w;
      w = n * PIO2_2T - (was - r - w);
      rem0 = r - w;
      if (j - ((upperOf(rem0) >>> 20) & 0x7ff) > 49) {
        was = r;
        w = n * PIO2_3;
        r = was - w;
        w = n * PIO2_3T - (was - r - w);
        rem0 = r - w;
      }
    }
    rem1 = r - rem0 - w;
  }
  if (neg) {
    rem0 = -rem0;
    rem1 = -rem1;
    return -n;
  }
  return n;
};

/** 0 the sine, 1 the cosine of `x`. */
const sinCos = (x: number, which: 0 | 1): number => {
  if (!Number.isFinite(x)) return NaN;
  if (upperOf(x) <= 0x3fe921fb)
    return which === 0 ? kSin(x, 0, true) : kCos(x, 0);
  const n = cutDown(x);
  const quarter = (((n + which) % 4) + 4) % 4;
  return quarter === 0
    ? kSin(rem0, rem1, false)
    : quarter === 1
      ? kCos(rem0, rem1)
      : quarter === 2
        ? -kSin(rem0, rem1, false)
        : -kCos(rem0, rem1);
};
export const sinOf = (x: number): number => sinCos(x, 0);
export const cosOf = (x: number): number => sinCos(x, 1);

/** As Math.atan. */
export const atanOf = (v: number): number => {
  if (v !== v) return NaN;
  const neg = v < 0;
  let x = neg ? -v : v;
  if (x > 1e300) return neg ? -(PIO2_HI + PIO2_LO) : PIO2_HI + PIO2_LO;
  let hi = 0;
  let lo = 0;
  let id = -1;
  if (x >= 0.4375) {
    if (x < 0.6875) {
      id = 0;
      hi = 4.63647609000806093515e-1;
      lo = 2.26987774529616870924e-17;
      x = (2 * x - 1) / (2 + x);
    } else if (x < 1.1875) {
      id = 1;
      hi = 7.85398163397448278999e-1;
      lo = 3.06161699786838301793e-17;
      x = (x - 1) / (x + 1);
    } else if (x < 2.4375) {
      id = 2;
      hi = 9.82793723247329054082e-1;
      lo = 1.39033110312309984516e-17;
      x = (x - 1.5) / (1 + 1.5 * x);
    } else {
      id = 3;
      hi = PIO2_HI;
      lo = PIO2_LO;
      x = -1 / x;
    }
  }
  const z = x * x;
  const w = z * z;
  const s1 =
    z *
    (3.33333333333329318027e-1 +
      w *
        (1.42857142725034663711e-1 +
          w *
            (9.09088713343650656196e-2 +
              w *
                (6.66107313738753120669e-2 +
                  w *
                    (4.97687799461593236017e-2 +
                      w * 1.62858201153657823623e-2)))));
  const s2 =
    w *
    (-1.99999999998764832476e-1 +
      w *
        (-1.1111110405462355788e-1 +
          w *
            (-7.69187620504482999495e-2 +
              w *
                (-5.83357013379057348645e-2 + w * -3.6531572744216915527e-2))));
  const out = id < 0 ? x - x * (s1 + s2) : hi - (x * (s1 + s2) - lo - x);
  return neg ? -out : out;
};
/** As Math.atan2: the angle of the point (x, y), from -pi to pi. */
export const atan2Of = (y: number, x: number): number => {
  if (x !== x || y !== y) return NaN;
  const yNeg = y < 0 || (y === 0 && 1 / y < 0);
  const xNeg = x < 0 || (x === 0 && 1 / x < 0);
  if (y === 0) return xNeg ? (yNeg ? -PI_HI : PI_HI) : y;
  if (x === 0) return yNeg ? -PIO2_HI : PIO2_HI;
  const ax = xNeg ? -x : x;
  const ay = yNeg ? -y : y;
  let z: number;
  if (ax === Infinity) z = ay === Infinity ? 7.85398163397448278999e-1 : 0;
  else if (ay === Infinity) z = PIO2_HI;
  else z = atanOf(ay / ax);
  if (xNeg) z = PI_HI - (z - PI_LO);
  return yNeg ? -z : z;
};

const pOverQ = (z: number): number => {
  const p =
    z *
    (1.66666666666666657415e-1 +
      z *
        (-3.25565818622400915405e-1 +
          z *
            (2.01212532134862925881e-1 +
              z *
                (-4.00555345006794114027e-2 +
                  z *
                    (7.91534994289814532176e-4 +
                      z * 3.4793310759602116757e-5)))));
  const q =
    1 +
    z *
      (-2.40339491173441421878 +
        z *
          (2.02094576023350569471 +
            z * (-6.8828397160545329303e-1 + z * 7.70381505559019352791e-2)));
  return p / q;
};
export const acosOf = (x: number): number => {
  if (x !== x || x > 1 || x < -1) return NaN;
  if (x === 1) return 0;
  if (x === -1) return PI_HI + 2 * PIO2_LO;
  if (x > -0.5 && x < 0.5) return PIO2_HI - (x - (PIO2_LO - x * pOverQ(x * x)));
  if (x < 0) {
    const z = (1 + x) * 0.5;
    const s = Math.sqrt(z);
    const w = pOverQ(z) * s - PIO2_LO;
    return PI_HI - 2 * (s + w);
  }
  const z = (1 - x) * 0.5;
  const s = Math.sqrt(z);
  const split = s * 134217729;
  const df = split - (split - s); // the upper half of s's bits
  const c = (z - df * df) / (s + df);
  const w = pOverQ(z) * s + c;
  return 2 * (df + w);
};

const LN2_HI = 6.9314718036912381649e-1;
const LN2_LO = 1.90821492927058770002e-10;
/** The natural logarithm. */
export const logOf = (v: number): number => {
  if (v !== v || v < 0) return NaN;
  if (v === 0) return -Infinity;
  if (v === Infinity) return Infinity;
  let x = v;
  let k = 0;
  if (x < 2.2250738585072014e-308) {
    x *= 18014398509481984; // 2^54, for the smallest numbers
    k = -54;
  }
  bits[0] = x;
  let hx = words[1]!;
  k += (hx >> 20) - 1023;
  hx &= 0x000fffff;
  const i = (hx + 0x95f64) & 0x100000;
  words[1] = hx | (i ^ 0x3ff00000); // x cut to between root half and root two
  k += i >> 20;
  const f = bits[0]! - 1;
  if ((0x000fffff & (2 + hx)) < 3) {
    if (f === 0) return k === 0 ? 0 : k * LN2_HI + k * LN2_LO;
    const small = f * f * (0.5 - 0.33333333333333333 * f);
    return k === 0 ? f - small : k * LN2_HI - (small - k * LN2_LO - f);
  }
  const s = f / (2 + f);
  const z = s * s;
  const w = z * z;
  const t1 =
    w *
    (3.999999999940941908e-1 +
      w * (2.222219843214978396e-1 + w * 1.531383769920937332e-1));
  const t2 =
    z *
    (6.66666666666673513e-1 +
      w *
        (2.857142874366239149e-1 +
          w * (1.818357216161805012e-1 + w * 1.479819860511658591e-1)));
  const R = t2 + t1;
  if (((hx - 0x6147a) | (0x6b851 - hx)) > 0) {
    const hfsq = 0.5 * f * f;
    return k === 0
      ? f - (hfsq - s * (hfsq + R))
      : k * LN2_HI - (hfsq - (s * (hfsq + R) + k * LN2_LO) - f);
  }
  return k === 0
    ? f - s * (f - R)
    : k * LN2_HI - (s * (f - R) - k * LN2_LO - f);
};
