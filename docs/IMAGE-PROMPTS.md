# Amp & Co. Product Image Prompts (Google Flow)

Generated from the template in docs/SPEC.md ("Product images with Google Flow"). Every prompt shares the same background, lighting and framing so the catalog looks like one brand.

## How to use

1. Open Google Flow, choose image generation, and set the aspect ratio listed for each set (or the nearest one Flow offers).
2. Paste one prompt at a time. Generate a few options and keep the best one.
3. Reject any image with invented logos, text, extra buttons or warped shapes.
4. Download it into the `incoming-images/` folder at the project root, renamed to the checklist name. Any format works (PNG, JPG, WebP, AVIF) and capitals don't matter: `hp-studio-black-front.png` is fine.
5. Run `npm run images:import`. It crops each image to its set's shape from the centre, resizes it to the size below, saves it as WebP (quality 80) in the right folder and updates `src/data/available-images.ts`. It also lists what is still missing. Run it again any time; a re-imported image replaces the old one.
6. Tick the box when the file is in place.

**First round (essentials, 28 images):** the `-front` view of every colour (22), the hero and the 5 category tiles. They fill every product card, cart line and the landing page. Angle and detail views and the lifestyle promo can follow; missing images keep their placeholder.

Keep the downloads until the site looks right; `incoming-images/` is ignored by git.

| Image set | Size | Aspect ratio | Folder | Count |
| --- | --- | --- | --- | --- |
| Product images | 1200 x 1200 | 1:1 | public/images/products | 66 |
| Hero image | 1600 x 1200 | 4:3 | public/images/hero | 1 |
| Category tiles | 800 x 800 | 1:1 | public/images/categories | 5 |
| Lifestyle (optional) | 1600 x 900 | 16:9 | public/images/lifestyle | 1 |

## Colours (draft)

The spec says 1 to 3 colours per product but does not name them. These are a draft; change them here before generating, and products.ts will use the same list.

| Colour | Hex (for the colour picker) | Prompt wording |
| --- | --- | --- |
| Black | #111827 | matte black |
| White | #F8FAFC | matte white |
| Blue | #2563EB | deep blue |
| Silver | #CBD5E1 | brushed silver |

| Product | Colours |
| --- | --- |
| Studio ANC Headphones (hp-studio) | Black, White, Blue |
| Lite On-Ear Headphones (hp-lite) | Black, White |
| Air Buds Pro (ANC) (eb-pro) | Black, White |
| Air Buds Basic (eb-basic) | White, Blue |
| Pulse Smartwatch (wr-watch) | Black, Silver |
| Pulse Band (wr-band) | Black, Blue |
| Tower Speaker (waterproof) (sp-tower) | Black, Blue |
| Mini Speaker (sp-mini) | Black, White, Blue |
| 65W GaN Charger (ac-charger) | White |
| 20,000mAh Power Bank (ac-powerbank) | Black, White |
| USB-C Braided Cable (1 m) (ac-cable) | Black |

## Product images

### Studio ANC Headphones (hp-studio)

