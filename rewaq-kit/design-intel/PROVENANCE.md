# Provenance

Pulled 26 Dec 2026 from <https://github.com/nextlevelbuilder/ui-ux-pro-max-skill>.

- Commit: `6ee57c6a2942d0ab868b022229f5a20c306e9f9a` (26 Dec 2026)
- Skill version: 2.15.0 (`skill.json`)
- License: MIT, copyright 2024 Next Level Builder — `LICENSE-ui-ux-pro-max.txt`
- Upstream data directory: `.claude/skills/ui-ux-pro-max/data/` and `.../references/`

## Copied verbatim (not modified)

```
data/ux-guidelines.csv      <- data/ux-guidelines.csv
data/products.csv           <- data/products.csv
data/app-interface.csv      <- data/app-interface.csv
data/charts.csv             <- data/charts.csv
data/motion.csv             <- data/motion.csv
data/quick-reference.md     <- references/quick-reference.md
data/pro-rules.md           <- references/pro-rules.md
reference-not-authority/colors.csv      <- data/colors.csv
reference-not-authority/typography.csv  <- data/typography.csv
reference-not-authority/styles.csv      <- data/styles.csv
```

## Left out, and why

- `scripts/*.py` (search, design-system generator, preview). We use the data, not the generator.
  The generator's palette and style choice is keyword-driven and unstable, and its `--persist`
  path uses `os.link` which fails with `PermissionError` on filesystems without hard links
  (reproduced on a network mount, 26 Dec 2026).
- `cli/` (the npm installer) and `scripts/` (font/icon catalogue refreshers). The installer calls
  the GitHub API and downloads a release archive; the refreshers fetch from Google. Neither is
  needed to read the data.
- `google-fonts.csv` (1934 rows) and `icons.csv` / `phosphor-icons-upstream.json`. Useful for
  browsing fonts and icons, but large, and nothing in our workflow consumes them yet.

## Data quality notes

- `data-provenance.json` upstream carries 58 records naming sources (GOV.UK Design System,
  Baymard, NN/g, WAI-ARIA APG, Ontario Design System). Only 6 of them cover `ux-guidelines.csv`
  and 1 covers `colors.csv`, so sourcing is strongest on the UX rules and thinnest on the
  palettes.
- `ux-guidelines.csv` rows are the reason this folder exists: each one names a real failure, the
  fix, and a severity.
- `colors.csv` is a Tailwind 3.4 palette remix: 1531 of 2115 role hex values are exact Tailwind
  defaults.

If we ever need the generator, install it in a throwaway directory from the upstream repo and
never against the client project.
