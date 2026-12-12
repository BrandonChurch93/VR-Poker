# B6655 (b) Updated 24 Built-Eye Calls (Bound = 2 px + Man's Worst Rule Miss on Built Rest Eyes)

- Frozen rule commit: `644c10d0eed315e436bcd2dd4211ba45f2889e3e` (untouched)
- Man-level bounds by B6655 (b): Sal `2 + 4 = 6 px` (worst rest miss `-4 px` on `sal_rough_rest R/VL`), Vince `2 + 1 = 3 px` (worst rest miss `1 px`), Donnie `2 + 1 = 3 px` (worst rest miss `1 px`).
- Scale set by IPD ratio `scale = IPD_copy / IPD_still`. On a build still, the opening is the exact judge's (B6581 (3)); frozen rule's scaled count is printed beside it.

| Still (PNG sha256) | Eye | Approved Eye | Bound | Scale (`IPD_copy/IPD_still`) | Exact Judge -> Scaled | Verdict (Exact Judge) | Frozen Rule -> Scaled (aside) | Blind `[least..greatest]` (Band) |
|---|---|---|---:|---|---|---|---|---|
| `sal_film_rest.png` (`aef6444950f9`) | R (VL) | F1 rest VL | ±6 px | 1.0502 (`188.02/179.03`) | 28 -> 29.41 | **NOT TOLD APART** | 26 -> 27.31 | `25..25` (`19..31`) |
| `sal_film_rest.png` (`aef6444950f9`) | L (VR) | F1 rest VR | ±6 px | 1.0502 (`188.02/179.03`) | 27 -> 28.36 | **NOT TOLD APART** | 27 -> 28.36 | `22..24` (`16..30`) |
| `sal_film_f103.png` (`d5b51f84ccd8`) | R (VL) | F1 laugh VL | ±6 px | 1.0000 (`181.01/181.01`) | 18 -> 18.00 | **NOT TOLD APART** | 16 -> 16.00 | `15..16` (`9..22`) |
| `sal_film_f103.png` (`d5b51f84ccd8`) | L (VR) | F1 laugh VR | ±6 px | 1.0000 (`181.01/181.01`) | 15 -> 15.00 | **NOT TOLD APART** | 16 -> 16.00 | `15..16` (`9..22`) |
| `sal_rough_rest.png` (`fdb4c628c0af`) | R (VL) | F1 rest VL | ±6 px | 1.0446 (`188.02/180.00`) | 27 -> 28.20 | **NOT TOLD APART** | 23 -> 24.02 | `25..25` (`19..31`) |
| `sal_rough_rest.png` (`fdb4c628c0af`) | L (VR) | F1 rest VR | ±6 px | 1.0446 (`188.02/180.00`) | 26 -> 27.16 | **NOT TOLD APART** | 23 -> 24.02 | `22..24` (`16..30`) |
| `sal_rough_f103.png` (`3d822e6543b1`) | R (VL) | F1 laugh VL | ±6 px | 0.9998 (`181.01/181.04`) | 16 -> 16.00 | **NOT TOLD APART** | 14 -> 14.00 | `15..16` (`9..22`) |
| `sal_rough_f103.png` (`3d822e6543b1`) | L (VR) | F1 laugh VR | ±6 px | 0.9998 (`181.01/181.04`) | 15 -> 15.00 | **NOT TOLD APART** | 14 -> 14.00 | `15..16` (`9..22`) |
| `vince_film_rest.png` (`760cf15d8f33`) | R (VL) | F2 rest VL | ±3 px | 1.0056 (`167.01/166.08`) | 20 -> 20.11 | **NOT TOLD APART** | 19 -> 19.11 | `22..24` (`19..27`) |
| `vince_film_rest.png` (`760cf15d8f33`) | L (VR) | F2 rest VR | ±3 px | 1.0056 (`167.01/166.08`) | 19 -> 19.11 | **LESS OPEN** | 18 -> 18.10 | `23..24` (`20..27`) |
| `vince_film_c621.png` (`0e751bc1556f`) | R (VL) | F2 laugh VL | ±3 px | 1.0295 (`166.00/161.25`) | 7 -> 7.21 | **NOT TOLD APART** | 8 -> 8.24 | `10..12` (`7..15`) |
| `vince_film_c621.png` (`0e751bc1556f`) | L (VR) | F2 laugh VR | ±3 px | 1.0295 (`166.00/161.25`) | 7 -> 7.21 | **NOT TOLD APART** | 8 -> 8.24 | `10..11` (`7..14`) |
| `vince_rough_rest.png` (`1547e0074fd9`) | R (VL) | F2 rest VL | ±3 px | 0.9824 (`167.01/170.00`) | 20 -> 19.65 | **NOT TOLD APART** | 19 -> 18.67 (rule says LESS OPEN) | `22..24` (`19..27`) |
| `vince_rough_rest.png` (`1547e0074fd9`) | L (VR) | F2 rest VR | ±3 px | 0.9824 (`167.01/170.00`) | 19 -> 18.67 | **LESS OPEN** | 20 -> 19.65 | `23..24` (`20..27`) |
| `vince_rough_c621.png` (`8c89b7738eb8`) | R (VL) | F2 laugh VL | ±3 px | 1.0291 (`166.00/161.31`) | 7 -> 7.20 | **NOT TOLD APART** | 8 -> 8.23 | `10..12` (`7..15`) |
| `vince_rough_c621.png` (`8c89b7738eb8`) | L (VR) | F2 laugh VR | ±3 px | 1.0291 (`166.00/161.31`) | 7 -> 7.20 | **NOT TOLD APART** | 8 -> 8.23 | `10..11` (`7..14`) |
| `donnie_film_rest.png` (`7ee1af459fde`) | R (VL) | F3 rest VL | ±3 px | 1.0476 (`154.00/147.00`) | 23 -> 24.10 | **NOT TOLD APART** | 24 -> 25.14 | `22..23` (`19..26`) |
| `donnie_film_rest.png` (`7ee1af459fde`) | L (VR) | F3 rest VR | ±3 px | 1.0476 (`154.00/147.00`) | 22 -> 23.05 | **NOT TOLD APART** | 21 -> 22.00 | `22..25` (`19..28`) |
| `donnie_film_f133.png` (`bb69f6787e17`) | R (VL) | F3 laugh VL | ±3 px | 0.9934 (`151.00/152.01`) | 13 -> 12.91 | **NOT TOLD APART** | 13 -> 12.91 | `15..16` (`12..19`) |
| `donnie_film_f133.png` (`bb69f6787e17`) | L (VR) | F3 laugh VR | ±3 px | 0.9934 (`151.00/152.01`) | 13 -> 12.91 | **NOT TOLD APART** | 14 -> 13.91 | `13..15` (`10..18`) |
| `donnie_rough_rest.png` (`dd3c338bf905`) | R (VL) | F3 rest VL | ±3 px | 1.0405 (`154.00/148.00`) | 22 -> 22.89 | **NOT TOLD APART** | 22 -> 22.89 | `22..23` (`19..26`) |
| `donnie_rough_rest.png` (`dd3c338bf905`) | L (VR) | F3 rest VR | ±3 px | 1.0405 (`154.00/148.00`) | 21 -> 21.85 | **NOT TOLD APART** | 21 -> 21.85 | `22..25` (`19..28`) |
| `donnie_rough_f133.png` (`de4f21c8f57f`) | R (VL) | F3 laugh VL | ±3 px | 0.9802 (`151.00/154.05`) | 13 -> 12.74 | **NOT TOLD APART** | 12 -> 11.76 (rule says LESS OPEN) | `15..16` (`12..19`) |
| `donnie_rough_f133.png` (`de4f21c8f57f`) | L (VR) | F3 laugh VR | ±3 px | 0.9802 (`151.00/154.05`) | 12 -> 11.76 | **NOT TOLD APART** | 13 -> 12.74 | `13..15` (`10..18`) |
