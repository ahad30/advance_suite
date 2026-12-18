# Home page: image slots below the hero

The hero has its own six slots, listed in [hero-assets.md](hero-assets.md). This document covers the sections below it. Every slot is currently filled with a stock photograph under the [Unsplash License](https://unsplash.com/license), listed under [Current images](#current-images). They stand in until the owner's own photography arrives. A slot set back to `null` shows the section's drawn picture, captioned **Illustration**.

There are 33 slots. A slot is switched on, or its image replaced, by adding the files and one entry in `client/src/content/homeAssets.js`; no component changes.

## Rules for any image

The rules in [hero-assets.md](hero-assets.md#rules-for-any-image) apply here unchanged:

- **Allowed sources:** photographs taken for the owner, licensed photography, or original AI-generated imagery.
- **Captions are automatic.** The `kind` decides the caption: Photograph, Licensed photography (plus `credit`), or "AI-generated imagery, not a photograph of real products or premises".
- **No people, logos or labels without a release.** No real identifiable person may be generated with AI.
- **Factory imagery only as a labelled demo.** The owner asked (17 Dec 2026) for a factory and campus section as a demo. Its stock photographs sit only in that section, under a visible note that they are licensed stock standing in for the owner's own factory and are not Advance Suite's premises. The copy makes no capacity, certification or process claim (AGENTS.md, rule 5). Nowhere else may production-floor imagery appear, and the six craft stages stay captioned as an illustrative concept.
- **No downloads by the code.** Files are added by hand, after the licence has been checked.

## Files and compression

- **Folder:** `client/public/home/`. Name each file `{file}-{width}.{format}`, for example `look-1200.avif`.
- **Formats:** every width in both AVIF (quality 50–60) and WebP (quality 75–80).
- **Size:** each file under 250 KB; the 600 px and 800 px files under 120 KB.
- **Colour:** sRGB, metadata stripped.
- **Loading:** every image on this page below the hero loads lazily, and only once its section is close to the screen.

## The slots

| Slot (`homeAssets.js`)                        | Section                   | Files (`client/public/home/`)           | Master (px)                                   | Widths        |
| --------------------------------------------- | ------------------------- | --------------------------------------- | --------------------------------------------- | ------------- |
| `journeyWholesale`                            | 02 Journey, wholesale     | `journey-wholesale-{800,1200,1600}`     | 1600 × 2000                                   | 800,1200,1600 |
| `journeyRetail`                               | 02 Journey, retail        | `journey-retail-{800,1200,1600}`        | 1600 × 2000                                   | 800,1200,1600 |
| `look`                                        | 03 Shop the Look          | `look-{800,1200,1600}`                  | 1600 × 2000                                   | 800,1200,1600 |
| `craftFabric`                                 | 06 From Fabric to Fashion | `craft-fabric-{600,1200}`               | 1200 × 1200                                   | 600,1200      |
| `craftPattern`                                | 06                        | `craft-pattern-{600,1200}`              | 1200 × 1200                                   | 600,1200      |
| `craftCutting`                                | 06                        | `craft-cutting-{600,1200}`              | 1200 × 1200                                   | 600,1200      |
| `craftConstruction`                           | 06                        | `craft-construction-{600,1200}`         | 1200 × 1200                                   | 600,1200      |
| `craftFinishing`                              | 06                        | `craft-finishing-{600,1200}`            | 1200 × 1200                                   | 600,1200      |
| `craftFinished`                               | 06                        | `craft-finished-{600,1200}`             | 1200 × 1200                                   | 600,1200      |
| `occasionBusiness`                            | 08 Shop by Occasion       | `occasion-business-{800,1200,1600}`     | 1600 × 2000                                   | 800,1200,1600 |
| `occasionWedding`                             | 08                        | `occasion-wedding-{800,1200,1600}`      | 1600 × 2000                                   | 800,1200,1600 |
| `occasionEvening`                             | 08                        | `occasion-evening-{800,1200,1600}`      | 1600 × 2000                                   | 800,1200,1600 |
| `occasionEveryday`                            | 08                        | `occasion-everyday-{800,1200,1600}`     | 1600 × 2000                                   | 800,1200,1600 |
| `occasionEssentials`                          | 08                        | `occasion-essentials-{800,1200,1600}`   | 1600 × 2000                                   | 800,1200,1600 |
| `lifestyleCloth`                              | 05a Fabric to Lifestyle   | `lifestyle-cloth-{600,1000}`            | 1000 × 1250                                   | 600,1000      |
| `lifestyleWorn`                               | 05a                       | `lifestyle-worn-{600,1000}`             | 1000 × 1250                                   | 600,1000      |
| `factoryFloor`                                | Factory & campus (demo)   | `factory-floor-{1280,1920}`             | 1920 × 1080                                   | 1280,1920     |
| `factoryHands`, `factoryLine`, `factoryPress` | Factory & campus (demo)   | `factory-{hands,line,press}-{600,1000}` | 1000 × 1250                                   | 600,1000      |
| `campusAerial`                                | Factory & campus (demo)   | `campus-aerial-{1280,1920}`             | 1920 × 1080                                   | 1280,1920     |
| `campusRoof`                                  | Factory & campus (demo)   | `campus-roof-{800,1200}`                | 1200 × 800                                    | 800,1200      |
| `look01`–`look12`                             | Lookbook                  | `look-{01..12}-{600,1000}`              | 1000 × 1500 (`look07`, `look12`: 1000 × 1000) | 600,1000      |

Each file exists as `.avif` and `.webp`. One master serves every screen size; the frame crops it, so **set a focal point** (`focal.desktop`, CSS `object-position`) on every slot.

### Factory & campus and Lookbook

- **Factory & campus (demo):** a full-bleed workroom photograph that opens out from a framed card as it scrolls in, under a frosted-glass panel; three moments from the floor that widen under the pointer; the campus from the air with a glass card. Built for the owner's own factory and campus photographs: swap the files and set `kind: "photograph"`, and the demo note can then be rewritten with the owner's approval.
- **Lookbook:** twelve suits as worn, filtered by occasion (`LOOKBOOK` in `homeContent.js`) and opened full screen in a lightbox. Replace with the owner's lookbook shoots under the same names.

### Sections that stay drawn

- **04 Digital Suit Atelier**, **07 Private Label** and **11 Perfect Fit** draw the garment from the visitor's own choices (cloth, lapel, lining, brand name, fit). A photograph cannot follow those choices, so these sections have no slot. Their drawings are captioned as illustrations or concepts, and the Fit section says it is not a virtual fitting.
- **05 Fabric Library** shows the catalogue's own swatch images.
- **10 Wholesale Journey** and **12 Final CTA** are typographic.
- **New this season** uses the catalogue's own product images (newest first), and the **Journal** uses each post's cover from the journal API. Neither has a slot.
- **The brand section** (statement and label wall) and the **newsletter** postcard are drawn. The label wall's brand names are invented (`DEMO_LABELS` in `homeContent.js`) and captioned as fictional; never replace them with real client names without the owner's written approval.
- **Craftsmanship Stories** and its `storyFabric` photograph were removed when the Journal replaced them.

## What each image should show

**`journeyWholesale`: wholesale and private label**

- **Subject:** two or three finished jackets on dress forms or a rail, with folded cloth bolts and a blank woven label.
- **Setting:** a quiet, architectural room in deep navy or charcoal; one soft light from the upper left.
- **Frame:** 4:5 on phones, 16:11 on tablets, and on desktop the full height of the right half of the navy panel (about 3:4). Keep the garments in the centre 60% of the width.
- **Alt:** describe what is shown, for example "Three navy jackets on dress forms beside folded cloth".

**`journeyRetail`: ready to wear**

- **Subject:** one model, or one dressed form, in a mid-grey or sharkskin suit; full length or three-quarter.
- **Setting:** a warm ivory room or gallery wall, generous space around the figure, soft daylight.
- **Frame:** 4:5 on phones, 16:11 on tablets, 4:3.4 on desktop. Keep the figure centred, head no higher than 12% from the top.
- **Model:** a person needs a model release.

**`look`: the shoppable outfit**

- **Subject:** one outfit, head to knee or full length: a navy twill two-piece suit, white poplin spread-collar shirt, a dark grenadine tie and a silk pocket square. These are the four catalogue pieces the section sells.
- **Setting:** plain warm ivory background, even light, no props that compete with the clothes.
- **Frame:** 5:5.4 at every width, cut from the 4:5 master: about 7% of the height is lost, split between top and bottom. Keep the jacket's lapels and the tie knot in the middle third.
- **Hotspots:** the drawn look carries hotspots placed for the drawing. When a photograph fills this slot, set `LOOK.photoSpots` in `client/src/content/homeContent.js` to the per-cent position of each piece **in the 5:5.4 frame**, for example `{ "navy-twill-two-piece-suit": { x: 44, y: 55 }, ... }`. While `photoSpots` is `null`, the hotspots are hidden and the pieces are only listed.
- **Matching the catalogue:** if the photographed garments are not these exact catalogue pieces, leave `LOOK.photoMatchesCatalogue` as `false`. The section then calls the picture "styling inspiration" rather than claiming the pieces shown are the ones for sale.

**`craft*`: From Fabric to Fashion, six stages**

| Slot                | Subject                                                               |
| ------------------- | --------------------------------------------------------------------- |
| `craftFabric`       | Cloth bolts or a swatch book under raking light; the weave visible    |
| `craftPattern`      | Paper pattern pieces and a tailor's chalk on a table, seen from above |
| `craftCutting`      | Shears beside chalk-marked cloth, a check matched across two pieces   |
| `craftConstruction` | A half-made jacket front with canvas and basting stitches showing     |
| `craftFinishing`    | A buttonhole being finished, or a lapel under a pressing cloth        |
| `craftFinished`     | One finished jacket on a form, plain dark background                  |

- **Style:** close, hands-and-materials still lifes on a dark navy or charcoal ground, so the six read as a set. Hands may appear; faces should not.
- **Frame:** square on every screen. Keep the subject inside the centre 80%.
- **Honesty:** these images illustrate the stages; they are not a record of Advance Suite's workshop. The section's note says so and stays.

**`occasion*`: Shop by Occasion**

| Slot                 | Opens                        | Subject                                                     |
| -------------------- | ---------------------------- | ----------------------------------------------------------- |
| `occasionBusiness`   | Office Essentials collection | Navy or charcoal suit, white shirt, plain tie; office light |
| `occasionWedding`    | The Wedding Edit collection  | Light grey or navy suit with a boutonnière; garden or hall  |
| `occasionEvening`    | Evening category             | Dinner jacket, bow tie; low warm light                      |
| `occasionEveryday`   | Textured Weaves category     | Tweed or bouclé jacket, open collar; daylight               |
| `occasionEssentials` | Solids category              | Plain solid suit, flat lay or on a form; neutral ground     |

- **Frame:** the tiles differ: 4:5 for the first tile on phones, 16:10 for the rest on phones and tablets, and a mix of tall, 16:10 and 4:3 tiles on desktop. Keep the garment in a central band, between 25% and 75% of the height, so every crop holds it.
- **Text:** the bottom third carries the tile's name over a dark gradient. Avoid busy detail there.

**`lifestyleCloth` and `lifestyleWorn`: "From fabric to lifestyle"**

- **Subject:** one photograph of a suit being worn, used twice. `lifestyleWorn` shows the whole garment; `lifestyleCloth` is a close crop of the same jacket, so the cloth on both sides of the slider is the same cloth.
- **Frame:** 4:5 for both. Choose a cloth with a visible weave or check; a plain dark cloth shows nothing up close.
- **Hidden** while either slot is `null`: the section needs both halves.

## Current images

All are stock photographs under the [Unsplash License](https://unsplash.com/license): free for commercial use, no permission needed, credit appreciated. Each is captioned "Licensed photography · Photo: name / Unsplash". Unsplash does not guarantee model or property releases, so replace the ones showing people with the owner's own photography before a public launch. The garments shown are not Advance Suite products.

| Slot                 | Unsplash photo                                         | Photographer          | Crop and notes                                                                                      |
| -------------------- | ------------------------------------------------------ | --------------------- | --------------------------------------------------------------------------------------------------- |
| `journeyWholesale`   | [JAspUIjTnAI](https://unsplash.com/photos/JAspUIjTnAI) | Andrei Zhaboklitskii  | Tailor at his bench behind a jacket on a mannequin; 4:5 crop, focal 80% to keep the tailor in frame |
| `journeyRetail`      | [TVUUz6bMFSQ](https://unsplash.com/photos/TVUUz6bMFSQ) | Grigore Ricky         | Grey check suit in a field; 4:5 crop                                                                |
| `look`               | [zNPlKIWCoZc](https://unsplash.com/photos/zNPlKIWCoZc) | Benjamin R.           | Navy check suit, white shirt, tie; `LOOK.photoSpots` placed on it, `photoMatchesCatalogue: false`   |
| `craftFabric`        | [U4Ewfl8ewq0](https://unsplash.com/photos/U4Ewfl8ewq0) | Yasamine June         | Swatch book and buttons; square crop                                                                |
| `craftPattern`       | [oTvBFTB0wow](https://unsplash.com/photos/oTvBFTB0wow) | Erwin Bosman          | Cutting a paper pattern; square crop                                                                |
| `craftCutting`       | [oshVSMH6JZQ](https://unsplash.com/photos/oshVSMH6JZQ) | SIL Group             | Shears on dark cloth; square crop                                                                   |
| `craftConstruction`  | [jNKv4QohAk0](https://unsplash.com/photos/jNKv4QohAk0) | Alexander Andrews     | Sewing-machine foot; square crop, focal 28%                                                         |
| `craftFinishing`     | [qQKv7r1BaRw](https://unsplash.com/photos/qQKv7r1BaRw) | pina messina          | Tape measure, thread and scissors; square crop                                                      |
| `craftFinished`      | [4hKlL4bfraY](https://unsplash.com/photos/4hKlL4bfraY) | Vladimir Gladkov      | Grey jacket on a dress form; square crop                                                            |
| `occasionBusiness`   | [h5cd51KXmRQ](https://unsplash.com/photos/h5cd51KXmRQ) | Gregory Hayes         | Navy suit in a glass corridor                                                                       |
| `occasionWedding`    | [cVRgwcudqDU](https://unsplash.com/photos/cVRgwcudqDU) | Nathan Walker         | Grey three-piece with boutonnière                                                                   |
| `occasionEvening`    | [ZHmES480_XE](https://unsplash.com/photos/ZHmES480_XE) | Alvin Mahmudov        | Dinner jacket and bow tie                                                                           |
| `occasionEveryday`   | [JqRQtSr2MCI](https://unsplash.com/photos/JqRQtSr2MCI) | Logan Weaver          | Check jacket on a dress form; left 16% cropped off to remove a shop sign                            |
| `occasionEssentials` | [3FKaVc4llPA](https://unsplash.com/photos/3FKaVc4llPA) | Jinsoo Choi           | Rail of plain jackets and shirts in many colours; 4:5 crop, focal 55%                               |
| `lifestyleWorn`      | [ECJWF1NxSpM](https://unsplash.com/photos/ECJWF1NxSpM) | Benjamin R.           | Blue windowpane three-piece; 4:5 crop of the square original                                        |
| `lifestyleCloth`     | [ECJWF1NxSpM](https://unsplash.com/photos/ECJWF1NxSpM) | Benjamin R.           | Same photograph: lapel, pocket square and weave, cropped at 52–76% width and 12–42% height          |
| `factoryFloor`       | [dh1EDCiQ6lg](https://unsplash.com/photos/dh1EDCiQ6lg) | EqualStock            | Wide sewing floor; 16:9 crop. Demo stand-in, captioned as not the owner's premises                  |
| `factoryHands`       | [cNafR4gDSp8](https://unsplash.com/photos/cNafR4gDSp8) | Luba Glazunova        | Hands at an industrial machine; 4:5 crop, focal 62%                                                 |
| `factoryLine`        | [Mv4gduCPx5Q](https://unsplash.com/photos/Mv4gduCPx5Q) | EqualStock            | Cut pieces along a table; 4:5 crop                                                                  |
| `factoryPress`       | [2XHUGgnhZhA](https://unsplash.com/photos/2XHUGgnhZhA) | EqualStock            | Operator at a sewing station; 4:5 crop                                                              |
| `campusAerial`       | [pAEn9i6w1Zo](https://unsplash.com/photos/pAEn9i6w1Zo) | jason hu              | Aerial of an industrial park; 16:9 crop, no signage                                                 |
| `campusRoof`         | [KuXgEZXvFzM](https://unsplash.com/photos/KuXgEZXvFzM) | David Minich          | White building, ribbed roof; 3:2 crop                                                               |
| `look01`             | [UR-aK6OytaA](https://unsplash.com/photos/UR-aK6OytaA) | Bien'arts             | Lookbook; 2:3 crop                                                                                  |
| `look02`             | [Dkvx6ZxYAeg](https://unsplash.com/photos/Dkvx6ZxYAeg) | Ghavam Cheraghali     | Lookbook; 2:3 crop                                                                                  |
| `look03`             | [-eb0moHDPBI](https://unsplash.com/photos/-eb0moHDPBI) | Mohamad Khosravi      | Lookbook; 2:3 crop                                                                                  |
| `look04`             | [RuBXafq461A](https://unsplash.com/photos/RuBXafq461A) | Mohamad Khosravi      | Lookbook; 2:3 crop                                                                                  |
| `look05`             | [G-jo31ESuRE](https://unsplash.com/photos/G-jo31ESuRE) | Janko Ferlič          | Lookbook; 2:3 crop                                                                                  |
| `look06`             | [SZ5mK2PXNDM](https://unsplash.com/photos/SZ5mK2PXNDM) | Sophie Paterson       | Lookbook; 2:3 crop                                                                                  |
| `look07`             | [jSjhdXDZj_8](https://unsplash.com/photos/jSjhdXDZj_8) | Christian Buehner     | Lookbook; square crop, focal 35%                                                                    |
| `look08`             | [WMD64tMfc4k](https://unsplash.com/photos/WMD64tMfc4k) | Ali Morshedlou        | Lookbook; 2:3 crop                                                                                  |
| `look09`             | [hDANeGXvWRw](https://unsplash.com/photos/hDANeGXvWRw) | Ruthson Zimmerman     | Lookbook; 2:3 crop                                                                                  |
| `look10`             | [MO0p0WookSk](https://unsplash.com/photos/MO0p0WookSk) | Kevin Lanceplaine     | Lookbook; 2:3 crop                                                                                  |
| `look11`             | [C6NXdpUMOH4](https://unsplash.com/photos/C6NXdpUMOH4) | Pablo Lancaster Jones | Lookbook; 2:3 crop                                                                                  |
| `look12`             | [Ci_fZ5cL9Jo](https://unsplash.com/photos/Ci_fZ5cL9Jo) | Benjamin R.           | Lookbook; square crop, focal 35%                                                                    |

### Replacing them with the owner's photography

1. Export the new image at the slot's widths, in AVIF and WebP, under the **same file names** in `client/public/home/`.
2. In `client/src/content/homeAssets.js`, change the slot's `kind` (`"photograph"` for the owner's own), `alt` and `credit`.
3. For `look`, move the points in `LOOK.photoSpots` onto the new photograph, and set `photoMatchesCatalogue: true` only if it shows the exact catalogue pieces.

## Switching a slot on

1. Export the files at the widths above into `client/public/home/`, in AVIF and WebP.
2. In `client/src/content/homeAssets.js`, replace the slot's `null` in `HOME_ASSETS`:

   ```js
   look: {
   	kind: "photograph", // or "licensed" / "ai-generated"
   	alt: "Navy twill suit with a white shirt and dark grenadine tie",
   	focal: { desktop: "50% 45%" },
   	credit: undefined, // e.g. "Photograph: Name / Agency" for licensed work
   },
   ```

3. For `look`, also set `LOOK.photoSpots` (and `photoMatchesCatalogue` if the pieces match), as described above.
4. Run `npm test`, then `npm run e2e -- e2e/home-sections.spec.js`. Look at the section at 375, 768, 1440 and 1920 px.

A unit test (`client/src/content/heroContent.test.js`) checks the slot list and the file naming.
