# design-intel — reference data for client sites

Plain CSV and Markdown reference data for building sites for local businesses. No code, no
install, no runtime dependency. Read it with `grep`, `jq` or a spreadsheet.

## Where it comes from

Upstream: <https://github.com/nextlevelbuilder/ui-ux-pro-max-skill> (skill `ui-ux-pro-max`,
version 2.15.0), commit `6ee57c6a`, pulled 26 Dec 2026. License: MIT, copyright 2024 Next Level
Builder. The full notice is in `LICENSE-ui-ux-pro-max.txt` and must stay with these files.
See `PROVENANCE.md` for the exact source paths and what was left out.

## What is here, and how we use it

| File | Rows | Use it for |
|---|---|---|
| `data/ux-guidelines.csv` | 141 | The delivery checklist. Each row has Do / Don't / code example / Severity. Filter by `Category` while building, then by `Severity` before delivery. |
| `data/products.csv` | 194 | The client brief. `Key Considerations` lists what a page for that business type has to answer (hours, booking, insurance, menu...). `rtl_level` flags Arabic-readiness of the pattern. |
| `data/quick-reference.md` | — | The same rules as prose, grouped by priority, for reading end to end. |
| `data/pro-rules.md` | — | App-specific polish rules plus the canonical pre-delivery checklist. |
| `data/app-interface.csv` | 32 | Mobile/native interface rules (touch targets, safe areas, labels). |
| `data/charts.csv` | 25 | Chart choice and accessibility notes. |
| `data/motion.csv` | 20 | Animation presets and timing. |
| `reference-not-authority/*.csv` | 194 / 74 / 89 | Shortlist only. See the warning below. |

## reference-not-authority — read before using

`colors.csv`, `typography.csv` and `styles.csv` are useful as a starting shortlist and as
vocabulary for talking to a client ("warm brown + cream", "editorial serif"). They are not
design authority:

- 72% of the hex values in `colors.csv` (1531 of 2115 role values) are exact defaults from the
  Tailwind 3.4 palette, so anything shipped straight from it looks like a Tailwind template.
- Which row you get depends on the exact wording of the query. Measured 26 Dec 2026: the query
  `coffee shop` returns the Florist/Plant Shop row (green + pink), `specialty coffee shop bakery`
  returns Bakery/Cafe (brown + cream), and the Arabic `كافيه` returns a generic SaaS blue.
- The font pairings are Latin-only in practice. Arabic-capable families exist upstream in
  `google-fonts.csv` (Cairo, Tajawal, Almarai, Noto Kufi/Naskh Arabic) but the pairing table never
  selects them, so Arabic type is ours to choose.

Pick colours by eye, on the brand, then check contrast. Use these files to widen the options, not
to settle them.

## Rules for using this folder

- Do not edit these files. They are upstream data; edits vanish on the next re-pull.
- Cite the row, not the vibe: `ux-guidelines.csv #38, Severity High`.
- Fix every High-severity rule we break before delivery; Medium and Low are judgement calls.

## Looking things up

```bash
# every High-severity rule in a category
awk -F, 'NR==1 || ($2=="Accessibility")' data/ux-guidelines.csv | column -s, -t | less -S

# what a dental clinic page must answer
grep -i 'dental' data/products.csv

# form validation rules with their good/bad examples
grep -i 'validation' data/ux-guidelines.csv
```

Re-pull from upstream when we want a newer dataset; keep the commit in `PROVENANCE.md` current.
