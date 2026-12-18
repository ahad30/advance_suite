# Home hero: image slots

The home hero has three slides: wholesale and private label, the ready-to-wear collection, and the Suit Studio showroom. Slides 1 and 2 currently show stock photographs under the [Unsplash License](https://unsplash.com/license) (see [Current images](#current-images)). Slide 3 stays drawn in code (SVG), captioned **Illustration**, because its suit changes with the cloth the visitor picks. A slot set back to `null` brings back its drawn scene.

This document lists the six image slots, what each image must show, and how to switch one on. The code needs no change beyond one entry in `client/src/content/heroAssets.js`. The sections below the hero have their own slots, listed in [homepage-assets.md](homepage-assets.md).

## Rules for any image

- **What can be used:**
  - photographs taken for the owner;
  - licensed stock or agency photography;
  - original AI-generated imagery.
- **Never present an image as something it isn't.** AI-generated imagery must not be presented as real Advance Suite products, staff, factories or premises. The caption the code shows comes from the image's `kind`:

  | `kind`         | Caption shown                                                       |
  | -------------- | ------------------------------------------------------------------- |
  | `photograph`   | Photograph                                                          |
  | `licensed`     | Licensed photography (plus the `credit` line)                       |
  | `ai-generated` | AI-generated imagery, not a photograph of real products or premises |

- **Things an image must not imply:**
  - No real people, logos or labels without a model or property release.
  - No factory or production-floor imagery in the hero. A single tailor at work may appear only when captioned as a concept, never as Advance Suite's own workshop. The home page's Factory & campus demo section is the one exception, labelled as stock (see [homepage-assets.md](homepage-assets.md#rules-for-any-image)). Nothing in the prototype may suggest manufacturing capabilities or credentials that haven't been confirmed (AGENTS.md, rule 5).
- **Nothing is downloaded by the code.** Files are added to the repository by hand, after the licence is checked.

## Where files go

Put the files in `client/public/hero/`. The names follow the pattern `{file}-{width}.{format}`.

- **Formats:** export every width in **both** AVIF and WebP. The browser picks AVIF where it can, and WebP otherwise.
- **Compression:** AVIF at quality 50–60. WebP at quality 75–80. Each desktop file should stay under 350 KB at 1920w, and each mobile file under 180 KB.
- **Colour:** sRGB, metadata stripped.

## The six slots

| Slot (`heroAssets.js`) | Files (`client/public/hero/`)                    | Master size (px) | Ratio | Exported widths  | Shown                                      |
| ---------------------- | ------------------------------------------------ | ---------------- | ----- | ---------------- | ------------------------------------------ |
| `wholesaleDesktop`     | `wholesale-desktop-{1280,1920,2880}.{avif,webp}` | 2880 × 1620      | 16:9  | 1280, 1920, 2880 | Slide 1, 1024 px and wider                 |
| `wholesaleMobile`      | `wholesale-mobile-{750,1080}.{avif,webp}`        | 1080 × 1350      | 4:5   | 750, 1080        | Slide 1, below 1024 px                     |
| `retailDesktop`        | `retail-desktop-{1280,1920,2880}.{avif,webp}`    | 2880 × 1620      | 16:9  | 1280, 1920, 2880 | Slide 2, 1024 px and wider                 |
| `retailMobile`         | `retail-mobile-{750,1080}.{avif,webp}`           | 1080 × 1350      | 4:5   | 750, 1080        | Slide 2, below 1024 px                     |
| `craftDetail`          | `craft-detail-{600,1200}.{avif,webp}`            | 1200 × 1500      | 4:5   | 600, 1200        | The framed close-up inset on slide 1       |
| `architecture`         | `architecture-{1920,2880}.{avif,webp}`           | 2880 × 1620      | 16:9  | 1920, 2880       | Background layer behind the drawn garments |

A unit test (`client/src/content/heroContent.test.js`) checks that each slot keeps these proportions.

### How the layout uses the images

- **On desktop (1024 px and wider):**
  - The image fills the hero, behind the text.
  - The left 45% of the image sits under the headline and a dark scrim (a soft gradient that darkens the image so the text stays readable).
  - **Keep the subject in the right 55%.**
- **On phones and tablets (below 1024 px):**
  - The text comes first.
  - The image sits below the text and the controls, in its own box. That box is about 4:5 on phones and 16:10 on tablets.
  - **Keep the subject centred.**
- **Focal point:** set `focal.desktop` and `focal.mobile` (CSS `object-position`, for example `"70% 40%"`) so the crop keeps the subject.

### What each image should show

**`wholesaleDesktop` / `wholesaleMobile`: "Your Brand. Our Craft."**

- **Scene:** a cinematic menswear campaign in a sophisticated architectural setting, such as stone arches or a gallery hall.
- **Subject:** two or three finished tailored garments on forms or a rail, with folded cloth or bolts nearby. A woven label may be visible.
- **Colour and light:** deep navy and charcoal, with one soft directional light from the upper right.
- **Restrictions:** no factory floor, machinery or workers.
- **Desktop crop:** focal point about 70% 50%; the garments sit between 55% and 95% of the width.
- **Mobile crop:** focal point about 55% 50%; the garments fill the frame from 10% to 95% of the height.

**`retailDesktop` / `retailMobile`: "Elegance Beyond the Ordinary."**

- **Scene:** an international luxury menswear editorial: one model or a dressed form in a tailored suit.
- **Setting:** architectural arches, with soft directional light and generous negative space on the left.
- **Model:** if a person appears, they need a model release. No real identifiable person may be generated with AI.
- **Desktop crop:** focal point about 72% 45%.
- **Mobile crop:** focal point about 50% 40%.

**`craftDetail`**

- **Subject:** a close-up of a craftsmanship detail (a woven neck label on a jacket lining, hand stitching on a lapel, a buttonhole) or a tailor at work. The inset's caption starts with "Concept", so it is never read as the owner's workshop.
- **Background:** dark, so it reads as a framed inset at about 140 px wide on desktop.
- **Labels:** must not show any real brand. Leave it blank, or use "Your label".

**`architecture`**

- **Subject:** an empty architectural interior (arches, colonnade or gallery wall) in deep navy or charcoal, with no people and no garments.
- **Use:** it replaces the drawn colonnade behind the drawn garments on slides 1 and 2.
- **Light:** keep it soft, with the lower third dark enough for the garments to stand out.

## Current images

| Slot                                   | Unsplash photo                                         | Photographer   | Crop and notes                                                                                                                                                                |
| -------------------------------------- | ------------------------------------------------------ | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `wholesaleDesktop` / `wholesaleMobile` | [29pFbI_D1Sc](https://unsplash.com/photos/29pFbI_D1Sc) | Tamarcus Brown | Man in a blue suit on a street, to the right of the headline; 16:9 crop at 30% height, 4:5 crop at 68% width, shown from the top on phones so his face is on the first screen |
| `retailDesktop` / `retailMobile`       | [WdJkXFQ4VHY](https://unsplash.com/photos/WdJkXFQ4VHY) | Ben Rosett     | Grey jacket, hand at the tie; 16:9 crop at 35% height, 4:5 crop centred                                                                                                       |
| `craftDetail`                          | [aNZRsjiB7x8](https://unsplash.com/photos/aNZRsjiB7x8) | Anil Reddy     | A tailor stitching dark cloth at a sewing machine; 4:5 crop. Framed inset over slide 1 on desktop, captioned "Concept"                                                        |
| `architecture`                         | none                                                   |                | Only used behind the drawn scenes, so it is not needed while slides 1 and 2 have photographs                                                                                  |

The licence terms, the model-release caveat and the replacement steps are the same as in [homepage-assets.md](homepage-assets.md#current-images); hero files live in `client/public/hero/`.

## Motion

- **Slide change:** the incoming slide wipes in from the right (a `clip-path` reveal over 1.1 s) while the outgoing one stays underneath until it is covered.
- **Slow zoom:** the active photograph scales from 1 to 1.07 over nine seconds.
- **Headline:** each word rises out of a blur, one after another, whenever a slide becomes active. The first slide's headline is shown at once on page load, so it never delays the first paint.
- **Pointer, desktop mice only:** the photograph drifts against the pointer (`.hero-depth`), the detail inset drifts the other way, and a soft spotlight follows the pointer while it is over the hero.
- **Primary button:** a slow light sweep every five seconds.
- **Reduced motion:** with `prefers-reduced-motion: reduce` none of this runs, and autoplay stays off.

## Switching a slot on

1. Export the files at the widths above into `client/public/hero/`.
2. In `client/src/content/heroAssets.js`, replace the slot's `null`:

   ```js
   wholesaleDesktop: {
   	kind: "ai-generated", // or "photograph" / "licensed"
   	alt: "", // decorative: the slide's text says what the slide is about
   	focal: { desktop: "70% 50%" },
   	credit: undefined, // e.g. "Photograph: Name / Agency" for licensed work
   },
   ```

3. Run `npm test`, then `npm run e2e -- e2e/home-hero.spec.js`. Look at the slide at 375, 768, 1440 and 1920 px.

When a slide's desktop and mobile slots are both filled, phones receive the mobile crop through `<source media="(max-width: 1023px)">`. When only one of them is filled, it is used at every width.

## Loading behaviour

- **Slide 1:** its image loads eagerly with `fetchpriority="high"`; it is the first thing painted. When its slot is empty, slide 1 is drawn inline, so it costs no image request.
- **Slides 2 and 3:** their scenes are only drawn once the page is idle, or when the slide is shown. Their images load lazily.
- **Showroom cloths:** the slide 3 cloths come from `GET /api/fabrics?limit=48`. That request is sent only once slide 2 or 3 has been shown. The Suit Studio uses the same request, so the result is reused there.
- **No layout shift:** the hero's height never depends on an image. On desktop it is fixed to the screen; on phones the image box has a fixed size.

## Video (future)

Video is not part of this version. If a looping campaign film is added later, it should:

- **Placement:** sit in the desktop slot's place, inside the same `HeroMedia` component.
- **Fallback image:** use the slot's still image as its poster and as its fallback.
- **When it plays:** only on desktop, muted, with `playsinline`. It never plays when `prefers-reduced-motion: reduce` is set, and it pauses whenever the slideshow is paused.
- **Format and size:** H.264 MP4 plus WebM, 1920 × 1080, under 4 MB, 8 to 12 seconds, with no hard cuts.
