# The candidates of sheets F to K: the exact change of each, and both sha256 (head_builder_ten, 2 Dec 2026)

NONE IS COMMITTED TO `sal.json`. Base: `pipeline/blender/sal/sal.json` at eb597495 (film `8a8b33f72827393eacb78afc350d5ee8e60432fc1a6d65c67add4f2410d6cae0`, rough `f1c72820b8a5675d0acfadc36753a663ce135b90db3fa89d76b6538e817eb92d`, points 17,777 and 7,900).
All MEASURED: the changes are read back from the scratch trees the heads were built in; the sha256 are of the files those builds wrote.
A path is in `setop.py`'s words: `a/b/0/c` = `json["a"]["b"][0]["c"]`; `/+` = one more item at the end of that list. To build one again: `bash pipeline/blender/look/trials/candidates.sh <tag>`.

## g1: sheet F's letter D, K2 as proposed; sheet H's head

- film sha256 `dd38d7bf8bbf3e261aae39b6e6062bb234014412bc38829338bdfbdffcc3a8c2`
- rough sha256 `6d824c063e4c0e0c1dddfe67a11ea605b811062bea77c66dbedfe2104e2753f2`
- points: film 17,777, rough 7,900

| path in sal.json | was | is |
|---|---|---|
| `shapeOps/cheekSquint\*/1/radius` | `[0.02, 0.012, 0.01]` | `[0.007, 0.012, 0.01]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "pouch", "at": [0.032, -0.01, -0.014], "radius": [0.017, 0.012, 0.007], "move": [0, -0.003, 0]}` |

## f1: sheet F's letter B

- film sha256 `fb9ebfef096e3306d9da2fcfb9aaef90446e672849b60d4c485a0dd1d1e930cd`
- rough sha256 `69dee81433db3be5dbe6f7a1887efd1c13cfdef22bfb4c7a042cbaa852ae08dc`
- points: film 17,777, rough 7,900

| path in sal.json | was | is |
|---|---|---|
| `shapeOps/cheekSquint\*/1/radius` | `[0.02, 0.012, 0.01]` | `[0.01, 0.012, 0.01]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "lid middle", "at": [0.032, -0.012, -0.011], "radius": [0.007, 0.012, 0.008], "move": [0, 0, 0.0015]}` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "pouch", "at": [0.032, -0.01, -0.014], "radius": [0.017, 0.012, 0.007], "move": [0, -0.003, 0]}` |

## T1: sheet G's letter A (REST MOVES: restMix)

- film sha256 `16c94a2b9aded27cb7c8ff1a45096a34d383e5b01c27e7ca3295fb2f2c593a30`
- rough sha256 `37c0516d8a115a9024d33bb5321a43a020f3290d94d0566aacbe6b01cbf7d696`
- points: film 17,777, rough 7,902

| path in sal.json | was | is |
|---|---|---|
| `restMix/eyeBlinkLeft` | `0.2` | `0` |
| `restMix/eyeBlinkRight` | `0.2` | `0` |

## T4: sheet G's letter B (REST MOVES: restMix)

- film sha256 `17048b5594e7e98e891e6f3d8b72750d60d64075afc5f7d7dfcdba75184f4f2e`
- rough sha256 `e038ca58763118061ac7a986d96e97d48a887b274e5a725c536e62d840d51b11`
- points: film 17,777, rough 7,901

| path in sal.json | was | is |
|---|---|---|
| `restMix/eyeWideLeft` | `0.0` | `0.25` |
| `restMix/eyeWideRight` | `0.0` | `0.25` |
| `restMix/eyeBlinkLeft` | `0.2` | `0` |
| `restMix/eyeBlinkRight` | `0.2` | `0` |

## n1: sheet I's letter C

- film sha256 `3b5fea461cbe2b2f2c0dbd77ca9e7ec15846f4ac3c6dc8489495e0e9372473dd`
- rough sha256 `4fad4591c8389a9f3913e87a10400549014d621c33f5330018fe8c40ff4b2157`
- points: film 17,777, rough 7,900

| path in sal.json | was | is |
|---|---|---|
| `shapeOps/cheekSquint\*/1/move` | `[0, 0, 0.002]` | `[0, 0, -0.002]` |

## m2: sheet I's letter D, sheet J's letter E, sheet K's letter B

- film sha256 `b7822d8bcdd0aabb8d0fa9895b435c7acc9842c8612ddf255baf338338aef831`
- rough sha256 `738374714c0748db0d03a1cde11910fe6a071f8bd8c11d62ffa4d7510c55999d`
- points: film 17,777, rough 7,900

| path in sal.json | was | is |
|---|---|---|
| `shapeOps/cheekSquint\*/1/move` | `[0, 0, 0.002]` | `[0, 0, -0.002]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the upper lid comes down to meet the lower", "at": [0.032, -0.013, 0.006], "radius": [0.02, 0.012, 0.006], "move": [0, 0, -0.001]}` |

