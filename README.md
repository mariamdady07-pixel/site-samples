# site-samples

Sample web pages for local businesses. Design previews, not official sites.

## Design gate

No sample goes to a prospect until it passes the design scan.

```bash
npm install
npm run design:check
```

The check runs [Impeccable](https://impeccable.style) (free, open source, no account) against every sample folder, rendered in a real browser, and fails on the things that make a page hard to read on a phone:

- `low-contrast`, `undersized-ui-text`, `tiny-text`
- `wide-tracking` on Arabic text (letter-spacing breaks the cursive joins)
- `skipped-heading`, `flat-type-hierarchy`

Style calls that are deliberate are not errors. They are recorded once in `.impeccable/config.json` with a reason, so the gate stays quiet about them and still catches everything else:

| Ignored | Why |
| --- | --- |
| `cream-palette` | Warm cream palette is the studio's direction |
| `kicker-above-heading`, `hero-eyebrow-chip` | Small label above a heading is the section pattern Mariam asked for |
| `marquee` | Moving strip is a deliberate element |
| `numbered-section-labels` | Numbered service labels are a deliberate layout choice |
| `overused-font` (Fraunces, Inter) | Chosen per shop for its voice |
| `**/_attic/**`, `**/index (2).html`, `**/index (4).html`, `**/index (5).html`, `**/services (4).html` | Old drafts and duplicate downloads, not published pages |

Everything else the scan finds is printed as "review": a style opinion to decide on, not a blocker.

Other modes:

```bash
node scripts/design-check.mjs hush divine   # named samples only
node scripts/design-check.mjs --url         # scan the deployed Pages pages
node scripts/design-check.mjs --source      # raw file scan, fast but blind to photo backgrounds
```

`.github/workflows/design-check.yml` runs the same check on every push to main.
