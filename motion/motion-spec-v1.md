# Motion spec 01 — product swap on a colour blob

**Source:** https://pin.it/3jHEmd8vd (Pinterest, 5.0s clip, 720×1280).
**Read from:** 10 frames extracted at 2 fps with ffmpeg. Timings below are measured
between frames at 0.5s resolution; anything finer is marked *(inferred)*.
**Status:** canonical spec. A build matches it when a person can hold the pin next to it
and see the same movement.

---

## 1. What is on screen

Two columns, fixed, no page scroll.

- **Right:** a plain white list — a store header, then 4 product rows (name, price, a small
  colour chip, a tiny product thumbnail). One row is the active one.
- **Left:** the preview. A large colour field with an organic, non-rectangular edge (a blob,
  not a card), one 3D product floating in front of it, a two-line headline on top of the
  blob, and 2–4 small floating objects (clouds, cushions, pebbles) scattered around.

## 2. The trigger

Selecting a product in the list — hover on desktop, tap on touch. The clip shows five
selections in five seconds, so the system is also comfortable auto-advancing on a timer;
build the trigger as *select*, and let a demo auto-advance every ~1.0s.

## 3. The stages

| # | Stage | What happens | Timing |
|---|---|---|---|
| 1 | **Colour field** | The whole left field crossfades to the new product's colour. It is one continuous field, not a card that swaps: the blob edge stays organic and keeps its shape family. | 0–250 ms *(inferred: completed between two 0.5 s frames)* |
| 2 | **Blob morph** | The blob's border-radius morphs to a new organic shape while the colour changes. It does not slide, scale or rotate in. | same window as stage 1 |
| 3 | **Old product out** | The previous 3D object shrinks slightly and fades, no slide, no spin. | 0–200 ms |
| 4 | **New product in** | The new object appears already floating, then bobs: a slow vertical oscillation with a slight rotation, never a bounce. | enters ~150–250 ms, bobs continuously |
| 5 | **Ambient objects** | 2–4 small objects drift with the swap and keep a slow parallax while idle. They move less than the product and never cross it. | continuous |
| 6 | **Headline** | Two short lines, big, on the blob. They change with the product and are readable throughout, never mid-fade when the object lands. | with stage 1 |
| 7 | **Settle** | Everything stops in a stable state: product bobbing, ambient drifting, list row highlighted, colour static. | by ~400 ms |

## 4. Values to build with

- **Colour crossfade:** 240 ms, `cubic-bezier(.4,0,.2,1)` *(inferred)*. One colour per
  product; the palette is saturated but soft (purple, peach, yellow, green, teal).
- **Blob morph:** `border-radius` animated between two organic sets, e.g.
  `62% 38% 46% 54% / 54% 46% 62% 38%` → `38% 62% 54% 46% / 46% 54% 38% 62%`,
  600 ms, `cubic-bezier(.22,1,.36,1)`.
- **Product out:** `scale 1 → 0.92`, `opacity 1 → 0`, 180 ms, ease-out.
- **Product in:** `scale 0.94 → 1`, `opacity 0 → 1`, 260 ms, `cubic-bezier(.22,1,.36,1)`,
  starting 60 ms after the old one leaves.
- **Product bob (idle):** `translateY ±6 px` over 3.2 s, `ease-in-out`, plus
  `rotateZ ±1.5°` over 4.4 s — two loops of different length so it never looks mechanical.
- **Ambient drift:** `translateY ±10 px` over 5–7 s, `translateX ±4 px` over 8 s, offset per
  object so they never move together; opacity 0.5–0.85.
- **List row:** the active row gets its chip colour, a 1px border and a soft shadow,
  180 ms.

## 5. What the surroundings do

- Nothing else on the page moves. The list does not reflow, the header does not animate,
  there is no page transition, no scroll.
- The colour field is the only thing that changes size or shape, and it does it by morphing
  its edge, not by moving.
- The small ambient objects are what make it read as 3D: they sit at different depths
  (sizes and drift speeds differ) and they never align in a row.

## 6. What settles where

End state: one colour field, one blob shape, one product floating at centre-left, 2–4
ambient objects at rest positions, headline readable, active row marked. The next
selection repeats stages 1–6 from that state — no reset, no flash.

## 7. What NOT to do (from the same clip)

- Do not slide the panel in from a side.
- Do not spin the product to swap it.
- Do not animate the list.
- Do not put the product inside a rectangle with a shadow — the field has no card edge.
