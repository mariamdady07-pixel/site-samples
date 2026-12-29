# Motion spec 02 — three references read frame by frame

Source clips downloaded from the Pinterest short links and sampled at 2 fps with ffmpeg.
Timings are measured at 0.5 s resolution unless marked *(inferred)*.

---

## A. https://pin.it/3JbdYNnrz — floating product over changing display type (18.7 s)

**What is on screen.** A clothing store: a narrow filter column on the left ("SHOES"), a
product panel on the right (size chips, colour swatches, add to bag), and the middle, which
is the point: one sneaker floating in the air, huge display type behind it, and small
floating objects around it.

**What moves.**
1. The sneaker never sits still: it drifts on a slow vertical path and turns in 3D the whole
   time — it reads as an object in space, not a photo.
2. The display word behind it changes (GUCCI → PALM ANGELS 1988) as the camera cuts, and a
   small year marker ("2005") sits next to it.
3. Small props around the shoe drift at a different rate than the shoe.
4. The product panel and the filter column do not animate at all.

**Trigger.** Time — it is a looping showreel, not a user action. Build it as an ambient loop.

**Values.** Shoe drift `translateY ±14 px` over 4 s, `rotateY ±18°` over 6 s, `rotateX ±6°`
over 7.5 s *(inferred: the three loops are deliberately unequal so it never repeats)*.
Props drift at ~0.6× the shoe's speed. Display type swaps on a hard cut, no crossfade.

**What to take.** Unequal loop lengths for an idle object, and type behind the product
instead of beside it. This is the pattern for a hero product on a dark stage.

---

## B. https://pin.it/3N5hrYYt9 — colourway swap on a product page (12 s)

**What is on screen.** A standard Nike product page: gallery on the left, title, price, a
"New" badge, a row of colour swatches, size chips, add to bag on the right. One shoe,
centred, on white.

**What moves.** Only the shoe. Picking a swatch swaps the shoe to that colourway: it does
not slide, spin or bounce — the product crossfades and settles at the same position and the
same size. The badge and the price do not move. The page never scrolls during the swap.

**Trigger.** Tapping a colour swatch.

**Values.** Crossfade ~250 ms *(inferred: one 0.5 s frame boundary)*, no transform on the
product, swatch ring appears in ~150 ms. The surrounding layout does not reflow.

**What to take.** A product swap that changes only the image is enough when the frame is
stable. Do not add movement to a swap that is not about movement.

---

## C. https://pin.it/6EZpum4xt — the clothes rail ("Pov: Random Clothing Store in 2027") (23 s)

**This is the rail reference.** It is the closest thing to what Divine needs.

**What is on screen.** A near-white page. A wire runs across the full width and dips in the
middle (catenary), with garments hanging from it on wooden hangers. The garments hang
**side-on** — you see the hanger and the garment's profile, not the front of a folded piece
lying flat. They overlap each other slightly and get smaller toward the edges. A short
headline sits above ("Layers that hang right."), and a small product panel with "Shop all"
sits at the right edge. At the end of the clip the rail pushes to one garment and a product
card (green hoodie) fills the right side.

**What moves.**
1. The rail itself moves horizontally — the whole row of garments slides, and the hangers
   travel with the wire, staying hooked on it. Nothing swings independently in this clip.
2. Garments at the edges are slightly smaller and lighter, so the row reads as a row in
   space rather than a flat strip.
3. The right panel updates to the garment that reaches the centre.
4. Selecting pushes the chosen garment forward: it grows and moves to the right of the
   screen while the card with its name and "add" appears next to it.

**Trigger.** Drag / horizontal scroll on the rail; select on tap.

**Values (measured off the clip, at 0.5 s resolution).** Rail travel reads as 1:1 with the
pointer — no visible easing lag during the drag. Edge scale ~0.88 with opacity ~0.85
*(inferred)*. Selection: the chosen garment grows over ~400 ms and the panel updates in the
same window; nothing springs past its target.

**What to take — this is the part our rail is missing.** The garments hang side-on with the
hanger visible, they are narrower than they are tall (a real garment on a hanger is roughly
1:2, not 3:4), they overlap, and the wire dips. Those four things are what make it read as a
real rack instead of a row of cut-outs.

**What NOT to take.** It has no per-item sway and no bounce. If we want motion it should be
the rail's travel and the selection, not the garments swinging on their own.