- [x] `hp-studio-black-front.webp`

  ```text
  Studio product photo of over-ear wireless noise-cancelling headphones with cushioned ear cups and a padded headband in matte black finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `hp-studio-black-angle.webp`

  ```text
  Studio product photo of over-ear wireless noise-cancelling headphones with cushioned ear cups and a padded headband in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `hp-studio-black-detail.webp`

  ```text
  Studio product photo of over-ear wireless noise-cancelling headphones with cushioned ear cups and a padded headband in matte black finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `hp-studio-white-front.webp`

  ```text
  Studio product photo of over-ear wireless noise-cancelling headphones with cushioned ear cups and a padded headband in matte white finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `hp-studio-white-angle.webp`

  ```text
  Studio product photo of over-ear wireless noise-cancelling headphones with cushioned ear cups and a padded headband in matte white finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `hp-studio-white-detail.webp`

  ```text
  Studio product photo of over-ear wireless noise-cancelling headphones with cushioned ear cups and a padded headband in matte white finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `hp-studio-blue-front.webp`

  ```text
  Studio product photo of over-ear wireless noise-cancelling headphones with cushioned ear cups and a padded headband in deep blue finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `hp-studio-blue-angle.webp`

  ```text
  Studio product photo of over-ear wireless noise-cancelling headphones with cushioned ear cups and a padded headband in deep blue finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `hp-studio-blue-detail.webp`

  ```text
  Studio product photo of over-ear wireless noise-cancelling headphones with cushioned ear cups and a padded headband in deep blue finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

### Lite On-Ear Headphones (hp-lite)

- [x] `hp-lite-black-front.webp`

  ```text
  Studio product photo of lightweight on-ear wireless headphones with a slim adjustable headband in matte black finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `hp-lite-black-angle.webp`

  ```text
  Studio product photo of lightweight on-ear wireless headphones with a slim adjustable headband in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `hp-lite-black-detail.webp`

  ```text
  Studio product photo of lightweight on-ear wireless headphones with a slim adjustable headband in matte black finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `hp-lite-white-front.webp`

  ```text
  Studio product photo of lightweight on-ear wireless headphones with a slim adjustable headband in matte white finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `hp-lite-white-angle.webp`

  ```text
  Studio product photo of lightweight on-ear wireless headphones with a slim adjustable headband in matte white finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `hp-lite-white-detail.webp`

  ```text
  Studio product photo of lightweight on-ear wireless headphones with a slim adjustable headband in matte white finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

### Air Buds Pro (ANC) (eb-pro)

- [x] `eb-pro-black-front.webp`

  ```text
  Studio product photo of true wireless noise-cancelling earbuds with a compact rounded charging case, case lid open, both earbuds visible in matte black finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `eb-pro-black-angle.webp`

  ```text
  Studio product photo of true wireless noise-cancelling earbuds with a compact rounded charging case, case lid open, both earbuds visible in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `eb-pro-black-detail.webp`

  ```text
  Studio product photo of true wireless noise-cancelling earbuds with a compact rounded charging case, case lid open, both earbuds visible in matte black finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `eb-pro-white-front.webp`

  ```text
  Studio product photo of true wireless noise-cancelling earbuds with a compact rounded charging case, case lid open, both earbuds visible in matte white finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `eb-pro-white-angle.webp`

  ```text
  Studio product photo of true wireless noise-cancelling earbuds with a compact rounded charging case, case lid open, both earbuds visible in matte white finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `eb-pro-white-detail.webp`

  ```text
  Studio product photo of true wireless noise-cancelling earbuds with a compact rounded charging case, case lid open, both earbuds visible in matte white finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

### Air Buds Basic (eb-basic)

- [x] `eb-basic-white-front.webp`

  ```text
  Studio product photo of true wireless earbuds with a small pill-shaped charging case, case lid open, both earbuds visible in matte white finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `eb-basic-white-angle.webp`

  ```text
  Studio product photo of true wireless earbuds with a small pill-shaped charging case, case lid open, both earbuds visible in matte white finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `eb-basic-white-detail.webp`

  ```text
  Studio product photo of true wireless earbuds with a small pill-shaped charging case, case lid open, both earbuds visible in matte white finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `eb-basic-blue-front.webp`

  ```text
  Studio product photo of true wireless earbuds with a small pill-shaped charging case, case lid open, both earbuds visible in deep blue finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `eb-basic-blue-angle.webp`

  ```text
  Studio product photo of true wireless earbuds with a small pill-shaped charging case, case lid open, both earbuds visible in deep blue finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `eb-basic-blue-detail.webp`

  ```text
  Studio product photo of true wireless earbuds with a small pill-shaped charging case, case lid open, both earbuds visible in deep blue finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

### Pulse Smartwatch (wr-watch)

- [x] `wr-watch-black-front.webp`

  ```text
  Studio product photo of square smartwatch with a blank dark screen and a soft silicone strap in matte black finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `wr-watch-black-angle.webp`

  ```text
  Studio product photo of square smartwatch with a blank dark screen and a soft silicone strap in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `wr-watch-black-detail.webp`

  ```text
  Studio product photo of square smartwatch with a blank dark screen and a soft silicone strap in matte black finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `wr-watch-silver-front.webp`

  ```text
  Studio product photo of square smartwatch with a blank dark screen and a soft silicone strap in brushed silver finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `wr-watch-silver-angle.webp`

  ```text
  Studio product photo of square smartwatch with a blank dark screen and a soft silicone strap in brushed silver finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `wr-watch-silver-detail.webp`

  ```text
  Studio product photo of square smartwatch with a blank dark screen and a soft silicone strap in brushed silver finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

### Pulse Band (wr-band)

- [x] `wr-band-black-front.webp`

  ```text
  Studio product photo of slim fitness tracker band with a small blank dark screen and a silicone strap in matte black finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `wr-band-black-angle.webp`

  ```text
  Studio product photo of slim fitness tracker band with a small blank dark screen and a silicone strap in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `wr-band-black-detail.webp`

  ```text
  Studio product photo of slim fitness tracker band with a small blank dark screen and a silicone strap in matte black finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `wr-band-blue-front.webp`

  ```text
  Studio product photo of slim fitness tracker band with a small blank dark screen and a silicone strap in deep blue finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `wr-band-blue-angle.webp`

  ```text
  Studio product photo of slim fitness tracker band with a small blank dark screen and a silicone strap in deep blue finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `wr-band-blue-detail.webp`

  ```text
  Studio product photo of slim fitness tracker band with a small blank dark screen and a silicone strap in deep blue finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

### Tower Speaker (waterproof) (sp-tower)

- [x] `sp-tower-black-front.webp`

  ```text
  Studio product photo of tall cylindrical waterproof portable bluetooth speaker with fabric mesh and a carry strap in matte black finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `sp-tower-black-angle.webp`

  ```text
  Studio product photo of tall cylindrical waterproof portable bluetooth speaker with fabric mesh and a carry strap in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `sp-tower-black-detail.webp`

  ```text
  Studio product photo of tall cylindrical waterproof portable bluetooth speaker with fabric mesh and a carry strap in matte black finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `sp-tower-blue-front.webp`

  ```text
  Studio product photo of tall cylindrical waterproof portable bluetooth speaker with fabric mesh and a carry strap in deep blue finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `sp-tower-blue-angle.webp`

  ```text
  Studio product photo of tall cylindrical waterproof portable bluetooth speaker with fabric mesh and a carry strap in deep blue finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `sp-tower-blue-detail.webp`

  ```text
  Studio product photo of tall cylindrical waterproof portable bluetooth speaker with fabric mesh and a carry strap in deep blue finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

### Mini Speaker (sp-mini)

- [x] `sp-mini-black-front.webp`

  ```text
  Studio product photo of small round portable bluetooth speaker with fabric mesh and a short wrist loop in matte black finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `sp-mini-black-angle.webp`

  ```text
  Studio product photo of small round portable bluetooth speaker with fabric mesh and a short wrist loop in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `sp-mini-black-detail.webp`

  ```text
  Studio product photo of small round portable bluetooth speaker with fabric mesh and a short wrist loop in matte black finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `sp-mini-white-front.webp`

  ```text
  Studio product photo of small round portable bluetooth speaker with fabric mesh and a short wrist loop in matte white finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `sp-mini-white-angle.webp`

  ```text
  Studio product photo of small round portable bluetooth speaker with fabric mesh and a short wrist loop in matte white finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `sp-mini-white-detail.webp`

  ```text
  Studio product photo of small round portable bluetooth speaker with fabric mesh and a short wrist loop in matte white finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `sp-mini-blue-front.webp`

  ```text
  Studio product photo of small round portable bluetooth speaker with fabric mesh and a short wrist loop in deep blue finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `sp-mini-blue-angle.webp`

  ```text
  Studio product photo of small round portable bluetooth speaker with fabric mesh and a short wrist loop in deep blue finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `sp-mini-blue-detail.webp`

  ```text
  Studio product photo of small round portable bluetooth speaker with fabric mesh and a short wrist loop in deep blue finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

