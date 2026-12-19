import type { GLTFLoaderPlugin, GLTFParser } from "three/examples/jsm/loaders/GLTFLoader.js";

// 49 shipped buffer views, 46 different encodings. In Chrome 159 with its normal
// field trials the decoder rejects a single ICC chunk numbered 0 of 1. Correcting
// the sequence to 1 of 1 retains the complete sRGB profile, EXIF and coded scan
// and gives identical RGBA on the working path. See tests/core.jpeg-profile.test.ts.
// Pin the WHOLE encoding, not just its name, dimensions, or a profile prefix:
// a damaged JPEG, a replacement asset, or another profile must never be repaired.
const measured = new Set([
  "0145b27053f41a3677a6e1979ed1e3fde71a6f9a0f9704ebfec6465ca6e75faa",
  "060935bc0e1d1c9299c45f411bc1e1b6284d73b9ad537ec5eb4b327165b361a6",
  "173a53042a1b99e2f4270118332504bd2ac7f4c3150bec36173f8375ddb929cb",
  "1bc5206ae3fac8ac4fce73b9d19992fa269a17283988748622641b231cc85657",
  "20dea09289be98395d0200e44d0e08a533e1e007e1bc4ef77fa8af98197d617b",
  "24f64cee282d804404388f59a6b8ee0e72196b0dfe4995bd8e00af1c83d1d1c3",
  "332e5c3199c5077cdffc6d1db1b0b885e5b1abf7bb6fed139f632b3a8aa66cee",
  "379637e52a3365d3dc43e28e580bd950c0edc851b1854b19b359656980390dc0",
  "39278aab70ba08595a2a181e544ba744ac06a96467ddf362455ac5f4bb887892",
  "3e76955435937a8e17006fe2c93b650d3d3eba7bd4aceb658b79ea0d848fe416",
  "3eb803d8967542f27cda1bd79479316e9ff11b6178cf7546ac07d2e3205a8ec7",
  "4294e190ef0959ba0a3c7d66ad417ceac428417dd0d7d5c4e8b737c661aa3071",
  "42a65382378a07aa118ee1c6ea0856ab693bc41e323aa8b4f7f50bb865244200",
  "465bb059e44fac00d119802c89e76df5b8a80e563637738b50392884ba30f0ec",
  "497da00ffbdec8aa32356dab4a51285d1de347038df997f4204e9c4f5e2c9eb5",
  "55d4ef8f2c849c388a550bb73220a6fb23bad09251a6dbbb2cce9ba20be77828",
  "567a2458b63fab3c8bf41822e47ef5e53fdcf7cb4c943c05543964ace07a4d97",
  "5a779dcdd229fa99f5bd14776be3571c03a6d09d2c5141fa5b9f4d33da47d745",
  "69b27a91c409f1522622e339f37d4bd987cd57b7604a2a8f2f9b1d83cf56219d",
  "6ad96dcb962414ce040d90cb2a398867f934007a24cdc4620478b1fc08546a8e",
  "6d2931204406a337b30634773789f93ea879b193809347a01b9c6c825c2ab410",
  "71c14003f3cf68ab00e9a5fdc0217e26ec9e141c8063c0382753814be7785e25",
  "724a313d204a21cd6f0c6a8ba9a8720c0eb2eef53b9c68ebe4aecdebb11140e4",
  "728795d6d435dbe805cf8a3e5244766f25659fcca2cf3658a3862921ad7e96e6",
  "846b5075991872e1b7590217417105013818786871579c652b507fb135c981ca",
  "84efa8c0c6ec3852269fdcb9efc3d1458d86978211cbde93c49dc0246a7ddde2",
  "8b570d430852b06260e904ea01196a8abb2977647b46dedaec093c742034a819",
  "9961649656016f52b63d6f221f11ee20b4171e439af42a660b2e2f592565315c",
  "9d3f7b74fe2abcf251507dc0832bb12eecd5e56ddec2990c2f64aa3c39eefc0f",
  "a3a1cb5eb49194896a5967d2026beaf7e6877b2fd9b0b9e0e73947e1c11a4afb",
  "a4b2d0c476eea1130af94ff55121e60e9fac0f9b17c8f00816167487c6a839fd",
  "a51fb8c883b4a8247183541f1786723914a9cb6fe1e6e0e8a76de8f3b8adda0c",
  "afa1d4da24712557038e045a63ddff268a7dbdc6e0200ca1372d8ed05c9547c7",
  "b19b68079ab7754da84b21f8de8880e7f35796d31cccde2bd4bbd7320832c028",
  "b26b8efed647c229eaf92427aa1f26b1478a9419618c63e9cda51ee42b47565c",
  "b4e33d4d6a6548af9caada1b60096f0fac4e03332585d14fc09a4889d3a63be8",
  "b631354b94415b6df9e75f26f04f5c6d8c8b95f7f83ceb826de0fd428bb3ac93",
  "b734983dbd875857a69f48978dcf3e38c79d604e35ddfed2d8ea3df55e7eb752",
  "c5d3bcfe9909f8ac029f204b12ebe217d4d11949bb469e88696973fd9c7358f8",
  "d0b1b548c4cc12602797c38ebbd4b19bbedf016bd1fbd1de088270c7d3ea92c3",
  "d45ff309b805afe36b9bd552d46afdeec86f86dd9739443493dd23d9f826c949",
  "e0ce21f7f14bedadf9a5a732959940dcdbeba630c624ea44ad23d44cb072bb61",
  "e1c7c3a0c216cda61c64e11d254f90b91222ac15ac87ce8810e3c261f0d437a2",
  "e7e7289b9cd9f04997f7edcf39bb40f62ffec7ff341b59dc4240079492af42f3",
  "f01ed8c2d28a9ae84212466435eb6f734512e30b606f22492ff9b60d4eb9629c",
  "f6742139d2229cbd86b5d18d04ab00a39bc12f1d929613741c055aadc993ce7c",
]);