## m3: sheet I's letter A

- film sha256 `452e124aecec09beb7abf23ee0a3fb8a3994617b65cc987511ab4ba10a6d070f`
- rough sha256 `c52179830ea37bd6832e7fa804bb7f3d5b34d2b6f754c952efdc0d3f4d0bbbae`
- points: film 17,777, rough 7,900

| path in sal.json | was | is |
|---|---|---|
| `shapeOps/cheekSquint\*/1/move` | `[0, 0, 0.002]` | `[0, 0, -0.002]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the upper lid comes down to meet the lower", "at": [0.032, -0.013, 0.006], "radius": [0.02, 0.012, 0.006], "move": [0, 0, -0.002]}` |

## p1: sheet J's letter B

- film sha256 `82c0f604e1090afb72ee14c0c5f4d400d7832f535fb2c28c3f307569178cf1ac`
- rough sha256 `fa6c9f360930e169620d070da5962716b91c99d5d410ce056d81f29346f0c61a`
- points: film 17,777, rough 7,900

| path in sal.json | was | is |
|---|---|---|
| `shapeOps/cheekSquint\*/1/move` | `[0, 0, 0.002]` | `[0, 0, -0.002]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the upper lid comes down to meet the lower", "at": [0.032, -0.013, 0.006], "radius": [0.02, 0.012, 0.006], "move": [0, 0, -0.001]}` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: a pouch under the lid", "at": [0.032, -0.012, -0.017], "radius": [0.016, 0.012, 0.006], "move": [0, -0.003, 0]}` |

## b3: sheet J's letter A

- film sha256 `570f90447479f24a175a7f4b7f5da51057d2d9ed482290e46c6515f57f7358bd`
- rough sha256 `7ef53e16e52a50351becd0eaec1545487439bc9a09ad9cbbf31c826eae0be108`
- points: film 17,777, rough 7,900

| path in sal.json | was | is |
|---|---|---|
| `shapeOps/cheekSquint\*/0/at` | `[0.04, -0.015, -0.03]` | `[0.04, -0.015, -0.038]` |
| `shapeOps/cheekSquint\*/0/radius` | `[0.03, 0.03, 0.028]` | `[0.03, 0.03, 0.022]` |
| `shapeOps/cheekSquint\*/1/move` | `[0, 0, 0.002]` | `[0, 0, -0.002]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the upper lid comes down to meet the lower", "at": [0.032, -0.013, 0.006], "radius": [0.02, 0.012, 0.006], "move": [0, 0, -0.001]}` |

## b2: sheet J's letter D (REST MOVES: sculpt.lateOps)

- film sha256 `04fab2891ad52c7dfdd46a0e32ac6d3feeefb67058b32222ae495eb8ec179baa`
- rough sha256 `53c5f39e23b758d9de5b8c501066a34d4190b7e274c89dbe94c1e32311abcea0`
- points: film 17,777, rough 7,898