### 65W GaN Charger (ac-charger)

- [x] `ac-charger-white-front.webp`

  ```text
  Studio product photo of compact 65W USB-C wall charger with folding prongs and two USB-C ports in matte white finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `ac-charger-white-angle.webp`

  ```text
  Studio product photo of compact 65W USB-C wall charger with folding prongs and two USB-C ports in matte white finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `ac-charger-white-detail.webp`

  ```text
  Studio product photo of compact 65W USB-C wall charger with folding prongs and two USB-C ports in matte white finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

### 20,000mAh Power Bank (ac-powerbank)

- [x] `ac-powerbank-black-front.webp`

  ```text
  Studio product photo of slim rectangular 20,000mAh power bank with USB-C ports and a small LED indicator row in matte black finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `ac-powerbank-black-angle.webp`

  ```text
  Studio product photo of slim rectangular 20,000mAh power bank with USB-C ports and a small LED indicator row in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `ac-powerbank-black-detail.webp`

  ```text
  Studio product photo of slim rectangular 20,000mAh power bank with USB-C ports and a small LED indicator row in matte black finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `ac-powerbank-white-front.webp`

  ```text
  Studio product photo of slim rectangular 20,000mAh power bank with USB-C ports and a small LED indicator row in matte white finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `ac-powerbank-white-angle.webp`

  ```text
  Studio product photo of slim rectangular 20,000mAh power bank with USB-C ports and a small LED indicator row in matte white finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `ac-powerbank-white-detail.webp`

  ```text
  Studio product photo of slim rectangular 20,000mAh power bank with USB-C ports and a small LED indicator row in matte white finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

### USB-C Braided Cable (1 m) (ac-cable)

- [x] `ac-cable-black-front.webp`

  ```text
  Studio product photo of neatly coiled braided USB-C to USB-C cable, 1 metre in matte black finish, minimal modern design, no logos or text, front view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `ac-cable-black-angle.webp`

  ```text
  Studio product photo of neatly coiled braided USB-C to USB-C cable, 1 metre in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [ ] `ac-cable-black-detail.webp`

  ```text
  Studio product photo of neatly coiled braided USB-C to USB-C cable, 1 metre in matte black finish, minimal modern design, no logos or text, close-up detail view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