/** Find one complete, single-part 480-byte ICC profile before the first scan. */
const sequenceOffset = (bytes: Uint8Array): number => {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes.at(-2) !== 0xff || bytes.at(-1) !== 0xd9) return -1;
  let found = -1;
  for (let i = 2; i + 4 <= bytes.length && bytes[i] === 0xff;) {
    const code = bytes[i + 1], size = bytes[i + 2] * 256 + bytes[i + 3];
    if (size < 2 || i + 2 + size > bytes.length - 2) return -1;
    if (code === 0xda) return found;
    if (code === 0xe2) {
      if (found >= 0 || size !== 496 || bytes[i + 16] !== 0 || bytes[i + 17] !== 1) return -1;
      if (String.fromCharCode(...bytes.subarray(i + 4, i + 16)) !== "ICC_PROFILE\0") return -1;
      found = i + 16;
    }
    i += 2 + size;
  }
  return -1;
};

export async function textureBytes(view: ArrayBuffer): Promise<ArrayBuffer> {
  const bytes = new Uint8Array(view);
  const sequence = sequenceOffset(bytes);
  if (sequence < 0 || !globalThis.crypto?.subtle) return view;
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", view));
  if (!measured.has(Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join(""))) return view;
  const copy = bytes.slice();
  copy[sequence] = 1;
  return copy.buffer;
}

// A local plugin, not an override of fetch, createImageBitmap, or any Three
// prototype. Three still owns all object URLs, textures, samplers and disposal.
// Its native loadBufferView already slices the exact offset out of the GLB.
export function jpegProfile(parser: GLTFParser): GLTFLoaderPlugin {
  const embedded = new Set<number>();
  for (const image of parser.json.images ?? []) {
    if (image.mimeType === "image/jpeg" && Number.isInteger(image.bufferView)) embedded.add(image.bufferView);
  }
  return {
    name: "VRPokerJpegProfile",
    loadBufferView: (i) => embedded.has(i) ? parser.loadBufferView(i).then(textureBytes) : null,
  };
}