| path in sal.json | was | is |
|---|---|---|
| `sculpt/lateOps/2/at` | `[0.032, -0.015, -0.015]` | `[0.032, -0.015, -0.014]` |
| `sculpt/lateOps/2/radius` | `[0.019, 0.012, 0.009]` | `[0.019, 0.012, 0.007]` |
| `sculpt/lateOps/2/move` | `[0, -0.014, -0.001]` | `[0, -0.018, -0.001]` |
| `shapeOps/cheekSquint\*/1/move` | `[0, 0, 0.002]` | `[0, 0, -0.002]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the upper lid comes down to meet the lower", "at": [0.032, -0.013, 0.006], "radius": [0.02, 0.012, 0.006], "move": [0, 0, -0.001]}` |

## kc4: sheet K's letter A

- film sha256 `cbf18389ae428d5dfcdd553dc41c5352d8c2015d60f325ee2b2c638c67102393`
- rough sha256 `e65e766947df2f521e6daa95feb683964bfb0551d929e199a168e48a269c0cf8`
- points: film 17,777, rough 7,900

| path in sal.json | was | is |
|---|---|---|
| `shapeOps/cheekSquint\*/1/move` | `[0, 0, 0.002]` | `[0, 0, -0.002]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the upper lid comes down to meet the lower", "at": [0.032, -0.013, 0.006], "radius": [0.02, 0.012, 0.006], "move": [0, 0, -0.001]}` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the groove under the bag is kept", "at": [0.031, -0.012, -0.028], "radius": [0.02, 0.012, 0.006], "move": [0, 0.004, 0]}` |
| `shapeOps/mouthSmile\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the groove under the bag is kept", "at": [0.031, -0.012, -0.028], "radius": [0.02, 0.012, 0.006], "move": [0, 0.004, 0]}` |

## kc3: sheet K's letter C

- film sha256 `b39e24a9c29a9c44fd259927f61c0368ac2b928f4fc10b625a60a65945d91037`
- rough sha256 `ab8b8843be6acfee520a101999e93102a0ae139e3efd56bdfc106b06cba74072`
- points: film 17,777, rough 7,900

| path in sal.json | was | is |
|---|---|---|
| `shapeOps/cheekSquint\*/0/at` | `[0.04, -0.015, -0.03]` | `[0.04, -0.015, -0.05]` |
| `shapeOps/cheekSquint\*/0/radius` | `[0.03, 0.03, 0.028]` | `[0.03, 0.03, 0.018]` |
| `shapeOps/cheekSquint\*/1/move` | `[0, 0, 0.002]` | `[0, 0, -0.002]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the upper lid comes down to meet the lower", "at": [0.032, -0.013, 0.006], "radius": [0.02, 0.012, 0.006], "move": [0, 0, -0.001]}` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the groove under the bag is kept", "at": [0.031, -0.012, -0.028], "radius": [0.02, 0.012, 0.006], "move": [0, 0.004, 0]}` |
| `shapeOps/mouthSmile\*/0/at` | `[0.045, -0.015, -0.045]` | `[0.045, -0.015, -0.055]` |
| `shapeOps/mouthSmile\*/0/radius` | `[0.028, 0.03, 0.025]` | `[0.028, 0.03, 0.02]` |
| `shapeOps/mouthSmile\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the groove under the bag is kept", "at": [0.031, -0.012, -0.028], "radius": [0.02, 0.012, 0.006], "move": [0, 0.004, 0]}` |

## kc1: sheet K's letter D

- film sha256 `f978e7caa7c3f4caa546009edfbd0b0a0d9f0dc066abbce0089abe7937e1a7ad`
- rough sha256 `daffa19acfe1194ac3ea6d3fa7c9909ab73f42d9c54a5cb54eeaa26f4106efb3`
- points: film 17,777, rough 7,900