## Hero image

- [x] `public/images/hero/hero-hp-studio.webp` (1600 x 1200, 4:3)

  ```text
  Studio product photo of over-ear wireless noise-cancelling headphones in matte black finish, minimal modern design, no logos or text, dramatic low three-quarter angle with the headband arcing toward the camera, on a seamless light grey (#F1F5F9) background, soft directional studio light with a gentle rim highlight, subtle shadow, high detail, photorealistic, 4:3 framing with empty space on the left for a headline
  ```

## Category tiles

- [x] `public/images/categories/headphones.webp` (800 x 800, 1:1)

  ```text
  Studio product photo of over-ear wireless headphones in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `public/images/categories/earbuds.webp` (800 x 800, 1:1)

  ```text
  Studio product photo of true wireless earbuds beside an open charging case in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `public/images/categories/wearables.webp` (800 x 800, 1:1)

  ```text
  Studio product photo of a square smartwatch and a slim fitness band side by side in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `public/images/categories/speakers.webp` (800 x 800, 1:1)

  ```text
  Studio product photo of a tall cylindrical speaker and a small round speaker side by side in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

- [x] `public/images/categories/accessories.webp` (800 x 800, 1:1)

  ```text
  Studio product photo of a compact USB-C wall charger, a slim power bank and a coiled braided cable arranged together in matte black finish, minimal modern design, no logos or text, three-quarter angle view, centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow, high detail, photorealistic, square 1:1 framing
  ```

## Lifestyle (optional)

- [ ] `public/images/lifestyle/bundle-promo.webp` (1600 x 900, 16:9)

  ```text
  Lifestyle photo of a person relaxing at home wearing matte black over-ear wireless headphones, a matte black cylindrical bluetooth speaker on a wooden side table nearby, minimal modern interior, no logos or text, soft natural window light, calm muted tones with light grey walls, photorealistic, 16:9 framing with empty space on the right for text
  ```