| path in sal.json | was | is |
|---|---|---|
| `shapeOps/cheekSquint\*/0/at` | `[0.04, -0.015, -0.03]` | `[0.04, -0.015, -0.05]` |
| `shapeOps/cheekSquint\*/0/radius` | `[0.03, 0.03, 0.028]` | `[0.03, 0.03, 0.018]` |
| `shapeOps/cheekSquint\*/1/move` | `[0, 0, 0.002]` | `[0, 0, -0.002]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the upper lid comes down to meet the lower", "at": [0.032, -0.013, 0.006], "radius": [0.02, 0.012, 0.006], "move": [0, 0, -0.001]}` |

## kc2: not on a sheet (kc3 without the groove blob)

- film sha256 `eddad7bdd557560096fcf08c319b0207168e0854dde638967592c75609f85abb`
- rough sha256 `18d4dfe222193932de2b996d584e82327402d093691615892f8adc02cf390cf1`
- points: film 17,777, rough 7,900

| path in sal.json | was | is |
|---|---|---|
| `shapeOps/cheekSquint\*/0/at` | `[0.04, -0.015, -0.03]` | `[0.04, -0.015, -0.05]` |
| `shapeOps/cheekSquint\*/0/radius` | `[0.03, 0.03, 0.028]` | `[0.03, 0.03, 0.018]` |
| `shapeOps/cheekSquint\*/1/move` | `[0, 0, 0.002]` | `[0, 0, -0.002]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "trial: the upper lid comes down to meet the lower", "at": [0.032, -0.013, 0.006], "radius": [0.02, 0.012, 0.006], "move": [0, 0, -0.001]}` |
| `shapeOps/mouthSmile\*/0/at` | `[0.045, -0.015, -0.045]` | `[0.045, -0.015, -0.055]` |
| `shapeOps/mouthSmile\*/0/radius` | `[0.028, 0.03, 0.025]` | `[0.028, 0.03, 0.02]` |

## t1: teeth trial on the g1 head (step 5)

- film sha256 `24cf63eb283ed2a1201cf482c20da554548fb3acb7c0ece8605b50c4312f8c0a`
- rough sha256 `0aa67a4f2bcd12bffbf4e9ee3b1a5124744b5ef236806d16f2d7cf3420c3c3a0`
- points: film 17,537, rough 7,901

| path in sal.json | was | is |
|---|---|---|
| `teeth/perJaw` | `14` | `8` |
| `teeth/heightM` | `0.0078` | `0.0105` |
| `teeth/boxy` | `0.2` | `0.45` |
| `shapeOps/cheekSquint\*/1/radius` | `[0.02, 0.012, 0.01]` | `[0.007, 0.012, 0.01]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "the skin right under the lid comes 3 mm forward, a soft patch as wide as the eye (K2): the cheek's rise starts at the lid", "at": [0.032, -0.01, -0.014], "radius": [0.017, 0.012, 0.007], "move": [0, -0.003, 0]}` |

## t2: teeth trial on the g1 head (step 5)

- film sha256 `680d749f6ea5e26bb7b0e079c0e2fcd2d37e3b21f00c43c96d6d3a88c8c6fe2b`
- rough sha256 `0962b91b208517b7857f9a356dcab0168da5d32c841017b57f045be2d35f4a8b`
- points: film 17,617, rough 7,900

| path in sal.json | was | is |
|---|---|---|
| `teeth/perJaw` | `14` | `10` |
| `teeth/heightM` | `0.0078` | `0.0095` |
| `teeth/boxy` | `0.2` | `0.35` |
| `shapeOps/cheekSquint\*/1/radius` | `[0.02, 0.012, 0.01]` | `[0.007, 0.012, 0.01]` |
| `shapeOps/cheekSquint\*/+` | (nothing: a new item) | `{"op": "blob", "why": "the skin right under the lid comes 3 mm forward, a soft patch as wide as the eye (K2): the cheek's rise starts at the lid", "at": [0.032, -0.01, -0.014], "radius": [0.017, 0.012, 0.007], "move": [0, -0.003, 0]}` |

